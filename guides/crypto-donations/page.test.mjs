import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from './page.mjs';

const url = 'https://pay.cryptanio.com/d/print-studio';
const generate = value => render(['--link'], { CRYPTANIO_DONATION_URL: value, CRYPTANIO_API_KEY: 'not-for-html' });

test('offline preview ignores credentials and payment URLs', () => {
  const html = render([], { CRYPTANIO_DONATION_URL: url, CRYPTANIO_API_KEY: 'not-for-html' });
  assert.match(html, /<summary>Preview a donation/);
  assert.doesNotMatch(html, /href=|src=|<script|not-for-html/);
});

test('one explicit public link, no secrets or scripts', () => {
  const html = generate(url);
  assert.equal(html.match(/href="[^"]+"/g).length, 1);
  assert.ok(html.includes('href="' + url + '"'));
  assert.doesNotMatch(html, /<details|<script|not-for-html|<!-- action -->/);
});

test('reject unsafe or malformed donation links', () => {
  for (const bad of [undefined, url + '/', url + '?key=a', url + '#tag', url + '\n', url + '" onclick="bad',
    url.replace('pay.', 'pay.evil.'), url.replace('pay.', 'admin@pay.'), url.replace('https:', 'http:'),
    url.replace('/d/', '/i/'), url + '-', url + 'x'.repeat(40), url.replace('print-studio', 'ab')]) {
    assert.throws(() => generate(bad), /exact public/);
  }
  assert.throws(() => render(['--live'], { CRYPTANIO_DONATION_URL: url }));
})
