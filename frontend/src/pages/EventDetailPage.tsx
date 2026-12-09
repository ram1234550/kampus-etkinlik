import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import EventDetail from "../components/events/EventDetail";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { CampusEvent } from "../types/campus-event";

// Detay listeden bulunmaz: id ile API'den istenir
function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getEventById(id ?? "")
      .then(setEvent)
      .catch((err) => setError(getErrorMessage(err))) // 404 -> "Kayıt bulunamadı."
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="sonuc">Yükleniyor…</p>;
  if (error || !event) {
    return (
      <>
        <h2 className="bolum-baslik">Etkinlik</h2>
        <p className="mesaj mesaj-hata" role="alert">{error || "Kayıt bulunamadı."}</p>
      </>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">{event.title}</h2>
      <EventDetail event={event} canEdit={user !== null && user._id === event.owner} />
    </>
  );
}

export default EventDetailPage;
