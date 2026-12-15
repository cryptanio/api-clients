"""Offline checks for the public guides and the API method tables."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import posixpath
import re

ROOT = Path(__file__).resolve().parents[1]
LANGUAGES = ('en', 'zh-CN', 'es', 'pt', 'de', 'fr', 'ru', 'ko', 'ja')
CLIENTS = ('node', 'typescript', 'python', 'php', 'go', 'rust', 'java', 'csharp', 'bash')
GUIDES = ('quick-start', 'api', 'authentication', 'sandbox', 'webhooks', 'limits', 'errors', 'faq')
PAGES = ['README', 'SECURITY', 'CHANGELOG', 'CONTRIBUTING', 'ai/integration', 'examples/README']
PAGES += ['clients/' + client + '/README' for client in CLIENTS]
PAGES += ['docs/' + guide for guide in GUIDES]


def name(page, locale):
    if locale == 'en':
        return page + '.md'
    if page.startswith('docs/'):
        return f'docs/{locale}/{page[5:]}.md'
    return f'{page}.{locale}.md'


def method(operation, client):
    if client in ('python', 'rust'):
        return re.sub('[A-Z]', lambda m: '_' + m[0].lower(), operation)
    if client in ('go', 'csharp'):
        return operation[0].upper() + operation[1:] + ('Async' if client == 'csharp' else '')
    return operation


def check():
    schema = json.loads((ROOT / 'openapi/openapi.json').read_text(encoding='utf-8'))
    assert schema['info']['version'] == 'v1'
    operations = {op['operationId']: f'{verb.upper()} {path}'
                  for path, item in schema['paths'].items()
                  for verb, op in item.items() if isinstance(op, dict) and 'operationId' in op}
    assert len(operations) == 17
    count = 0
    for page in PAGES:
        variants = {name(page, locale) for locale in LANGUAGES}
        reference = None
        for locale in LANGUAGES:
            file = name(page, locale)
            body = (ROOT / file).read_text(encoding='utf-8')
            assert body.count('```') % 2 == 0 and '{{' not in body, file
            blocks = re.findall(r'^```[\w+-]*\n(.*?)^```', body, re.M | re.S)
            if reference is None:
                reference = blocks
            else:
                assert blocks == reference, f'Code differs across translations: {file}'
            links = set()
            prose = re.sub(r'^```.*?^```', '', body, flags=re.M | re.S)
            targets = re.findall(r'\]\(([^)\s]+)\)|(?:src|srcset)="([^"]+)"', prose)
            for md, html in targets:
                url = urlsplit(md or html)
                if url.scheme:
                    assert url.scheme == 'https', (file, url)
                    continue
                target = posixpath.normpath(posixpath.join(posixpath.dirname(file), unquote(url.path)))
                assert not (url.netloc or target.startswith(('../', '/'))), (file, target)
                assert (ROOT / target).is_file(), (file, target)
                links.add(target)
            assert variants - {file} <= links, f'Missing language switch: {file}'
            if page.startswith('clients/'):
                client = page.split('/')[1]
                for operation, path in operations.items():
                    assert f'`{method(operation, client)}` | [{path}](' in body, (file, operation)
            if page == 'docs/api':
                assert all('[' + path + '](' in body for path in operations.values()), file
                states = schema['components']['schemas']['InvoiceStatus']['enum']
                assert all(f'| {state} |' in body for state in states), file
            count += 1
    print(f'{count} guides, {len(LANGUAGES)} languages, {len(CLIENTS)} clients, {len(operations)} operations')


if __name__ == '__main__':
    check()
