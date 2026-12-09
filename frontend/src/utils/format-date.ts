// API "GG-AA-YYYY" verir ve bekler; <input type="date"> "YYYY-AA-GG" ister.

// API -> kutu: "15-10-2026" -> "2026-10-15"
export function apiToInput(date: string): string {
  const [day, month, year] = date.split("-");
  return [year, month, day].join("-");
}

// Kutu -> API: "2026-10-15" -> "15-10-2026"
export function inputToApi(date: string): string {
  const [year, month, day] = date.split("-");
  return [day, month, year].join("-");
}

// Ekranda: "15-10-2026" -> "15 Ekim 2026"
export function formatDate(date: string): string {
  return new Date(`${apiToInput(date)}T00:00`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
