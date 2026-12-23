/* Cloudflare Worker: static assets ignore Range requests, but Safari / iPhone only plays a video from a server that answers them (206).
   Runs only for .mp4 / .webm (wrangler.jsonc run_worker_first); everything else is served directly. Files are <= 25 MB (asset limit), so buffering is fine. */
import { chat } from './ai.js';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/chat') return chat(request, env);
    const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    const res = await env.ASSETS.fetch(request);
    if (res.status !== 200) return res;
    const h = new Headers(res.headers); h.set('Accept-Ranges', 'bytes');
    if (!m || !(m[1] || m[2]) || request.method !== 'GET') return new Response(res.body, { status: 200, headers: h });
    const buf = await res.arrayBuffer(), size = buf.byteLength;
    const start = m[1] ? +m[1] : Math.max(0, size - +m[2]);
    const end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    h.delete('Content-Length');
    if (start > end || start >= size) { h.set('Content-Range', `bytes */${size}`); return new Response(null, { status: 416, headers: h }); }
    h.set('Content-Range', `bytes ${start}-${end}/${size}`);
    return new Response(buf.slice(start, end + 1), { status: 206, headers: h });
  }
};
