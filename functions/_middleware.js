// Cloudflare Pages: الآيفون ما يشغل الفيديو إلا إذا السيرفر جاوب على Range بـ206. ملفات Pages الثابتة ترجع 200 دائماً.
// يشتغل على mp4 بس (شوف _routes.json). جيت هاب يتجاهل هذا الملف.
export async function onRequest({ request, env, next }) {
  const range = request.headers.get("Range");
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const h = new Headers(request.headers); h.delete("Range"); h.delete("If-Range");
  const cond = range && request.headers.get("If-Range");
  if (range) { h.delete("If-None-Match"); h.delete("If-Modified-Since"); }
  const res = await env.ASSETS.fetch(new Request(request.url, { method: range ? "GET" : request.method, headers: h }));
  const out = new Headers(res.headers); out.set("Accept-Ranges", "bytes");
  if (res.ok) out.set("Cache-Control", "public, max-age=14400");
  const plain = () => new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
  if (res.status !== 200 || !range || !/^video\//.test(res.headers.get("Content-Type") || "")) return plain();
  if (cond && cond !== res.headers.get("ETag")) return plain();
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || (!m[1] && !m[2])) return plain();
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  let a, b;
  if (m[1]) { a = +m[1]; b = m[2] ? Math.min(+m[2], size - 1) : size - 1; } else { a = Math.max(0, size - +m[2]); b = size - 1; }
  out.delete("Content-Encoding");
  if (a >= size || a > b) { out.set("Content-Range", `bytes */${size}`); out.delete("Content-Length"); return new Response(null, { status: 416, headers: out }); }
  out.set("Content-Range", `bytes ${a}-${b}/${size}`); out.set("Content-Length", String(b - a + 1));
  return new Response(request.method === "HEAD" ? null : buf.slice(a, b + 1), { status: 206, headers: out });
}
