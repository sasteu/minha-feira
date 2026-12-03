"""Authenticated local OCR sender. No cloud credentials are used."""
from datetime import datetime, timezone
import json
import logging
from pathlib import Path
import sys
import time
import urllib.request

from reader import ROOT, run

LOCAL_SITE = 'http://127.0.0.1:5180'


def remote(config, report=None):
    origin = config['site'].rstrip('/')
    if origin != LOCAL_SITE:
        raise ValueError('Destino do atualizador inválido')
    headers = {'Accept':'application/json'}
    if report is not None:
        token=json.loads((ROOT/'.sites-runtime'/'max-local.json').read_text(encoding='utf-8'))['token']
        headers['Authorization']='Bearer '+token
    data = None
    if report is not None:
        # Send only data needed to calculate prices. Crops and raw page text stay on the PC.
        clean = {k:report[k] for k in ('schemaVersion','source','storeKey','generatedAt')}
        clean['pages'] = [{k:p[k] for k in ('id','url','validFrom','validUntil')} | {'candidates': [{k:v for k,v in c.items() if k not in ('preview','confirmed')} for c in p['candidates']]} for p in report['pages']]
        data = json.dumps(clean, ensure_ascii=False).encode('utf-8')
        headers['Content-Type']='application/json'
    request = urllib.request.Request(origin+'/api/max-feed',data=data,headers=headers,method='POST' if data else 'GET')
    with urllib.request.urlopen(request,timeout=60) as response:
        return json.load(response)


def due(status, now=None):
    now = now or datetime.now(timezone.utc)
    def parsed(value):
        try:return datetime.fromisoformat(value.replace('Z','+00:00'))
        except (ValueError,AttributeError):return None
    checked, requested = parsed(status.get('checkedAt')), parsed(status.get('requestedAt'))
    return checked is None or (requested is not None and requested>checked) or (now-checked).total_seconds()>=21600


def update_once(config):
    path=run()
    report=json.loads(path.read_text(encoding='utf-8'))
    # Do not replace a good cloud feed with a partial download; retry on the next cycle.
    if report.get('errors'):
        raise RuntimeError('Leitura parcial; preços anteriores preservados no site')
    result=remote(config,report)
    logging.info('Ofertas enviadas: %s; leituras ignoradas: %s',result.get('accepted'),result.get('skipped'))
    return result


def main(once=False, local=False):
    log=ROOT/'work'/'max-updater.log'
    log.parent.mkdir(parents=True,exist_ok=True)
    logging.basicConfig(filename=log,level=logging.INFO,format='%(asctime)s %(message)s',encoding='utf-8')
    config={'site':LOCAL_SITE}
    while True:
        try:
            status=remote(config)
            if once or due(status):
                update_once(config)
            if once:return
            time.sleep(60)
        except Exception as exc:
            # Never log configuration, request headers, or credentials.
            logging.warning('Atualização não concluída (%s). Nova tentativa depois.',type(exc).__name__)
            if once:raise
            time.sleep(300)


if __name__=='__main__':
    main('--once' in sys.argv, '--local' in sys.argv)
