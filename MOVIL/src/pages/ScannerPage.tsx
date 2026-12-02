import { useState } from "react";
import { qrCodeOutline } from "ionicons/icons";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";
import { ButtonLink } from "../components/ButtonLink";
import { Notice } from "../components/Notice";

export function ScannerPage() {
  const [state, setState] = useState<
    "ready" | "denied" | "unavailable" | "invalid"
  >("ready");
  return (
    <>
      <Heading
        title="Encuentra tu espacio"
        subtitle="Escanea el QR para elegir personas, tiempo y revisar el precio de tu reserva."
      />
      <div className="scanner">
        <div className="scan-frame">
          <Icon icon={qrCodeOutline} />
          <span className="scan-line" />
        </div>
        <span>Coloca el código dentro del recuadro</span>
      </div>
      <Notice>
        Vista previa del escáner. La cámara no se activa en este avance.
      </Notice>
      {state !== "ready" && (
        <div className="error-panel" role="alert">
          <h3>
            {state === "denied"
              ? "No tenemos acceso a tu cámara"
              : state === "unavailable"
                ? "Cámara no disponible"
                : "No reconocemos este código"}
          </h3>
          <p>
            {state === "denied"
              ? "Puedes habilitar el permiso en los ajustes del dispositivo o elegir tu espacio manualmente."
              : state === "unavailable"
                ? "No pudimos abrir una cámara. Puedes continuar seleccionando un espacio."
                : "El QR debe corresponder a un espacio de Casa Norte. Inténtalo otra vez o busca el espacio."}
          </p>
          <button className="text-button" onClick={() => setState("ready")}>
            Volver al escáner
          </button>
        </div>
      )}
      <ButtonLink to="/espacios" secondary>
        Elegir espacio manualmente
      </ButtonLink>
      <details className="demo-controls">
        <summary>Probar estados de la maqueta</summary>
        <div className="stack">
          <ButtonLink to="/espacios/cubiculo-01/reservar?origen=qr">
            Simular QR válido
          </ButtonLink>
          <button
            className="button secondary"
            onClick={() => setState("denied")}
          >
            Simular permiso denegado
          </button>
          <button
            className="button secondary"
            onClick={() => setState("unavailable")}
          >
            Simular cámara no disponible
          </button>
          <button
            className="button secondary"
            onClick={() => setState("invalid")}
          >
            Simular QR inválido
          </button>
        </div>
      </details>
    </>
  );
}
