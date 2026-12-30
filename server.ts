// Marcelo Games: entrega o site e repassa as mensagens das salas online.
// O celular do anfitrião guarda o jogo; aqui só passa recado, nada fica gravado em disco.
type P = { room: string; role: "h" | "c"; id: string; key: string; n: number; t: number };
type Room = { hk: string; host: any; hp: any; cs: Map<string, { ws: any; p: any }>; keys: Map<string, string>; at: number };
const rooms = new Map<string, Room>();
const MAX_ROOMS = 500, MAX_PEOPLE = 40, MAX_MSG = 24_000, TTL = 30 * 60_000;
const DIR = new URL("./site/", import.meta.url).pathname;
const ORIGIN = process.env.ORIGIN || "";
const FILES = new Map<string, any>();
for await (const f of new Bun.Glob("**/*").scan(DIR)) {
  const file = Bun.file(DIR + f), body = new Uint8Array(await file.arrayBuffer()), text = /\.(html|js|css|svg|webmanifest)$/.test(f);
  FILES.set("/" + f, { body, gz: text ? Bun.gzipSync(body, { level: 9 }) : null, type: f.endsWith(".webmanifest") ? "application/manifest+json" : file.type, tag: `"${Bun.hash(body).toString(36)}"` });
}
const send = (ws: any, o: unknown) => { try { ws?.send(JSON.stringify(o)); } catch {} };
const SEC = {
  "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "x-frame-options": "DENY",
  "content-security-policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ws: wss:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};
const server = Bun.serve<P>({
  port: Number(process.env.PORT || 8080),
  hostname: "0.0.0.0",
  fetch(req, srv) {
    const u = new URL(req.url);
    if (u.pathname === "/ws") {
      const q = u.searchParams, room = (q.get("room") || "").toUpperCase(), role = q.get("role") === "h" ? "h" : "c", id = q.get("id") || "", key = q.get("k") || "";
      if (!/^[A-Z]{4}$/.test(room) || !/^[\w-]{4,40}$/.test(id) || !/^[\w-]{8,60}$/.test(key)) return new Response("pedido inválido", { status: 400 });
      if (ORIGIN && req.headers.get("origin") !== ORIGIN) return new Response("origem não permitida", { status: 403 });
      return srv.upgrade(req, { data: { room, role, id, key, n: 0, t: Date.now() } }) ? undefined : new Response("use websocket", { status: 426 });
    }
    if (u.pathname === "/saude") return Response.json({ ok: true, salas: rooms.size });
    if (req.method !== "GET" && req.method !== "HEAD") return new Response(null, { status: 405 });
    const path = u.pathname === "/" ? "/index.html" : u.pathname, f = FILES.get(path);
    if (!f) return new Response("Página não encontrada", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", ...SEC } });
    const cache = path.startsWith("/fonts/") || /\.png$/.test(path) ? "public, max-age=604800" : "no-cache";
    const h: Record<string, string> = { "content-type": f.type, "cache-control": cache, etag: f.tag, vary: "accept-encoding", ...SEC };
    if (req.headers.get("if-none-match")?.replace("W/", "") === f.tag) return new Response(null, { status: 304, headers: h });
    const gz = f.gz && /\bgzip\b/.test(req.headers.get("accept-encoding") || ""); if (gz) h["content-encoding"] = "gzip";
    return new Response(req.method === "HEAD" ? null : gz ? f.gz : f.body, { headers: h });
  },
  websocket: {
    maxPayloadLength: MAX_MSG, idleTimeout: 60, backpressureLimit: 512_000, closeOnBackpressureLimit: true,
    open(ws) {
      const d = ws.data; let r = rooms.get(d.room);
      if (d.role === "h") {
        if (r && r.hk && r.hk !== d.key) { send(ws, { e: "taken" }); ws.close(4001, "sala em uso"); return; }
        if (!r) { if (rooms.size >= MAX_ROOMS) { send(ws, { e: "full" }); ws.close(4002, "lotado"); return; } r = { hk: d.key, host: null, hp: null, cs: new Map(), keys: new Map(), at: Date.now() }; rooms.set(d.room, r); }
        r.hk = d.key; const old = r.host; r.host = ws; if (old && old !== ws) old.close(4003, "outra aba");
        send(ws, { ok: 1 }); for (const [id, c] of r.cs) if (c.p) send(ws, { c: c.p, id });
      } else {
        // sala ainda sem anfitrião: a pessoa espera, o jogo avisa na tela
        if (!r) { if (rooms.size >= MAX_ROOMS) { send(ws, { e: "full" }); ws.close(4002, "lotado"); return; } r = { hk: "", host: null, hp: null, cs: new Map(), keys: new Map(), at: Date.now() }; rooms.set(d.room, r); }
        const k = r.keys.get(d.id); if ((k && k !== d.key) || (!r.cs.has(d.id) && r.cs.size >= MAX_PEOPLE)) { send(ws, { e: "full" }); ws.close(4004, "não entrou"); return; }
        r.keys.set(d.id, d.key); const old = r.cs.get(d.id); r.cs.set(d.id, { ws, p: old?.p ?? null }); if (old && old.ws !== ws) old.ws.close(4003, "outra aba");
        send(ws, { ok: 1 }); send(ws, { h: r.host ? r.hp : null });
      }
      r.at = Date.now();
    },
    message(ws, raw) {
      const d = ws.data, now = Date.now(); if (now - d.t > 1000) { d.t = now; d.n = 0; } if (++d.n > 60) { ws.close(4008, "rápido demais"); return; }
      if (raw === "p") { ws.send("q"); return; }
      const r = rooms.get(d.room); if (!r || typeof raw !== "string") return; let m: any; try { m = JSON.parse(raw); } catch { return; } r.at = now;
      if (d.role === "h") {
        if (r.host !== ws) return;
        if (m.bye) { r.host = null; r.hp = null; for (const c of r.cs.values()) send(c.ws, { h: null }); rooms.delete(d.room); return; }
        if (m.p && m.p.r === "h") { r.hp = m.p; const s = JSON.stringify({ h: m.p }); for (const c of r.cs.values()) try { c.ws.send(s); } catch {} }
      } else {
        const me = r.cs.get(d.id); if (!me || me.ws !== ws) return;
        if (m.bye) { r.cs.delete(d.id); send(r.host, { x: d.id }); return; }
        if (m.p && m.p.r === "c" && m.p.id === d.id) { me.p = m.p; send(r.host, { c: m.p, id: d.id }); }
      }
    },
    close(ws) {
      const d = ws.data, r = rooms.get(d.room); if (!r) return;
      if (d.role === "h") { if (r.host === ws) { r.host = null; for (const c of r.cs.values()) send(c.ws, { h: null }); } }
      else if (r.cs.get(d.id)?.ws === ws) { r.cs.delete(d.id); send(r.host, { x: d.id }); }
      r.at = Date.now();
    },
  },
});
setInterval(() => { const now = Date.now(); for (const [k, r] of rooms) if (!r.host && (now - r.at > TTL || (!r.cs.size && !r.hk))) rooms.delete(k); }, 60_000);
console.log("Marcelo Games no ar na porta", server.port);
