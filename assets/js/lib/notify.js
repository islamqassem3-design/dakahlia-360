// Sends a short message to the owner's email through Web3Forms (free). Silent no-op when no key is set.
import { CONFIG } from '../config.js?v=202611301658';

export const canNotify = () => !!CONFIG.web3formsKey;

export async function notify(subject, fields) {
  if (!canNotify()) return false;
  try {
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: CONFIG.web3formsKey, subject: `Dakahlia 360° · ${subject}`, from_name: 'Dakahlia 360°', الصفحة: location.href, ...fields }),
    });
    return r.ok;
  } catch { return false; }
}

// Free, cookie-less visit counter (GoatCounter). Counts each hash page as its own path.
export function mountCounter() {
  const code = CONFIG.goatcounter; if (!code) return;
  window.goatcounter = { no_onload: true };
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
  const count = () => window.goatcounter?.count?.({ path: (location.hash.slice(1) || '/').split('?')[0], title: document.title });
  s.onload = () => { count(); addEventListener('hashchange', () => setTimeout(count, 400)); };
  document.head.append(s);
}
