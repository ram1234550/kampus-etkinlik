import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EventList from "../components/events/EventList";
import { getUpcomingEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import type { CampusEvent } from "../types/campus-event";

function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Yaklaşanlar backend'den: GET /events/upcoming (tarihe göre sıralı gelir)
  useEffect(() => {
    getUpcomingEvents()
      .then(setEvents)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h2 className="bolum-baslik">Yaklaşan Etkinlikler</h2>
      {loading ? (
        <p className="sonuc">Yükleniyor…</p>
      ) : error ? (
        <p className="mesaj mesaj-hata" role="alert">{error}</p>
      ) : (
        <EventList events={events.slice(0, 3)} />
      )}
      <p>
        <Link className="buton" to="/events">Tüm etkinlikleri gör</Link>
      </p>
    </>
  );
}

export default HomePage;
