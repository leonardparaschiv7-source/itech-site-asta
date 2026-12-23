/* iTECH — chat assistant. Questions go to /api/chat (ai.js, Claude); if it cannot answer, a WhatsApp button carries the question.
   Texts: i18n.js. */
(function () {
'use strict';
const C = window.ITECH_CONFIG, I = window.ITECH_I18N, T = window.ITECH_T;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const svg = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CLOSE = svg('<path d="M6 6l12 12M18 6L6 18"/>', 1.8);
const mascot = el('video', 'ch-video');   // the llama, moving; downloaded only when the chat is first opened

const btn = el('button', 'ch-fab'), box = el('section', 'ch-box'), tip = el('button', 'ch-tip');
const head = el('header', 'ch-head'), who = el('div', 'ch-who'), title = el('strong'), sub = el('span'), close = el('button', 'ch-x');
const note = el('p', 'ch-note'), log = el('div', 'ch-log'), form = el('form', 'ch-form'), input = el('input'), send = el('button', 'ch-send');
btn.type = close.type = tip.type = 'button';
btn.innerHTML = `${svg('<path d="M4 5h16v11H9l-5 4z"/>')}<span class="ch-fab-x" aria-hidden="true">${CLOSE}</span>`;
close.innerHTML = CLOSE; send.innerHTML = svg('<path d="M5 12h13M12 5l7 7-7 7"/>', 2);
btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ch-box');
box.id = 'ch-box'; box.hidden = true; box.setAttribute('role', 'dialog'); tip.hidden = true;
log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
input.type = 'text'; input.maxLength = 500; input.enterKeyHint = 'send'; input.autocomplete = 'off';
who.append(title, sub); mascot.muted = mascot.loop = mascot.playsInline = true; mascot.preload = 'none'; mascot.poster = 'img/2027/lama-chat.webp?v=2'; mascot.setAttribute('muted', ''); mascot.setAttribute('playsinline', ''); mascot.setAttribute('aria-hidden', 'true');
const face = el('span', 'ch-face'); face.append(mascot);
head.append(face, who, close); form.append(input, send); box.append(head, log, form, note);   // drone avatar (orb()) removed from the head by the owner, 2026-12-03

let history = [], turn = 0, busy = false;   // turn: raised on a language change, so a late answer is dropped
const say = (text, from) => { const p = el('p', 'ch-msg ch-' + from, text); log.append(p); log.scrollTop = log.scrollHeight; return p; };
const offer = text => {
  const go = el('a', 'ch-wa ch-go', T('Send this question on WhatsApp'));
  go.target = '_blank'; go.rel = 'noopener noreferrer'; go.href = `https://wa.me/${C.finalContact.whatsappNumber}?text=${encodeURIComponent(text)}`;
  log.append(go); log.scrollTop = log.scrollHeight;
};
async function askAI(text) {
  try {
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang: I.lang, messages: [...history.slice(-18), { role: 'user', content: text }] }), signal: AbortSignal.timeout(30000) });
    return res.ok ? (await res.json()).reply : null;
  } catch (e) { return null; }
}
const ask = async text => {
  if (busy) return;
  busy = true; const mine = turn;
  say(text, 'me');
  const dots = say('', 'bot'); dots.classList.add('ch-typing'); dots.setAttribute('aria-hidden', 'true'); dots.innerHTML = '<i></i><i></i><i></i>'; log.scrollTop = log.scrollHeight;
  const answer = await askAI(text);
  if (mine !== turn) return;
  dots.remove(); busy = false;
  const shown = answer || T("I can't answer right now. Write to us on WhatsApp and a person will reply.");
  const p = say(shown, 'bot'); log.scrollTop = p.offsetTop - log.offsetTop - 10;   // a long answer is read from its start
  if (answer) history.push({ role: 'user', content: text }, { role: 'assistant', content: shown.slice(0, 4000) });
  if (!answer || /whats ?app/i.test(answer)) offer(text);
};
form.onsubmit = e => { e.preventDefault(); const text = input.value.trim(); if (text && !busy) { input.value = ''; ask(text); } };

// every visible text, redrawn when the page language changes (the conversation restarts in the new language)
function label() {
  const name = T('iTECH Assistant');
  btn.setAttribute('aria-label', name); box.setAttribute('aria-label', name); title.textContent = name;
  sub.textContent = T('AI assistant · replies in a few seconds'); tip.textContent = T('Got a question?');
  close.setAttribute('aria-label', T('Close')); send.setAttribute('aria-label', T('Send'));
  input.placeholder = T('Write your question…'); input.setAttribute('aria-label', input.placeholder);
  const priv = el('a', '', T('Privacy')); priv.href = 'confidentialitate.html';
  note.replaceChildren(T('AI answers can be wrong. Please do not send personal data.') + ' ', priv);
  turn++; busy = false; history = [];
  log.replaceChildren(); say(T('Hi! I am the iTECH assistant. Tell me what you need: a website, a video, or just a question about prices.'), 'bot');
}
function open(on) {
  box.hidden = !on; tip.hidden = true; btn.setAttribute('aria-expanded', String(on));
  if (!on) mascot.pause();
  else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { if (!mascot.src) mascot.src = 'img/2027/lama-chat.mp4?v=2'; mascot.play().catch(() => {}); }
  // on touch screens the keyboard must not cover the greeting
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
