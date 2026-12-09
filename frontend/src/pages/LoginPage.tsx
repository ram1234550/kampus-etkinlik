import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage, getStatus } from "../api/client";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // 1. Önce vizedeki alan kontrolleri
    const found: { email?: string; password?: string } = {};
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // 2. API'ye git; istek sürerken düğme kilitli
    setSubmitting(true);
    setServerError("");
    try {
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      // Hangisinin yanlış olduğu söylenmez
      setServerError(
        getStatus(err) === 401 ? "E-posta ya da şifre hatalı." : getErrorMessage(err),
      );
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Giriş Yap</h2>
      <form className="form" noValidate onSubmit={handleSubmit}>
        {serverError && <p className="mesaj mesaj-hata" role="alert">{serverError}</p>}
        <p>
          <label htmlFor="email">E-posta</label>
          <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined} />
          <span className="hata-metni">{errors.email}</span>
        </p>
        <p>
          <label htmlFor="password">Şifre</label>
          <input type="password" id="password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined} />
          <span className="hata-metni">{errors.password}</span>
        </p>
        <button type="submit" disabled={submitting}>
          {submitting ? "Giriş yapılıyor…" : "Giriş yap"}
        </button>
        <p className="form-linkler">
          <Link to="/forgot-password">Şifremi unuttum</Link>
          <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
        </p>
      </form>
    </>
  );
}

export default LoginPage;
