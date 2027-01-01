"use client";

import { useState, useSyncExternalStore } from "react";
import { weekdays } from "./model";
import type { PublicCareProfile } from "./public-profile-model";

const subscribe = () => () => {};
const localDate = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; };
export function PublicAvailability({ availability }: { availability: PublicCareProfile["availability"] }) {
  const today = useSyncExternalStore(subscribe, localDate, () => "");
  if (!availability.days.length) return <p className="muted">El horario de atención aún está por definir.</p>;
  return <div className="form-stack"><p>{availability.days.join(", ")} · {availability.start} – {availability.end}</p><p className="small-note">Horario local de atención. Las fechas señaladas están sujetas a confirmación del prestador.</p>{today && <MonthCalendar availability={availability} today={today} />}</div>;
}
function MonthCalendar({ availability, today }: { availability: PublicCareProfile["availability"]; today: string }) {
  const [offset, setOffset] = useState(0);
  const [year, month] = today.split("-").map(Number);
  const first = new Date(year, month - 1 + offset, 1);
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const padding = (first.getDay() + 6) % 7;
  const title = first.toLocaleDateString("es-CO", { month: "long", year: "numeric" });
  return <div className="public-calendar"><div className="calendar-heading"><button type="button" className="quiet-link" disabled={offset === 0} onClick={() => setOffset(offset - 1)} aria-label="Mes anterior">←</button><h3 aria-live="polite">{title}</h3><button type="button" className="quiet-link" disabled={offset === 11} onClick={() => setOffset(offset + 1)} aria-label="Mes siguiente">→</button></div>
    <table aria-label={`Disponibilidad de ${title}`}><thead><tr>{weekdays.map((day) => <th key={day} scope="col"><abbr title={day}>{day.slice(0, 2)}</abbr></th>)}</tr></thead><tbody>{Array.from({ length: Math.ceil((padding + count) / 7) }, (_, row) => <tr key={row}>{Array.from({ length: 7 }, (_, column) => {
      const day = row * 7 + column - padding + 1;
      if (day < 1 || day > count) return <td key={column} />;
      const date = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const available = date >= today && availability.days.includes(weekdays[column]) && !availability.blockedDates.includes(date);
      return <td key={column}><span className={available ? "calendar-day is-available" : "calendar-day"} aria-current={date === today ? "date" : undefined}><span aria-hidden="true">{day}</span><span className="sr-only">{date}: {available ? "día de atención" : "sin atención"}</span></span></td>;
    })}</tr>)}</tbody></table><p className="calendar-key"><span aria-hidden="true">●</span> Días de atención</p>
  </div>;
}
