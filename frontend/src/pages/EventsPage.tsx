import { useEffect, useState } from "react";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { getEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import type { CampusEvent, Category } from "../types/campus-event";

const categories: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

function EventsPage() {
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Arama ya da kategori değişince backend'e yeniden sor:
  // /events?search=atölye&category=Seminer — süzmeyi backend yapar
  useEffect(() => {
    let ignore = false; // eski isteğin cevabı yenisini ezmesin
    setLoading(true);
    setError("");
    getEvents({ search: searchText, category })
      .then((data) => {
        if (!ignore) setEvents(data);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [searchText, category]);

  const filtering = searchText.trim() !== "" || category !== "";

  return (
    <>
      <h2 className="bolum-baslik">Tüm Etkinlikler</h2>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={categories}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />
      {loading ? (
        <p className="sonuc">Yükleniyor…</p>
      ) : error ? (
        <p className="mesaj mesaj-hata" role="alert">{error}</p>
      ) : (
        <>
          {events.length > 0 && <p className="sonuc">{events.length} etkinlik listeleniyor.</p>}
          <EventList
            events={events}
            emptyText={filtering ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."}
          />
        </>
      )}
    </>
  );
}

export default EventsPage;
