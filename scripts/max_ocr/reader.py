"""Local, free OCR of official Max store 87 flyers. Never approves a price."""
import argparse
import base64
from datetime import date, datetime, timezone
import hashlib
import io
import json
from pathlib import Path
import re
import sys
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[2]
API = 'https://institucional.supermuffato.com.br/webtools/services/api/sm-rds-ofertas.php?action=getOffers&store=87'
HOST = 'institucional.supermuffato.com.br'


def official_url(value):
    url = urllib.parse.urljoin('https://' + HOST, str(value))
    parts = urllib.parse.urlsplit(url)
    if parts.scheme != 'https' or parts.hostname != HOST or not parts.path.startswith('/webtools/files/ofertas/'):
        raise ValueError('Imagem fora da origem oficial do Max')
    return urllib.parse.quote(url, safe=':/,%?=&')


def download(url, limit=15_000_000):
    with urllib.request.urlopen(url, timeout=40) as response:
        data = response.read(limit + 1)
    if len(data) > limit:
        raise ValueError('Arquivo maior que o limite de leitura')
    return data


def flyer_urls(payload):
    urls = []
    for offer in payload.get('offers', []):
        for flyer in offer.get('flyer', []):
            for item in flyer.get('item', []):
                try:
                    url = official_url(item.get('image', ''))
                    if url not in urls:
                        urls.append(url)
                except ValueError:
                    continue
    return urls[:40]


def validity(text):
    # Require the printed year. Never turn an undated flyer into a current offer.
    m = re.search(r'\b(\d{1,2})\s*(?:a|à|á|até|-)\s*(\d{1,2})/(\d{1,2})/(20\d{2})\b', text, re.I)
    if m:
        first, last, month, year = map(int, m.groups())
        try:
            return date(year, month, first).isoformat(), date(year, month, last).isoformat()
        except ValueError:
            pass
    m = re.search(r'(\d{1,2})/(\d{1,2})/(20\d{2})\s*(?:a|à|até|-)\s*(\d{1,2})/(\d{1,2})/(20\d{2})', text, re.I)
    if m:
        d, mo, y, d2, mo2, y2 = map(int, m.groups())
        try:
            return date(y, mo, d).isoformat(), date(y2, mo2, d2).isoformat()
        except ValueError:
            pass
    return '', ''


def rect(row):
    xs, ys = zip(*row['box'])
    return min(xs), min(ys), max(xs), max(ys)


def candidates(rows, width, height):
    """Spatial suggestions only: all rows must be reviewed against their crop."""
    output = []
    for row in rows:
        x, y, right, bottom = rect(row)
        if bottom - y < height * .014:
            continue
        match = re.search(r'(?<!\d)(\d{1,4})[.,](\d{2})(?!\d)', row['text'])
        if not match:
            continue
        amount = float(match[1] + '.' + match[2])
        if not 0 < amount < 10000:
            continue
        nearby = []
        conditions = []
        for line in rows:
            lx, ly, lr, lb = rect(line)
            text = line['text'].strip()
            if line is row or re.fullmatch(r'[\d\W]+|R\$|RS|KG|CADA', text, re.I):
                continue
            if x - width*.12 <= lx <= right and y - height*.075 <= ly <= bottom and lr-lx < width*.24:
                if re.search(r'clube|app\b|atacado|a partir|leve\s+\d|pague\s+\d|m[ií]nimo', text, re.I):
                    conditions.append(text)
                if not re.search(r'\b(ofertas|estoques|cartão|preços|atacado)\b', text, re.I):
                    nearby.append(line)
        nearby.sort(key=lambda line: (round(rect(line)[1] / 23), rect(line)[0]))
        name = ' '.join(line['text'] for line in nearby).strip()[:180]
        if not re.search(r'[A-Za-zÀ-ÿ]{3}', name):
            continue
        bounds = [max(0, int(x-width*.13)), max(0, int(y-height*.13)), min(width, int(right+width*.025)), min(height, int(bottom+height*.025))]
        output.append({'name': name, 'price': amount, 'unit': 'kg' if re.search(r'\bkg\b', name, re.I) else 'un', 'score': round(float(row['score']), 3), 'bounds': bounds, 'priceText': row['text'], 'contextText':' '.join(conditions)})
    return output


def run(max_pages=40, output=None):
    from PIL import Image
    from rapidocr import RapidOCR
    cache = ROOT / 'work' / 'max-ocr-cache'
    cache.mkdir(parents=True, exist_ok=True)
    urls = flyer_urls(json.loads(download(API)))[:max_pages]
    if not urls:
        raise ValueError('Nenhum encarte oficial disponível para a unidade Tito (87).')
    engine = None
    pages, errors = [], []
    for index, url in enumerate(urls, 1):
        print(f'Lendo página {index}/{len(urls)}...', flush=True)
        try:
            image_bytes = download(url)
            digest = hashlib.sha256(image_bytes).hexdigest()
            image_path = cache / (digest + '.jpg')
            image_path.write_bytes(image_bytes)
            cached = cache / (digest + '.rapidocr-3.10.json')
            if cached.exists():
                rows = json.loads(cached.read_text(encoding='utf-8'))
            else:
                if engine is None:
                    engine = RapidOCR()
                result = engine(str(image_path))
                rows = [{'text': t, 'score': float(s), 'box': b.tolist()} for t, s, b in zip(result.txts, result.scores, result.boxes)] if result.txts else []
                cached.write_text(json.dumps(rows, ensure_ascii=False), encoding='utf-8')
            image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
            first, last = validity(' '.join(line['text'] for line in rows))
            products = candidates(rows, *image.size)
            for number, product in enumerate(products):
                crop = image.crop(tuple(product.pop('bounds')))
                crop.thumbnail((450, 450))
                buffer = io.BytesIO()
                crop.save(buffer, format='JPEG', quality=80)
                product.update({'id': digest[:16]+'-'+str(number), 'preview': 'data:image/jpeg;base64,'+base64.b64encode(buffer.getvalue()).decode(), 'validFrom': first, 'validUntil': last, 'priceType': 'review', 'confirmed': False})
            # The complete page and text remain available even when grouping misses a product.
            pages.append({'id': digest, 'url': url, 'label': 'Página '+str(index), 'validFrom': first, 'validUntil': last, 'text': '\n'.join(line['text'] for line in rows), 'candidates': products})
        except Exception as exc:
            errors.append({'url': url, 'message': str(exc)[:200]})
            print('Não foi possível ler esta página; seguindo para a próxima.', flush=True)
    if not pages:
        raise ValueError('Nenhuma página foi lida. O arquivo anterior foi preservado.')
    report = {'schemaVersion': 1, 'source': 'max', 'storeKey': 'max-tito-87', 'generatedAt': datetime.now(timezone.utc).isoformat(), 'engine': 'RapidOCR 3.10 · local', 'pages': pages, 'errors': errors}
    output = Path(output) if output else ROOT.parent / 'outputs' / 'max-encartes.json'
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_suffix('.tmp')
    temporary.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    temporary.replace(output)
    print(f'Pronto: {len(pages)} páginas, {sum(len(p["candidates"]) for p in pages)} sugestões para revisar.\nArquivo: {output}', flush=True)
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Lê encartes oficiais do Max Tito sem API paga. Os resultados exigem revisão no site.')
    parser.add_argument('--max-pages', type=int, default=40)
    parser.add_argument('--output')
    args = parser.parse_args()
    try:
        run(max(1, min(args.max_pages, 40)), args.output)
    except Exception as exc:
        print('Falha na leitura: '+str(exc), file=sys.stderr)
        sys.exit(1)
