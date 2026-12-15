// Node.js 24. Only a public donation link belongs in the generated HTML.
import { readFileSync } from 'node:fs';

export function render(args, env) {
  let action = '<details><summary>Preview a donation</summary><p>On the published page, this button opens Cryptanio Pay. Choose an amount there and review the recipient before confirming.</p></details>';
  if (args.length) {
    const url = env.CRYPTANIO_DONATION_URL;
    // Only accept the exact public route. No credentials, query strings or redirects.
    if (args.length !== 1 || args[0] !== '--link' || typeof url !== 'string' ||
        !/^https:\/\/pay\.cryptanio\.com\/d\/[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(url)) {
      throw new Error('Set CRYPTANIO_DONATION_URL to the exact public https://pay.cryptanio.com/d/<slug> link.');
    }
    action = `<a href="${url}" rel="noreferrer">Donate with Cryptanio Pay <span aria-hidden="true">↗</span></a>`;
  }
  const template = readFileSync(new URL('./template.html', import.meta.url), 'utf8');
  return template.replace('<!-- action -->', action);
}

if (import.meta.main) {
  try { process.stdout.write(render(process.argv.slice(2), process.env)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
