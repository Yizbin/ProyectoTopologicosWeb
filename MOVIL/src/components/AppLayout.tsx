import type { ReactNode } from "react";
import { IonContent, IonPage } from "@ionic/react";
import {
  calendarOutline,
  homeOutline,
  personOutline,
  scanOutline,
} from "ionicons/icons";
import { NavLink } from "react-router-dom";
import { Brand } from "./Brand";
import { Icon } from "./Icon";

interface AppLayoutProps {
  signedIn: boolean;
  children: ReactNode;
}

const navigation = [
  { to: "/inicio", icon: homeOutline, label: "Inicio" },
  { to: "/escanear", icon: scanOutline, label: "Escanear" },
  { to: "/reservas", icon: calendarOutline, label: "Mis reservas" },
  { to: "/perfil", icon: personOutline, label: "Mi cuenta" },
];

export function AppLayout({ signedIn, children }: AppLayoutProps) {
  return (
    <IonPage>
      <IonContent>
        <div className="app-shell">
          <header className="app-header">
            <Brand />
            <span className="demo-pill">Vista previa</span>
          </header>
          <div className="demo-banner">
            Datos de ejemplo · sin conexión al servicio
          </div>
          <main id="main-content">{children}</main>
          {signedIn && (
            <nav className="bottom-nav" aria-label="Navegación principal">
              {navigation.map(({ to, icon, label }) => (
                <NavLink key={to} to={to}>
                  <Icon icon={icon} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
}
