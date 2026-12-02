import { useState, type FormEvent } from "react";
import { arrowForwardOutline } from "ionicons/icons";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  dateLabel,
  endHour,
  localDate,
  money,
  spaces,
  type Booking,
} from "../demo";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";
import { Notice } from "../components/Notice";
import { MissingState } from "../components/MissingState";

export function ReservePage({
  onCreate,
}: {
  onCreate: (booking: Booking) => void;
}) {
  const { id } = useParams();
  const space = spaces.find((s) => s.id === id);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fromQr = params.get("origen") === "qr";
  const [date, setDate] = useState(localDate());
  const [hour, setHour] = useState("10:00");
  const [duration, setDuration] = useState(1);
  const [people, setPeople] = useState(1);
  const [review, setReview] = useState(false);
  if (!space) return <MissingState />;
  const hours = Array.from(
    { length: 13 - duration },
    (_, i) => `${String(8 + i).padStart(2, "0")}:00`,
  );
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setReview(true);
  }
  function confirm() {
    const booking: Booking = {
      id: `CN-DEMO-${Date.now()}`,
      spaceId: space!.id,
      date,
      hour,
      duration,
      people,
      status: "Pendiente",
    };
    onCreate(booking);
    navigate(`/reservas/${booking.id}?nueva=1`, { replace: true });
  }
  return (
    <>
      <Heading
        back={fromQr ? "/escanear" : `/espacios/${space.id}`}
        title={
          review
            ? "Revisa tu reservación"
            : fromQr
              ? "Prepara tu reserva"
              : "Hazlo parte de tu día"
        }
        subtitle={`${space.name} · ${money(space.price)} MXN / hora`}
      />
      {fromQr && !review && (
        <Notice>
          Espacio identificado por QR. Elige las personas y el tiempo de tu
          reserva; el precio se actualiza con la duración.
        </Notice>
      )}
      {review ? (
        <>
          <section className="info-card">
            <span className="eyebrow">RESUMEN</span>
            <h2>{space.name}</h2>
            <dl className="detail-list">
              <dt>Fecha</dt>
              <dd>{dateLabel(date)}</dd>
              <dt>Horario</dt>
              <dd>
                {hour} – {endHour(hour, duration)}
              </dd>
              <dt>Personas</dt>
              <dd>{people}</dd>
              <dt>Duración</dt>
              <dd>
                {duration} {duration === 1 ? "hora" : "horas"}
              </dd>
              <dt>Total de ejemplo</dt>
              <dd>
                <strong>{money(space.price * duration)} MXN</strong>
              </dd>
            </dl>
          </section>
          <Notice>
            Esta reservación es de demostración. No bloquea horarios, no cobra y
            se pierde al recargar.
          </Notice>
          <button className="button" onClick={confirm}>
            Crear reserva de ejemplo
          </button>
          <button className="button secondary" onClick={() => setReview(false)}>
            Editar selección
          </button>
        </>
      ) : (
        <form className="stack" onSubmit={submit}>
          <label>
            ¿Qué día?
            <input
              type="date"
              required
              min={localDate()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <div className="form-grid">
            <label>
              Duración
              <select
                value={duration}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setDuration(next);
                  if (Number(hour.split(":")[0]) + next > 20) setHour("10:00");
                }}
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "hora" : "horas"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Personas
              <select
                value={people}
                onChange={(e) => setPeople(Number(e.target.value))}
              >
                {Array.from({ length: space.capacity }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <fieldset>
            <legend>Hora de inicio</legend>
            <p className="muted">
              Horarios ilustrativos; disponibilidad sin verificar.
            </p>
            <div className="time-grid">
              {hours.map((h) => (
                <button
                  type="button"
                  key={h}
                  className={hour === h ? "selected" : ""}
                  aria-pressed={hour === h}
                  onClick={() => setHour(h)}
                >
                  {h}
                </button>
              ))}
            </div>
          </fieldset>
          <section className="total-card">
            <span>
              {duration} {duration === 1 ? "hora" : "horas"} ×{" "}
              {money(space.price)}
            </span>
            <strong>{money(space.price * duration)} MXN</strong>
          </section>
          <button className="button" type="submit">
            Revisar reservación <Icon icon={arrowForwardOutline} />
          </button>
        </form>
      )}
    </>
  );
}
