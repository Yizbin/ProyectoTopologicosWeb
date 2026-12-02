import { IonIcon } from "@ionic/react";

export function Icon({ icon }: { icon: string }) {
  return <IonIcon icon={icon} aria-hidden="true" />;
}
