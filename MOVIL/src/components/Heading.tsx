import { arrowBackOutline } from "ionicons/icons";
import { Link } from "react-router-dom";
import { Icon } from "./Icon";

export function Heading({
  title,
  subtitle,
  back,
}: {
  title: string;
  subtitle?: string;
  back?: string;
}) {
  return (
    <div className="page-heading">
      {back && (
        <Link className="back" to={back}>
          <Icon icon={arrowBackOutline} /> Volver
        </Link>
      )}
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
