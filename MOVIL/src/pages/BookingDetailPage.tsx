import { useState } from "react";
import { IonAlert } from "@ionic/react";
import { checkmarkCircleOutline } from "ionicons/icons";
import { useParams } from "react-router-dom";
import { dateLabel, endHour, money, spaces, type Booking } from "../demo";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";
import { ButtonLink } from "../components/ButtonLink";
import { Notice } from "../components/Notice";
import { MissingState } from "../components/MissingState";

export function BookingDetailPage({
  bookings,
  onCancel,
}: {
  bookings: Booking[];
  onCancel: (id: string) => void;
}) {
  const { id } = useParams();
  const booking = bookings.find((b) => b.id === id);
  const [confirmCancel, setConfirmCancel] = useState(false);
  if (!booking) return <MissingState />;
  const space = spaces.find((s) => s.id === booking.spaceId)!;
  return (
    <>
      <Heading
        back="/reservas"
        title="Tu reservación"
        subtitle="Todos los detalles de tu visita."
      />
      {booking.id.startsWith("CN-DEMO-") && booking.status === "Pendiente" && (
        <Notice>
          Reserva de ejemplo creada. No se ha enviado al servicio.
        </Notice>
      )}
      <section className="reservation-ticket">
        <div className="ticket-top">
          <Icon icon={checkmarkCircleOutline} />
          <span className={`badge ${booking.status.toLowerCase()}`}>
            {booking.status}
          </span>
        </div>
        <h2>{space.name}</h2>
        <p>Sede Centro · Casa Norte</p>
        <dl className="detail-list">
          <dt>Fecha</dt>
          <dd>{dateLabel(booking.date)}</dd>
          <dt>Horario</dt>
          <dd>
            {booking.hour} – {endHour(booking.hour, booking.duration)}
          </dd>
          <dt>Personas</dt>
          <dd>{booking.people}</dd>
          <dt>Total de ejemplo</dt>
          <dd>{money(space.price * booking.duration)} MXN</dd>
          <dt>Referencia</dt>
          <dd className="reference">{booking.id}</dd>
        </dl>
      </section>
      <Notice>
        Los estados y montos son ilustrativos. No hay cobros ni confirmaciones
        reales.
      </Notice>
      <ButtonLink to={`/espacios/${space.id}`} secondary>
        Ver espacio
      </ButtonLink>
      {["Pendiente", "Confirmada"].includes(booking.status) && (
        <button
          className="button danger"
          onClick={() => setConfirmCancel(true)}
        >
          Cancelar reserva de ejemplo
        </button>
      )}
      <IonAlert
        isOpen={confirmCancel}
        onDidDismiss={() => setConfirmCancel(false)}
        header="¿Cancelar esta reserva?"
        message="Solo cambiará el estado en esta demostración."
        buttons={[
          { text: "Conservar", role: "cancel" },
          {
            text: "Cancelar reserva",
            role: "destructive",
            handler: () => onCancel(booking.id),
          },
        ]}
      />
    </>
  );
}
