import { arrowForwardOutline, checkmarkCircleOutline } from "ionicons/icons";
import { useParams } from "react-router-dom";
import { money, spaces } from "../demo";
import { Icon } from "../components/Icon";
import { SpaceArt } from "../components/SpaceArt";
import { Heading } from "../components/Heading";
import { ButtonLink } from "../components/ButtonLink";
import { MissingState } from "../components/MissingState";

export function SpaceDetailPage() {
  const { id } = useParams();
  const space = spaces.find((s) => s.id === id);
  if (!space) return <MissingState />;
  return (
    <>
      <Heading
        back="/espacios"
        title={space.name}
        subtitle="Casa Norte · Sede Centro"
      />
      <SpaceArt space={space} />
      <div className="detail-intro">
        <span className="eyebrow">
          {space.type} · HASTA {space.capacity} PERSONAS
        </span>
        <h2>Tu siguiente buena idea empieza aquí.</h2>
        <p>{space.description}</p>
      </div>
      <div className="amenities">
        {space.amenities.map((a) => (
          <span key={a}>
            <Icon icon={checkmarkCircleOutline} /> {a}
          </span>
        ))}
      </div>
      <section className="info-card">
        <h3>Antes de reservar</h3>
        <p>Horario de ejemplo: 08:00 a 20:00.</p>
        <p>Reserva de 1 a 4 horas, según disponibilidad.</p>
      </section>
      <div className="price-line">
        <div>
          <strong>{money(space.price)}</strong>
          <span> MXN / hora</span>
        </div>
        <span className="available">Precio de ejemplo</span>
      </div>
      <ButtonLink to={`/espacios/${space.id}/reservar`}>
        Elegir horario <Icon icon={arrowForwardOutline} />
      </ButtonLink>
    </>
  );
}
