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
INTEGRATIONS = {
    'python-crypto-payments': ('app.py', 'test_app.py'),
    'php-usdt-payments': ('public/index.php', 'test_checkout.py'),
    'telegram-payment-bot': ('bot.mjs', 'bot.test.mjs'),
    'webhook-order-confirmation': ('server.mjs', 'server.test.mjs'),
    'wallet-monitoring': ('main.mjs', 'main.test.mjs'),
    'shopping-cart': ('shop.mjs', 'shop.test.mjs'),
    'crypto-donations': ('page.mjs', 'page.test.mjs'),
    'subscription-access': ('access.mjs', 'access.test.mjs'),
    'realtime-events': ('main.mjs', 'main.test.mjs'),
    'sandbox-payments': ('main.mjs', 'main.test.mjs'),
}
PAGES = ['README', 'SECURITY', 'CHANGELOG', 'CONTRIBUTING', 'ai/integration', 'examples/README']
PAGES += ['clients/' + client + '/README' for client in CLIENTS]
PAGES += ['docs/' + guide for guide in GUIDES]
PAGES += ['guides/README'] + [f'guides/{slug}/README' for slug in INTEGRATIONS]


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
    local_links = 0
    articles = set()
    by_language = {lang: {name(page, lang) for page in PAGES} for lang in LANGUAGES}
    for page in PAGES:
        variants = {name(page, locale) for locale in LANGUAGES}
        reference = None
        headings = set()
        for locale in LANGUAGES:
            localized = by_language[locale]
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
            local_links += len(links)
            index = name('guides/README', locale)
            if page in ('README', 'examples/README'):
                assert index in links, file
            if page.startswith('guides/'):
                wrong = {link for link in links - variants
                         if link.endswith('.md') and link not in localized}
                assert not wrong, (file, wrong)
            if page == 'guides/README':
                topics = {name(f'guides/{slug}/README', locale) for slug in INTEGRATIONS}
                assert topics <= links, (file, topics - links)
            elif page.startswith('guides/'):
                slug = page.split('/')[1]
                source, test = INTEGRATIONS[slug]
                assert index in links, file
                assert {f'guides/{slug}/{source}', f'guides/{slug}/{test}'} <= links, file
                assert blocks and f'guides/{slug}/{test}' in blocks[0], file
                heading = body.splitlines()[0]
                assert heading.startswith('# ') and heading not in headings, file
                headings.add(heading)
                prefix = '' if locale == 'en' else locale.split('-')[0] + '/'
                wiki = [md for md, _ in targets if md.startswith('https://cryptanio.com/' + prefix + 'wiki/')]
                assert len(wiki) == 1 and wiki[0] not in articles, (file, wiki)
                articles.add(wiki[0])
            if page.startswith('clients/'):
                client = page.split('/')[1]
                for operation, path in operations.items():
                    assert f'`{method(operation, client)}` | [{path}](' in body, (file, operation)
            if page == 'docs/api':
                assert all('[' + path + '](' in body for path in operations.values()), file
                states = schema['components']['schemas']['InvoiceStatus']['enum']
                assert all(f'| {state} |' in body for state in states), file
            count += 1
    print(f'{len(INTEGRATIONS)} integrations, {local_links} local links, {len(articles)} Wiki articles')
    print(f'{count} pages, {len(LANGUAGES)} languages, {len(CLIENTS)} clients, {len(operations)} operations')


if __name__ == '__main__':
    check()
