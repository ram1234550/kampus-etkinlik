import dns from "node:dns";
import mongoose from "mongoose";

// Veritabanına bağlanır; adres sadece .env'deki MONGODB_URI'den gelir
export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI tanımlı değil");
  }

  // Atlas (mongodb+srv) adresi SRV kaydıyla çözülür. Ağa göre bu sorgu
  // bazen sistem DNS'inde (querySrv EBADRESP), bazen genel DNS'te
  // (querySrv ETIMEOUT) başarısız oluyor: önce sistem DNS'i, olmazsa genel DNS.
  const opts = { serverSelectionTimeoutMS: 10000 };
  try {
    await mongoose.connect(uri, opts);
  } catch (err) {
    if (!uri.startsWith("mongodb+srv://") || !String(err.message).includes("querySrv")) throw err;
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    await mongoose.connect(uri, opts);
  }

  // uri yazdırılmaz (içinde şifre var); sadece host ve veritabanı adı
  const { host, name } = mongoose.connection;
  const yer = uri.startsWith("mongodb+srv://") ? "Atlas" : "yerel";
  console.log(`MongoDB bağlandı (${yer}): ${host}/${name}`);
}
