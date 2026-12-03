"""Starts/stops the complete local app and OCR as one Windows process group."""
import argparse
import ctypes
from ctypes import wintypes
import hmac
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser

ROOT=Path(__file__).resolve().parents[1]
APP='http://127.0.0.1:5180'
CONTROL='http://127.0.0.1:5181'
STATE=ROOT/'.sites-runtime'/'manual-server.json'


class ProcessGroup:
    """Windows closes the entire owned child tree when the controller window dies."""
    def __init__(self):
        if os.name!='nt':raise RuntimeError('Este iniciador foi preparado para Windows.')
        class Limits(ctypes.Structure):
            _fields_=[('PerProcessUserTimeLimit',ctypes.c_int64),('PerJobUserTimeLimit',ctypes.c_int64),('LimitFlags',wintypes.DWORD),('MinimumWorkingSetSize',ctypes.c_size_t),('MaximumWorkingSetSize',ctypes.c_size_t),('ActiveProcessLimit',wintypes.DWORD),('Affinity',ctypes.c_size_t),('PriorityClass',wintypes.DWORD),('SchedulingClass',wintypes.DWORD)]
        class IO(ctypes.Structure):
            _fields_=[(n,ctypes.c_uint64) for n in ('ReadOperationCount','WriteOperationCount','OtherOperationCount','ReadTransferCount','WriteTransferCount','OtherTransferCount')]
        class Extended(ctypes.Structure):
            _fields_=[('BasicLimitInformation',Limits),('IoInfo',IO),('ProcessMemoryLimit',ctypes.c_size_t),('JobMemoryLimit',ctypes.c_size_t),('PeakProcessMemoryUsed',ctypes.c_size_t),('PeakJobMemoryUsed',ctypes.c_size_t)]
        self.api=ctypes.WinDLL('kernel32',use_last_error=True)
        self.api.CreateJobObjectW.argtypes=[ctypes.c_void_p,wintypes.LPCWSTR];self.api.CreateJobObjectW.restype=wintypes.HANDLE
        self.api.SetInformationJobObject.argtypes=[wintypes.HANDLE,ctypes.c_int,ctypes.c_void_p,wintypes.DWORD];self.api.SetInformationJobObject.restype=wintypes.BOOL
        self.api.AssignProcessToJobObject.argtypes=[wintypes.HANDLE,wintypes.HANDLE];self.api.AssignProcessToJobObject.restype=wintypes.BOOL
        self.api.CloseHandle.argtypes=[wintypes.HANDLE];self.api.CloseHandle.restype=wintypes.BOOL
        self.handle=self.api.CreateJobObjectW(None,None)
        info=Extended();info.BasicLimitInformation.LimitFlags=0x2000
        if not self.handle or not self.api.SetInformationJobObject(self.handle,9,ctypes.byref(info),ctypes.sizeof(info)):
            self.close();raise ctypes.WinError(ctypes.get_last_error())
        self.children=[]

    def start(self,args,**kwargs):
        p=subprocess.Popen(args,cwd=ROOT,creationflags=subprocess.CREATE_NO_WINDOW,**kwargs)
        if not self.api.AssignProcessToJobObject(self.handle,wintypes.HANDLE(int(p._handle))):
            p.terminate();p.wait(timeout=10);raise ctypes.WinError(ctypes.get_last_error())
        self.children.append(p);return p

    def close(self):
        if getattr(self,'handle',None):self.api.CloseHandle(self.handle);self.handle=None
        for p in getattr(self,'children',[]):
            try:p.wait(timeout=10)
            except subprocess.TimeoutExpired:pass


def control(action):
    try:
        state=json.loads(STATE.read_text(encoding='utf-8'))
        request=urllib.request.Request(CONTROL+'/'+action,headers={'X-Minha-Feira-Control':state['token']},data=b'' if action=='stop' else None,method='POST' if action=='stop' else 'GET')
        with urllib.request.urlopen(request,timeout=5) as r:return json.load(r)
    except (OSError,ValueError,KeyError):return None


def free_port(port):
    with socket.socket() as sock:
        try:sock.bind(('127.0.0.1',port))
        except OSError:raise RuntimeError(f'A porta {port} está em uso. Feche o servidor anterior antes de iniciar.')


def serve(open_browser=True):
    previous=control('status')
    if previous:
        print('A Minha Feira já está aberta em '+APP,flush=True)
        if open_browser and previous.get('ready'):webbrowser.open(APP)
        return
    for port in (5180,5181):free_port(port)
    node=shutil.which('node')
    python=ROOT/'.venv-ocr'/'Scripts'/'python.exe'
    if not node or not python.exists() or not (ROOT/'node_modules').exists():
        raise RuntimeError('Node ou ambiente Python ausente. Consulte as instruções de instalação do projeto.')
    stop=threading.Event();ready=threading.Event();token=secrets.token_urlsafe(32)

    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def answer(self,code,data):
            raw=json.dumps(data).encode();self.send_response(code);self.send_header('Content-Type','application/json');self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(raw)
        def authorized(self):return hmac.compare_digest(self.headers.get('X-Minha-Feira-Control',''),token)
        def do_GET(self):
            if self.path!='/status' or not self.authorized():self.answer(403,{'error':'Acesso inválido'});return
            self.answer(200,{'running':True,'ready':ready.is_set(),'url':APP})
        def do_POST(self):
            if self.path!='/stop' or not self.authorized():self.answer(403,{'error':'Acesso inválido'});return
            self.answer(200,{'stopping':True});stop.set()

    http=ThreadingHTTPServer(('127.0.0.1',5181),Handler);http.daemon_threads=True
    STATE.parent.mkdir(parents=True,exist_ok=True)
    STATE.write_text(json.dumps({'pid':os.getpid(),'token':token}),encoding='utf-8')
    thread=threading.Thread(target=http.serve_forever,daemon=True);thread.start()
    group=ProcessGroup()
    work=ROOT/'work';work.mkdir(exist_ok=True)
    log=open(work/'manual-server.log','a',encoding='utf-8',buffering=1)
    try:
        print('MINHA FEIRA — servidor local\nPreparando o site e o leitor do Max...',flush=True)
        def checked(args):
            p=group.start(args,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
            out=p.communicate(timeout=180)[0].decode('utf-8',errors='replace');log.write(out+'\n')
            if p.returncode:raise RuntimeError('Falha ao preparar o site. Veja work/manual-server.log.')
            return out
        wrangler=[node,'--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js']
        if not (ROOT/'dist/server/wrangler.json').exists():
            checked([node,'scripts/run-framework.mjs','build'])
        # The import endpoint is protected independently of network binding.
        feed_token=secrets.token_urlsafe(48)
        (ROOT/'.sites-runtime'/'max-local.json').write_text(json.dumps({'token':feed_token}),encoding='utf-8')
        env_file=ROOT/'.sites-runtime'/'feed.env'
        env_file.write_text('MAX_FEED_TOKEN='+feed_token+'\n',encoding='utf-8')
        db=wrangler+['d1','execute','DB','--local','--config','dist/server/wrangler.json','--persist-to','.wrangler/state']
        schema=checked(db+['--command',"SELECT name FROM sqlite_master WHERE type='table' AND name='max_feed'"])
        if not re.search(r'"name"\s*:\s*"max_feed"',schema):
            checked(db+['--file','drizzle/0000_bored_lady_deathstrike.sql'])
        server=group.start(wrangler+['dev','--config','dist/server/wrangler.json','--local','--persist-to','.wrangler/state','--ip','127.0.0.1','--inspector-port','0','--port','5180','--env-file',str(env_file)],stdout=log,stderr=subprocess.STDOUT)
        for _ in range(120):
            if stop.is_set():return
            if server.poll() is not None:raise RuntimeError('O site não iniciou. Veja work/manual-server.log.')
            try:
                with urllib.request.urlopen(APP+'/api/max-feed',timeout=2) as response:
                    if response.status==200:break
            except OSError:time.sleep(1)
        else:raise RuntimeError('O site demorou demais para iniciar.')
        reader=group.start([str(python),'scripts/max_ocr/updater.py','--local'],stdout=log,stderr=subprocess.STDOUT)
        ready.set()
        print('\nPRONTO! Acesse '+APP+'\nSite e leitor do Max estão funcionando juntos.\n\nPara encerrar: feche esta janela, pressione Ctrl+C ou abra Fechar Minha Feira.cmd.\nSeus dados locais ficam salvos para a próxima vez.\n',flush=True)
        if open_browser:webbrowser.open(APP)
        while not stop.wait(1):
            if server.poll() is not None or reader.poll() is not None:raise RuntimeError('Um serviço encerrou. Feche e inicie novamente; consulte work/manual-server.log.')
    finally:
        group.close();http.shutdown();http.server_close();log.close()
        try:
            if json.loads(STATE.read_text()).get('token')==token:STATE.unlink()
        except (OSError,ValueError):pass
        print('Servidor e leitor do Max encerrados.',flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--stop',action='store_true');parser.add_argument('--no-browser',action='store_true');args=parser.parse_args()
    try:
        if args.stop:
            result=control('stop');print('Encerrando Minha Feira...' if result else 'A Minha Feira já está fechada.')
        else:serve(not args.no_browser)
    except KeyboardInterrupt:pass
    except Exception as exc:
        print('Não foi possível iniciar: '+str(exc),file=sys.stderr);sys.exit(1)
