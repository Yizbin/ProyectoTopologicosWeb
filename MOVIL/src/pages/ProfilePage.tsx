import { logOutOutline } from "ionicons/icons";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";

export function ProfilePage({
  name,
  onLogout,
}: {
  name: string;
  onLogout: () => void;
}) {
  return (
    <>
      <Heading title="Mi cuenta" subtitle="Tu lugar en Casa Norte." />
      <section className="profile-card">
        <div className="avatar">{name.charAt(0).toUpperCase()}</div>
        <h2>{name}</h2>
        <p>Cliente · cuenta de demostración</p>
      </section>
      <section className="info-card">
        <h3>Acerca de esta versión</h3>
        <p>
          Interfaz móvil de Casa Norte, desarrollada con React, Ionic y
          Capacitor.
        </p>
        <p>
          Puedes explorar espacios y simular reservaciones. Los cambios duran
          hasta recargar la aplicación.
        </p>
      </section>
      <section className="info-card">
        <h3>¿Necesitas ayuda?</h3>
        <p>
          Acércate a recepción para consultar los horarios y las condiciones de
          tu espacio.
        </p>
      </section>
      <button className="button secondary" onClick={onLogout}>
        <Icon icon={logOutOutline} /> Salir de la demostración
      </button>
    </>
  );
}
