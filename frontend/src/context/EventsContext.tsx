import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import * as eventService from "../api/event-service";
import { getErrorMessage } from "../api/client";
import type { CampusEvent, Category, EventFormData, EventPayload } from "../types/campus-event";
import { inputToApi } from "../utils/format-date";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  addEvent: (data: EventFormData) => Promise<void>;
  updateEvent: (id: string, data: EventFormData) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// Form verisini API'nin beklediği gövdeye çevirir (owner YOK: backend token'dan koyar)
function toPayload(data: EventFormData): EventPayload {
  return {
    title: data.title.trim(),
    category: data.category as Category,
    date: inputToApi(data.date), // "2026-10-15" -> "15-10-2026"
    time: data.time,
    location: data.location.trim(),
    capacity: Number(data.capacity), // metin -> sayı
    description: data.description.trim(),
  };
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // İlk açılışta bir kez (bağımlılık dizisi boş)
  useEffect(() => {
    eventService
      .getEvents()
      .then(setEvents)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Önce API, sonra state; listeye backend'in yanıtı eklenir (_id ve owner onda)
  async function addEvent(data: EventFormData) {
    const created = await eventService.createEvent(toPayload(data));
    setEvents((prev) => [...prev, created]);
  }

  async function updateEvent(id: string, data: EventFormData) {
    const updated = await eventService.updateEvent(id, toPayload(data));
    setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)));
  }

  async function deleteEvent(id: string) {
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEvents() {
  const value = useContext(EventsContext);
  if (value === null) throw new Error("EventsProvider yok");
  return value;
}
