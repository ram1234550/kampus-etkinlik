import { api } from "./client";
import type { CampusEvent, Category, EventPayload } from "../types/campus-event";

export interface EventQuery {
  search?: string;
  category?: Category | "";
}

// Component'ler Axios'u doğrudan çağırmaz; bu fonksiyonları çağırır

export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  // Boş değerler gönderilmesin: /events?search=atölye&category=Seminer
  const params: Record<string, string> = {};
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.category) params.category = query.category;
  const { data } = await api.get<CampusEvent[]>("/events", { params });
  return data;
}

export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const { data } = await api.get<CampusEvent[]>("/events/upcoming");
  return data;
}

export async function getEventById(id: string): Promise<CampusEvent> {
  const { data } = await api.get<CampusEvent>(`/events/${id}`);
  return data;
}

export async function createEvent(payload: EventPayload): Promise<CampusEvent> {
  const { data } = await api.post<CampusEvent>("/events", payload);
  return data;
}

export async function updateEvent(id: string, payload: EventPayload): Promise<CampusEvent> {
  const { data } = await api.patch<CampusEvent>(`/events/${id}`, payload);
  return data;
}

export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${id}`);
}
