import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// NavLink açık sayfaya kendisi aria-current="page" ekler
function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [leaving, setLeaving] = useState(false);

  // Çıkış: önce ana sayfaya geç, oraya varınca oturumu kapat
  // (korumalı sayfadayken kapatılırsa kullanıcı giriş sayfasına atılırdı)
  function handleLogout() {
    setLeaving(true);
    navigate("/");
  }

  useEffect(() => {
    if (leaving && pathname === "/") {
      logout();
      setLeaving(false);
    }
  }, [leaving, pathname, logout]);

  return (
    <nav className="menu">
      <NavLink to="/" end>Ana Sayfa</NavLink>
      <NavLink to="/events">Etkinlikler</NavLink>
      {user ? (
        <>
          <NavLink to="/admin">Yönetim</NavLink>
          <span className="menu-kullanici">
            <span>{user.name}</span>
            <button type="button" className="cikis" onClick={handleLogout}>
              Çıkış
            </button>
          </span>
        </>
      ) : (
        <>
          <NavLink to="/login">Giriş</NavLink>
          <NavLink to="/register">Kayıt</NavLink>
        </>
      )}
    </nav>
  );
}

export default Navigation;
