import { useState } from "react";
import { type Booking } from "../demo";
import { Heading } from "../components/Heading";
import { BookingCard } from "../components/BookingCard";
import { EmptyState } from "../components/EmptyState";

export function BookingsPage({ bookings }: { bookings: Booking[] }) {
  const [tab, setTab] = useState("Próximas");
  const filtered = bookings.filter((b) =>
    tab === "Próximas"
      ? ["Pendiente", "Confirmada"].includes(b.status)
      : ["Cancelada", "Completada"].includes(b.status),
  );
  return (
    <>
      <Heading
        title="Mis reservaciones"
        subtitle="Un espacio en tu agenda, un lugar para ti."
      />
      <div className="segmented">
        {["Próximas", "Historial"].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            className={tab === t ? "selected" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="stack">
        {filtered.map((b) => (
          <BookingCard key={b.id} booking={b} />
        ))}
      </div>
      {!filtered.length && (
        <EmptyState
          title={
            tab === "Próximas"
              ? "Tu próxima visita está por llegar"
              : "Todavía no hay historial"
          }
          text="Aquí encontrarás las reservaciones de esta demostración."
        />
      )}
    </>
  );
}
