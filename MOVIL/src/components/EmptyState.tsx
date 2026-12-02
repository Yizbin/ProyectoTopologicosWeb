import { calendarOutline } from "ionicons/icons";
import { Icon } from "./Icon";
import { ButtonLink } from "./ButtonLink";

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <Icon icon={calendarOutline} />
      <h2>{title}</h2>
      <p>{text}</p>
      <ButtonLink to="/espacios">Explorar espacios</ButtonLink>
    </div>
  );
}
