import type { ReactNode } from "react";
import { IonContent, IonPage } from "@ionic/react";
import { Brand } from "./Brand";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <IonPage>
      <IonContent>
        <div className="app-shell">
          <header className="app-header">
            <Brand />
            <span className="demo-pill">Vista previa</span>
          </header>
          <div className="demo-banner">
            Perfil de ejemplo · sin conexión al servicio
          </div>
          <main id="main-content">{children}</main>
        </div>
      </IonContent>
    </IonPage>
  );
}
