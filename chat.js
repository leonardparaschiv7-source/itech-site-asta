/* iTECH — chat assistant with ready-made answers (live since 2026-12-19). No AI and no network: reply() answers from config.js
   (prices as written in packagesConfig.pricing, answers from faqConfig); any other question gets a WhatsApp button that carries it.
   Later reply() can be replaced by a call to an AI server. Texts: i18n.js. */
(function () {
'use strict';
const C = window.ITECH_CONFIG, I = window.ITECH_I18N, T = window.ITECH_T;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const QUICK = ['Prices and packages', 'How long does it take?', 'Maintenance', 'Can you redesign my existing website?', 'Contact'];
const svg = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = [   // one per QUICK question
  '<path d="M3 12V4h8l10 10-7 7z"/><circle cx="8" cy="8.5" r="1.3"/>', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  '<path d="M12 3l8 3v6c0 4.5-3.5 7.8-8 9-4.5-1.2-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>', '<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>', '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>'];
const CLOSE = svg('<path d="M6 6l12 12M18 6L6 18"/>', 1.8);
const orb = () => { const s = el('span', 'ch-orb'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<img src="img/drone-orb.webp" alt="" width="420" height="312" decoding="async">'; return s; };

function reply(text) {
  const q = text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const L = C.packagesConfig.pricing[I.lang] || C.packagesConfig.pricing.en;
  const faq = i => T(C.faqConfig.items[i].a);
  const pack = ['start', 'grow', 'premium'].find(id => new RegExp(`\\b${id}\\b`).test(q));
  if (pack) { const p = L.packages[pack]; return `${p.title}: ${p.launchPrice}\n${p.features.slice(0, 5).map(f => '• ' + (Array.isArray(f) ? f[0] : f)).join('\n')}`; }
  if (/mentenan|maintenance|wartung/.test(q)) return faq(5);
  if (/cat (timp|dureaza)|dureaz|termen|how long|take|dauer|lange/.test(q)) return faq(1);
  if (/pret|cost|pachet|cat e|price|package|how much|preis|paket|kostet/.test(q))
    return `${['start', 'grow', 'premium'].map(id => `• ${L.packages[id].title}: ${L.packages[id].launchPrice}`).join('\n')}\n${L.note}`;
  if (/contact|whatsapp|telefon|phone|e-?mail|kontakt/.test(q)) { const K = C.finalContact; return `WhatsApp: ${K.whatsappDisplay}\nEmail: ${K.email}`; }
  if (/template|sablon|custom|\bunic\b|vorlage/.test(q)) return faq(2);
  if (/redesign|refac|site(ul)? (vechi|existent)/.test(q)) return faq(3);
  return null;   // not a ready-made question: ask() offers WhatsApp
}

const btn = el('button', 'ch-fab'), box = el('section', 'ch-box'), tip = el('button', 'ch-tip');
const head = el('header', 'ch-head'), who = el('div', 'ch-who'), title = el('strong'), sub = el('span'), close = el('button', 'ch-x');
const note = el('p', 'ch-note'), log = el('div', 'ch-log'), quick = el('div', 'ch-quick'), form = el('form', 'ch-form'), input = el('input'), send = el('button', 'ch-send'), wa = el('a', 'ch-wa'), waText = el('span');
btn.type = close.type = tip.type = 'button';
btn.innerHTML = `${svg('<path d="M4 5h16v11H9l-5 4z"/>')}<span class="ch-fab-x" aria-hidden="true">${CLOSE}</span>`;
close.innerHTML = CLOSE; send.innerHTML = svg('<path d="M5 12h13M12 5l7 7-7 7"/>', 2);
btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ch-box');
box.id = 'ch-box'; box.hidden = true; box.setAttribute('role', 'dialog'); tip.hidden = true;
log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
input.type = 'text'; input.maxLength = 500; input.autocomplete = 'off';
wa.target = '_blank'; wa.rel = 'noopener noreferrer';
wa.innerHTML = svg('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9c0 3.5 2.500 6 6 6l.8-1.500-2-1-1 .8c-1.200-.5-2-1.300-2.500-2.500l.8-1-1-2z"/>');
wa.append(waText);
who.append(title, sub); head.append(who, close); form.append(input, send); box.append(head, log, quick, wa, form, note);   // drone avatar (orb()) removed from the head by the owner, 2026-12-03

let waiting = [];
const say = (text, from) => { const p = el('p', 'ch-msg ch-' + from, text); log.append(p); log.scrollTop = log.scrollHeight; return p; };
const ask = (text, key) => {   // key: the English QUICK text, so a quick question matches in every language
  box.classList.add('talking'); say(text, 'me');
  const dots = say('', 'bot'); dots.classList.add('ch-typing'); dots.setAttribute('aria-hidden', 'true'); dots.innerHTML = '<i></i><i></i><i></i>'; log.scrollTop = log.scrollHeight;
  waiting.push(setTimeout(() => { dots.remove();
    const answer = reply(key || text);
    if (answer) { say(answer, 'bot'); return; }
    say(T("I don't have an answer for that yet. Write to us on WhatsApp and a person will reply."), 'bot');
    const go = el('a', 'ch-wa ch-go', T('Send this question on WhatsApp'));
    go.target = '_blank'; go.rel = 'noopener noreferrer'; go.href = `https://wa.me/${C.finalContact.whatsappNumber}?text=${encodeURIComponent(text)}`;
    log.append(go); log.scrollTop = log.scrollHeight;
  }, 550));
};
form.onsubmit = e => { e.preventDefault(); const text = input.value.trim(); if (text) { input.value = ''; ask(text); } };

// every visible text, redrawn when the page language changes (the conversation restarts in the new language)
function label() {
  const name = T('iTECH Assistant');
  btn.setAttribute('aria-label', name); box.setAttribute('aria-label', name); title.textContent = name;
  sub.textContent = T('Instant answers about packages and prices'); tip.textContent = T('Got a question?');
  close.setAttribute('aria-label', T('Close')); send.setAttribute('aria-label', T('Send'));
  input.placeholder = T('Write your question…'); input.setAttribute('aria-label', input.placeholder);
  note.textContent = T('Ready-made answers. For anything else, we reply on WhatsApp.');
  const K = C.finalContact;
  waText.textContent = T('Talk to us on WhatsApp'); wa.href = `https://wa.me/${K.whatsappNumber}?text=${encodeURIComponent(T(K.whatsappMessage))}`;
  quick.replaceChildren(...QUICK.map((k, i) => { const b = el('button'); b.type = 'button'; b.innerHTML = svg(ICONS[i]); b.append(el('span', '', T(k))); b.onclick = () => ask(b.textContent, k); return b; }));
  waiting.forEach(clearTimeout); waiting = []; box.classList.remove('talking');
  log.replaceChildren(); say(T('Hi! Ask me about packages, prices or how a project works.'), 'bot');
}
function open(on) {
  box.hidden = !on; tip.hidden = true; btn.setAttribute('aria-expanded', String(on));
  // on touch screens the keyboard must not cover the quick questions
  (on ? (matchMedia('(pointer: coarse)').matches ? close : input) : btn).focus();
}
btn.onclick = () => open(box.hidden);
tip.onclick = () => open(true);
close.onclick = () => open(false);
box.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
label();
document.body.append(box, tip, btn);

// one small invitation per visit
let tipped = false; try { tipped = !!sessionStorage.getItem('itechChatTip'); } catch (e) { }
if (!tipped) setTimeout(() => {
  if (!box.hidden) return;
  tip.hidden = false; try { sessionStorage.setItem('itechChatTip', '1'); } catch (e) { }
  setTimeout(() => { tip.hidden = true; }, 8000);
}, 7000);
})();
