import { qrCodeOutline, scanOutline } from "ionicons/icons";
import { Link } from "react-router-dom";
import { localDate, spaces, type Booking } from "../demo";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";
import { ButtonLink } from "../components/ButtonLink";
import { SpaceCard } from "../components/SpaceCard";
import { BookingCard } from "../components/BookingCard";

export function HomePage({
  name,
  bookings,
}: {
  name: string;
  bookings: Booking[];
}) {
  const next = [...bookings]
    .filter(
      (b) =>
        ["Pendiente", "Confirmada"].includes(b.status) && b.date >= localDate(),
    )
    .sort((a, b) =>
      `${a.date}${a.hour}`.localeCompare(`${b.date}${b.hour}`),
    )[0];
  return (
    <>
      <Heading
        title={`Hola, ${name.split(" ")[0]}.`}
        subtitle="Encuentra tu espacio para hoy."
      />
      <section className="scan-hero">
        <div className="hero-icon">
          <Icon icon={qrCodeOutline} />
        </div>
        <span className="eyebrow">YA ESTÁS EN CASA NORTE</span>
        <h2>
          Escanea.
          <br />
          Elige. Reserva.
        </h2>
        <p>Encuentra el QR de tu espacio y consulta sus horarios.</p>
        <ButtonLink to="/escanear">
          Escanear un espacio <Icon icon={scanOutline} />
        </ButtonLink>
        <Link className="hero-link" to="/espacios">
          Prefiero elegir un espacio
        </Link>
      </section>
      <div className="section-title">
        <h2>Tu próxima visita</h2>
        <Link to="/reservas">Ver todas</Link>
      </div>
      {next ? (
        <BookingCard booking={next} />
      ) : (
        <div className="empty-inline">
          Todavía no tienes una próxima visita. Elige un espacio para comenzar.
        </div>
      )}
      <div className="section-title">
        <h2>Un espacio para cada plan</h2>
      </div>
      <SpaceCard space={spaces[0]} />
    </>
  );
}
