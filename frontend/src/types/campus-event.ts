// API'den gelen etkinlik (backend'in döndürdüğüyle aynı)
export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

export interface CampusEvent {
  _id: string; // MongoDB kimliği
  title: string;
  category: Category;
  date: string; // API biçimi: "15-10-2026" (GG-AA-YYYY)
  time: string; // "14:00"
  location: string;
  capacity: number;
  description: string;
  owner: string; // oluşturan kullanıcının _id'si
  createdAt?: string;
  updatedAt?: string;
}

// API'ye giden gövde: _id ve owner yok (owner'ı backend token'dan belirler)
export interface EventPayload {
  title: string;
  category: Category;
  date: string; // "GG-AA-YYYY"
  time: string;
  location: string;
  capacity: number;
  description: string;
}

// Formdaki veri: input'lar hep metin verir, tarih "YYYY-AA-GG"
export interface EventFormData {
  title: string;
  category: Category | "";
  date: string;
  time: string;
  location: string;
  capacity: string;
  description: string;
}

// Her alana en fazla bir hata mesajı
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
