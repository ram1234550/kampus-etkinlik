// Sprint 10 senaryosu (backend açıkken): node requests/sprint10-check.mjs
const B = process.env.API ?? "http://localhost:3000";
let ok = 0, fail = 0;
async function req(method, path, body, token, raw) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = raw ? token : `Bearer ${token}`;
  const r = await fetch(B + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  return { status: r.status, body: text ? JSON.parse(text) : null, text };
}
function check(name, cond) { cond ? ok++ : fail++; console.log(`${cond ? "OK  " : "FAIL"} ${name}`); }

const n = Date.now();
const A = { name: "Ayşe", email: `ayse${n}@ornek.com`, password: "gizli123" };
const Bu = { name: "Burak", email: `burak${n}@ornek.com`, password: "gizli456" };

let r = await req("POST", "/auth/register", A);
check("register 201", r.status === 201 && r.body._id && r.body.email === A.email);
check("register yanıtında passwordHash yok", !r.text.includes("passwordHash") && !r.text.includes("gizli123"));
check("aynı e-posta 409", (await req("POST", "/auth/register", { ...A, email: A.email.toUpperCase() })).status === 409);
check("eksik alan 400", (await req("POST", "/auth/register", { name: "X", email: `x${n}@a.com` })).status === 400);
await req("POST", "/auth/register", Bu);

r = await req("POST", "/auth/login", { email: A.email, password: A.password });
check("login 200 { token, user }", r.status === 200 && typeof r.body.token === "string" && r.body.user?.email === A.email);
check("login yanıtında passwordHash yok", !r.text.includes("passwordHash"));
const tA = r.body.token;
const tB = (await req("POST", "/auth/login", { email: Bu.email, password: Bu.password })).body.token;
const w1 = await req("POST", "/auth/login", { email: A.email, password: "yanlis1" });
const w2 = await req("POST", "/auth/login", { email: `yok${n}@a.com`, password: "gizli123" });
check("yanlış parola = olmayan e-posta (401, aynı mesaj)", w1.status === 401 && w2.status === 401 && w1.text === w2.text);

r = await req("GET", "/auth/me", null, tA);
check("/auth/me token'la 200", r.status === 200 && r.body.email === A.email && !r.text.includes("passwordHash"));
check("/auth/me token'sız 401", (await req("GET", "/auth/me")).status === 401);
check("/auth/me bozuk 401", (await req("GET", "/auth/me", null, tA.slice(0, -1) + (tA.endsWith("a") ? "b" : "a"))).status === 401);
check("/auth/me Bearer'sız 401", (await req("GET", "/auth/me", null, tA, true)).status === 401);

const ev = { title: "Test Etkinliği", category: "Seminer", date: "20-12-2026", owner: "507f1f77bcf86cd799439011" };
check("POST token'sız 401", (await req("POST", "/events", ev)).status === 401);
r = await req("POST", "/events", ev, tA);
const me = (await req("GET", "/auth/me", null, tA)).body;
check("POST 201, owner token'dan (body'deki yok sayılır)", r.status === 201 && r.body.owner === me._id);
const id = r.body._id;

check("B PATCH 403", (await req("PATCH", `/events/${id}`, { title: "B değiştirdi" }, tB)).status === 403);
check("B DELETE 403", (await req("DELETE", `/events/${id}`, null, tB)).status === 403);
check("PATCH owner değiştirilemez 400", (await req("PATCH", `/events/${id}`, { owner: me._id }, tA)).status === 400);
r = await req("PATCH", `/events/${id}`, { title: "A güncelledi" }, tA);
check("A PATCH 200", r.status === 200 && r.body.title === "A güncelledi");
check("A DELETE 204", (await req("DELETE", `/events/${id}`, null, tA)).status === 204);
check("silinen etkinlik 404", (await req("DELETE", `/events/${id}`, null, tA)).status === 404);
check("GET /events token'sız 200", (await req("GET", "/events")).status === 200);
r = await req("GET", "/health");
check("/health student 2616501812", r.body?.student === "2616501812");

console.log(`\n${ok} OK, ${fail} FAIL`);
