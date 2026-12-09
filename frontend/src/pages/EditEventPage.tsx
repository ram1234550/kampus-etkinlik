import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EventForm from "../components/forms/EventForm";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent } from "../types/campus-event";
import { apiToInput } from "../utils/format-date";

function EditEventPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { updateEvent } = useEvents();
  const navigate = useNavigate();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Adres elle yazılarak da açılabilir: etkinliği API'den al
  useEffect(() => {
    setLoading(true);
    setError("");
    getEventById(id ?? "")
      .then(setEvent)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="sonuc">Yükleniyor…</p>;

  let message = error;
  if (!message && event && user?._id !== event.owner) message = "Bu etkinlik size ait değil.";
  if (message || !event) {
    return (
      <>
        <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
        <p className="mesaj mesaj-hata" role="alert">{message || "Kayıt bulunamadı."}</p>
      </>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      <EventForm
        initialData={{
          title: event.title,
          category: event.category,
          date: apiToInput(event.date), // "15-10-2026" -> "2026-10-15"
          time: event.time,
          location: event.location,
          capacity: String(event.capacity),
          description: event.description,
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </>
  );
}

export default EditEventPage;
