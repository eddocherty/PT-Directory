// Helper for LocalPT outreach: run on a trainer's own website (in the admin's browser)
// to find a published contact email or contact form. Optionally moves on to the next URL.
const BAD = /\.(png|jpe?g|gif|webp|svg|js|css)$|sentry|wixpress|example|domain\.|godaddy|squarespace|@\dx|email\.com|yourname|cloudflare|jquery|yoursite|test@/;
function emails(html) {
  const out = (html.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) || []).map((x) => x.toLowerCase().replace(/^(mailto:|u003e|20)/, ''));
  return out.filter((x) => !BAD.test(x));
}
function cf(doc) {
  const r = [];
  doc.querySelectorAll('[data-cfemail]').forEach((el) => {
    const h = el.getAttribute('data-cfemail');
    const k = parseInt(h.substr(0, 2), 16);
    let s = '';
    for (let i = 2; i < h.length; i += 2) s += String.fromCharCode(parseInt(h.substr(i, 2), 16) ^ k);
    r.push(s.toLowerCase());
  });
  return r;
}
export default async function scan(next) {
  const t0 = Date.now();
  while (document.readyState !== 'complete' && Date.now() - t0 < 8000) await new Promise((r) => setTimeout(r, 300));
  await new Promise((r) => setTimeout(r, 600));
  const html = document.documentElement.innerHTML;
  let em = [...emails(html), ...cf(document)];
  let form = [...document.forms].some((f) => f.querySelector('textarea')) ? 1 : 0;
  let cap = /recaptcha|hcaptcha|turnstile/.test(html);
  const links = [...document.links].filter((a) => a.host === location.host).map((a) => a.href.split(/[?#]/)[0]);
  const contact = links.find((u) => /contact|enquir|get-in-touch|touch/i.test(u)) || '';
  if (!em.length && contact && contact !== location.href.split(/[?#]/)[0]) {
    try {
      const t = await (await fetch(contact)).text();
      em = [...emails(t), ...cf(new DOMParser().parseFromString(t, 'text/html'))];
      if (/<textarea/i.test(t)) form = form || 2;
      cap = cap || /recaptcha|hcaptcha|turnstile/.test(t);
    } catch (e) {}
  }
  const res = [location.host, [...new Set(em)].slice(0, 3).map((e) => e.replace('@', ' at ')), form, cap ? 1 : 0, contact.replace(/^https?:\/\/[^/]+/, '').slice(0, 60), document.title.slice(0, 50), document.body ? document.body.innerText.length : 0];
  if (next) setTimeout(() => { location.href = next; }, 50);
  return JSON.stringify(res);
}
