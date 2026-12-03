import { logOutOutline, createOutline, cameraOutline } from "ionicons/icons";
import { useLocation } from "react-router-dom";
import type { ClientProfile } from "../types/profile";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";
import { Notice } from "../components/Notice";
import { ButtonLink } from "../components/ButtonLink";
import { ProfileAvatar } from "../components/ProfileAvatar";

interface ProfilePageProps {
  profile: ClientProfile;
  onLogout: () => void;
}

export function ProfilePage({ profile, onLogout }: ProfilePageProps) {
  const location = useLocation();
  const saved = location.state?.profileSaved === true;

  return (
    <>
      <Heading title="Mi perfil" subtitle="Tu información, siempre al día." />
      {saved && (
        <div className="success-notice" role="status">
          Cambios guardados en la demostración.
        </div>
      )}
      <section className="profile-card">
        <ProfileAvatar name={profile.name} photoUrl={profile.photoUrl} />
        <h2>{profile.name}</h2>
        <span className="client-badge">Cliente Casa Norte</span>
        <p>
          {profile.photoUrl
            ? "Foto de ejemplo"
            : "Aún no tienes una foto de perfil"}
        </p>
      </section>
      <section className="info-card">
        <h2 className="section-heading">Datos personales</h2>
        <dl className="profile-data">
          <div>
            <dt>Nombre completo</dt>
            <dd>{profile.name}</dd>
          </div>
          <div>
            <dt>Correo electrónico</dt>
            <dd>{profile.email}</dd>
          </div>
          <div>
            <dt>Teléfono</dt>
            <dd>{profile.phone}</dd>
          </div>
        </dl>
      </section>
      <ButtonLink to="/perfil/editar">
        <Icon icon={createOutline} /> Editar mi perfil
      </ButtonLink>
      <div className="photo-hint">
        <Icon icon={cameraOutline} />
        <p>
          Desde la edición podrás probar cómo tomar y cambiar tu foto de perfil.
        </p>
      </div>
      <button className="button secondary" onClick={onLogout}>
        <Icon icon={logOutOutline} /> Salir de la demostración
      </button>
      <Notice>
        Datos ficticios en memoria. Se reinician al recargar o salir; no se
        actualiza una cuenta real.
      </Notice>
    </>
  );
}
