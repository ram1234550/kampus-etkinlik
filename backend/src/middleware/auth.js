import jwt from "jsonwebtoken";

function unauthorized(res) {
  return res.status(401).json({ error: { message: "Unauthorized" } });
}

// "Bu isteği gönderen kim?" — korumalı rotalardan önce çalışır
export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return unauthorized(res);

  const token = header.slice(7); // "Bearer " kısmını at
  try {
    // decode değil verify: imza ve süre kontrol edilir
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub };
    next();
  } catch {
    return unauthorized(res); // bozuk, sahte ya da süresi dolmuş
  }
}
