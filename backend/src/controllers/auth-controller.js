import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

// Kullanıcı yok ve parola yanlış: aynı kod, aynı mesaj
const GIRIS_HATASI = "Invalid email or password";

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: { message: "name, email and password are required" } });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: { message: "Password must be at least 6 characters" } });
    }

    const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (exists) {
      return res.status(409).json({ error: { message: "Email already registered" } });
    }

    const passwordHash = await bcrypt.hash(String(password), 10); // await unutulmasın
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json(user); // toJSON passwordHash'i siler
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: { message: "Email already registered" } });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      return res.status(401).json({ error: { message: GIRIS_HATASI } });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return res.status(401).json({ error: { message: GIRIS_HATASI } });

    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) return res.status(401).json({ error: { message: GIRIS_HATASI } });

    // payload'a sadece kullanıcının _id'si (sub)
    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me  (önce auth middleware çalışır)
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ error: { message: "User not found" } });
    res.json(user);
  } catch (err) {
    next(err);
  }
}
