import { businessOutline, desktopOutline, leafOutline } from "ionicons/icons";
import { type Space } from "../demo";
import { Icon } from "./Icon";

export function SpaceArt({ space }: { space: Space }) {
  return (
    <div className={`space-art ${space.tone}`}>
      <span className="art-orbit" />
      <Icon
        icon={
          space.type === "PC"
            ? desktopOutline
            : space.type === "Sala"
              ? businessOutline
              : leafOutline
        }
      />
      <span className="art-caption">
        CASA NORTE / {space.type.toUpperCase()}
      </span>
    </div>
  );
}
