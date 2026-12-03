import type { FormEvent } from "react";
import { arrowForwardOutline, personOutline } from "ionicons/icons";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";
import { Notice } from "../components/Notice";

export function LoginPage({ onEnter }: { onEnter: () => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onEnter();
  }

  return (
    <div className="auth-page">
      <div className="auth-art">
        <Icon icon={personOutline} />
        <span>Tu perfil, a tu manera.</span>
      </div>
      <Heading
        title="Qué bueno verte."
        subtitle="Actualiza tus datos y tu foto de perfil en Casa Norte."
      />
      <form onSubmit={submit} className="stack">
        <label>
          Correo electrónico
          <input
            type="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            required
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            placeholder="Escribe tu contraseña"
            required
          />
        </label>
        <button className="button" type="submit">
          Iniciar sesión <Icon icon={arrowForwardOutline} />
        </button>
      </form>
      <div className="divider">
        <span>o explora el diseño</span>
      </div>
      <button className="button secondary" onClick={onEnter}>
        Entrar a la demostración
      </button>
      <Notice>
        Acceso simulado a una cuenta de cliente. No ingreses credenciales
        reales: no se envían ni guardan.
      </Notice>
    </div>
  );
}
