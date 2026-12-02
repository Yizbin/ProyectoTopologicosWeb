import { type FormEvent } from "react";
import { Heading } from "../components/Heading";
import { Notice } from "../components/Notice";

export function RegisterPage({ onEnter }: { onEnter: (name: string) => void }) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    onEnter(String(values.get("nombre")));
  }
  return (
    <>
      <Heading
        back="/login"
        title="Haz espacio para ti."
        subtitle="Crea tu cuenta de Casa Norte."
      />
      <form className="stack" onSubmit={submit}>
        <label>
          Nombre completo
          <input
            name="nombre"
            autoComplete="name"
            required
            placeholder="¿Cómo te llamas?"
            maxLength={80}
          />
        </label>
        <label>
          Correo electrónico
          <input
            type="email"
            autoComplete="email"
            required
            placeholder="tu@correo.com"
          />
        </label>
        <label>
          Teléfono
          <input
            type="tel"
            autoComplete="tel"
            required
            placeholder="Tu número de contacto"
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            placeholder="Al menos 8 caracteres"
          />
        </label>
        <button className="button">Crear cuenta de ejemplo</button>
      </form>
      <Notice>
        Este formulario solo muestra la experiencia. No crea una cuenta real.
      </Notice>
    </>
  );
}
