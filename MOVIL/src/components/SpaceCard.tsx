import { arrowForwardOutline, peopleOutline } from "ionicons/icons";
import { Link } from "react-router-dom";
import { money, type Space } from "../demo";
import { Icon } from "./Icon";
import { SpaceArt } from "./SpaceArt";

export function SpaceCard({ space }: { space: Space }) {
  return (
    <Link to={`/espacios/${space.id}`} className="space-card">
      <SpaceArt space={space} />
      <div className="space-card-body">
        <div className="row">
          <span className="eyebrow">{space.type}</span>
          <span className="available">Disponible · ejemplo</span>
        </div>
        <h3>{space.name}</h3>
        <p>
          <Icon icon={peopleOutline} /> Hasta {space.capacity}{" "}
          {space.capacity === 1 ? "persona" : "personas"} · Sede Centro
        </p>
        <div className="row">
          <span>
            <strong>{money(space.price)}</strong>
            <small> / hora</small>
          </span>
          <span className="round-arrow">
            <Icon icon={arrowForwardOutline} />
          </span>
        </div>
      </div>
    </Link>
  );
}
