import { Heading } from "./Heading";

export function MissingState() {
  return (
    <>
      <Heading back="/inicio" title="No encontramos este elemento" />
      <p>Vuelve al inicio para continuar con la demostración.</p>
    </>
  );
}
