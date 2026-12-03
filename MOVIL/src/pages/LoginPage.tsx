import { useState, type FormEvent } from "react";
import { arrowForwardOutline, personOutline } from "ionicons/icons";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";
interface LoginPageProps {
  onEnter: (email: string, password: string) => Promise<void>;
  notice: string;
}
export function LoginPage({ onEnter, notice }: LoginPageProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await onEnter(
        String(data.get("email")).trim(),
        String(data.get("password")),
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "No se pudo iniciar sesión.",
      );
    } finally {
      setBusy(false);
    }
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
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
      <form onSubmit={submit} className="stack" aria-busy={busy}>
        <label>
          Correo electrónico
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            required
            disabled={busy}
          />
        </label>
        <label>
          Contraseña
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Escribe tu contraseña"
            required
            disabled={busy}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="button" type="submit" disabled={busy}>
          {busy ? "Iniciando sesión…" : "Iniciar sesión"}{" "}
          <Icon icon={arrowForwardOutline} />
        </button>
      </form>
    </div>
  );
}
