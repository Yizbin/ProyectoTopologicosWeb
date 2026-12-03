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
import { takeProfilePhoto } from "../services/camera";
import { Icon } from "./Icon";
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
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function capture() {
    setBusy(true);
    setError("");
    try {
      const result = await takeProfilePhoto();
      if (result) setPhoto(result);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "No se pudo abrir la cámara.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <IonModal
      isOpen={isOpen}
      canDismiss={!busy}
      onDidDismiss={() => {
        setPhoto(null);
        setError("");
        onClose();
      }}
    >
      <IonHeader>
        <IonToolbar>
          <IonTitle>{photo ? "Revisa tu foto" : "Foto de perfil"}</IonTitle>
          <IonButtons slot="end">
            <IonButton disabled={busy} onClick={onClose}>
              Cerrar
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="camera-content">
          {photo ? (
            <img
              className="photo-preview"
              src={photo}
              alt="Vista previa de tu nueva foto de perfil"
            />
          ) : (
            <div className="camera-view">
              <div className="portrait-guide">
                <Icon icon={personOutline} />
              </div>
              <p>Busca un lugar con buena luz y mira hacia la cámara.</p>
            </div>
          )}
          <h2>{photo ? "¿Te gusta cómo se ve?" : "Tu mejor presentación."}</h2>
          <p>
            La foto no se envía hasta guardar el perfil. Si no puedes usar la
            cámara, conserva tu foto actual y continúa editando tus datos.
          </p>
          {error && (
            <div className="error-panel" role="alert">
              <p>{error}</p>
            </div>
          )}
          {photo && (
            <button
              className="button"
              disabled={busy}
              onClick={() => onAccept(photo)}
            >
              Usar esta foto
            </button>
          )}
          <button
            className="button secondary"
            disabled={busy}
            onClick={capture}
          >
            <Icon icon={cameraOutline} />
            {busy
              ? "Abriendo cámara…"
              : photo
                ? "Volver a tomar"
                : "Tomar foto"}
          </button>
          <button
            className="button secondary"
            disabled={busy}
            onClick={onClose}
          >
            Cancelar y conservar mi foto
          </button>
        </div>
      </IonContent>
    </IonModal>
  );
}
