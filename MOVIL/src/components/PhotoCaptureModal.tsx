import { useState } from "react";
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
} from "@ionic/react";
import { cameraOutline, personOutline } from "ionicons/icons";
import { demoPhotoUrl } from "../demo";
import { Icon } from "./Icon";
import { Notice } from "./Notice";

type CameraState = "ready" | "preview" | "denied" | "unavailable";

interface PhotoCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: (photoUrl: string) => void;
}

export function PhotoCaptureModal({
  isOpen,
  onClose,
  onAccept,
}: PhotoCaptureModalProps) {
  const [state, setState] = useState<CameraState>("ready");
  return (
    <IonModal
      isOpen={isOpen}
      onDidDismiss={() => {
        setState("ready");
        onClose();
      }}
    >
      <IonHeader>
        <IonToolbar>
          <IonTitle>
            {state === "preview" ? "Revisa tu foto" : "Foto de perfil"}
          </IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Cerrar</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="camera-content">
          <Notice>
            Demostración: no se activa la cámara ni se solicitan permisos
            reales.
          </Notice>
          {state === "ready" && (
            <>
              <div className="camera-view">
                <div className="portrait-guide">
                  <Icon icon={personOutline} />
                </div>
                <p>Coloca tu rostro dentro del recuadro</p>
              </div>
              <h2>Tu mejor presentación.</h2>
              <p>Busca un lugar con buena luz y mira hacia la cámara.</p>
              <button className="button" onClick={() => setState("preview")}>
                <Icon icon={cameraOutline} /> Simular captura
              </button>
              <details className="demo-controls">
                <summary>Probar estados de la cámara</summary>
                <div className="stack">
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
                </div>
              </details>
            </>
          )}
          {state === "preview" && (
            <>
              <img
                className="photo-preview"
                src={demoPhotoUrl}
                alt="Retrato ilustrativo de ejemplo para la foto de perfil"
              />
              <h2>¿Te gusta cómo se ve?</h2>
              <p>
                Es una imagen de ejemplo. Puedes aceptarla o volver a tomarla.
              </p>
              <button className="button" onClick={() => onAccept(demoPhotoUrl)}>
                Usar esta foto de ejemplo
              </button>
              <button
                className="button secondary"
                onClick={() => setState("ready")}
              >
                Volver a tomar
              </button>
            </>
          )}
          {(state === "denied" || state === "unavailable") && (
            <div className="error-panel" role="alert">
              <h2>
                {state === "denied"
                  ? "Acceso a la cámara denegado"
                  : "Cámara no disponible"}
              </h2>
              <p>
                {state === "denied"
                  ? "Para tomar una foto se necesita acceso a la cámara. En la versión conectada podrás revisar el permiso en los ajustes del dispositivo."
                  : "No se pudo abrir una cámara. Puedes conservar tu foto actual y seguir editando tus datos."}
              </p>
              <button
                className="button secondary"
                onClick={() => setState("ready")}
              >
                Volver a la simulación
              </button>
            </div>
          )}
          <button className="button secondary" onClick={onClose}>
            Cancelar y conservar mi foto
          </button>
        </div>
      </IonContent>
    </IonModal>
  );
}
