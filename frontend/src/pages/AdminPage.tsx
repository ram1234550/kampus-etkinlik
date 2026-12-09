import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent } from "../types/campus-event";
import { formatDate } from "../utils/format-date";

function AdminPage() {
  const { events, loading, error, deleteEvent } = useEvents();
  const { user } = useAuth();
  const [actionError, setActionError] = useState("");

  async function handleDelete(event: CampusEvent) {
    if (!window.confirm(`"${event.title}" silinsin mi?`)) return;
    setActionError("");
    try {
      await deleteEvent(event._id); // önce API, sonra state
    } catch (err) {
      setActionError(getErrorMessage(err)); // 403 -> "Bu etkinlik size ait değil."
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Yönetimi</h2>
      <p>
        <Link className="buton" to="/admin/new">+ Yeni etkinlik</Link>
      </p>
      {actionError && <p className="mesaj mesaj-hata" role="alert">{actionError}</p>}

      {loading ? (
        <p className="sonuc">Yükleniyor…</p>
      ) : error ? (
        <p className="mesaj mesaj-hata" role="alert">{error}</p>
      ) : events.length === 0 ? (
        <p className="sonuc">Henüz etkinlik yok.</p>
      ) : (
        <table className="tablo">
          <thead>
            <tr>
              <th>Etkinlik</th>
              <th>Tarih</th>
              <th>Kategori</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event._id}>
                <td data-baslik="Etkinlik">{event.title}</td>
                <td data-baslik="Tarih">{formatDate(event.date)}</td>
                <td data-baslik="Kategori">{event.category}</td>
                <td className="islemler">
                  {/* Düğmeler yalnızca sahibine; asıl kontrol backend'de (403) */}
                  {user?._id === event.owner ? (
                    <>
                      <Link className="buton" to={`/admin/${event._id}/edit`}>Düzenle</Link>
                      <button
                        type="button"
                        className="buton buton-sil"
                        onClick={() => handleDelete(event)}
                      >
                        Sil
                      </button>
                    </>
                  ) : (
                    <span className="baskasina-ait">Başkasına ait</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export default AdminPage;
