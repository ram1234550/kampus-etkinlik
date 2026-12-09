import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

try {
  await connectDatabase();
  // Etkinlikleri VE kullanıcıları temizle: tekrar çalışınca unique hatası olmasın
  await Event.deleteMany({});
  await User.deleteMany({});

  // Seed kullanıcısı: parolası rastgele, veritabanında hash olarak durur
  const passwordHash = await bcrypt.hash(crypto.randomBytes(16).toString("hex"), 10);
  const seedUser = await User.create({ name: "Seed", email: "seed@kampus.local", passwordHash });

  const created = await Event.insertMany(seedEvents.map((e) => ({ ...e, owner: seedUser._id })));
  console.log(`1 kullanıcı ve ${created.length} etkinlik eklendi`);
} catch (err) {
  console.error(`Seed başarısız: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
