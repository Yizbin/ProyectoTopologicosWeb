import { type FormEvent } from "react";
import { arrowForwardOutline, leafOutline } from "ionicons/icons";
import { Link } from "react-router-dom";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";
import { Notice } from "../components/Notice";

export function LoginPage({ onEnter }: { onEnter: (name: string) => void }) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onEnter("Andrea");
  }
  return (
    <div className="auth-page">
      <div className="auth-art">
        <Icon icon={leafOutline} />
        <span>Un lugar para tus ideas.</span>
      </div>
      <Heading
        title="Qué bueno verte."
        subtitle="Tu próximo espacio está a unos pasos."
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
      <button className="button secondary" onClick={() => onEnter("Andrea")}>
        Entrar a la demostración
      </button>
      <p className="auth-footer">
        ¿Aún no tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
      <Notice>
        Acceso simulado. No se envían ni guardan tus credenciales.
      </Notice>
    </div>
  );
}
