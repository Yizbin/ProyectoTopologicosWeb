import { useState, type FormEvent } from "react";
import { IonAlert } from "@ionic/react";
import { cameraOutline, arrowBackOutline } from "ionicons/icons";
import { useNavigate } from "react-router-dom";
import type { ClientProfile } from "../types/profile";
import { Icon } from "../components/Icon";
import { Heading } from "../components/Heading";
import { Notice } from "../components/Notice";
import { ProfileAvatar } from "../components/ProfileAvatar";
import { PhotoCaptureModal } from "../components/PhotoCaptureModal";

interface EditProfilePageProps {
  profile: ClientProfile;
  onSave: (profile: ClientProfile) => Promise<void>;
}

export function EditProfilePage({ profile, onSave }: EditProfilePageProps) {
  const [draft, setDraft] = useState<ClientProfile>({ ...profile });
  const [saving, setSaving] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<
    "name" | "email" | "phone" | null
  >(null);
  const navigate = useNavigate();
  const changed =
    draft.name !== profile.name ||
    draft.email !== profile.email ||
    draft.phone !== profile.phone ||
    draft.photoUrl !== profile.photoUrl;

  function cancel() {
    if (saving) return;
    if (changed) setDiscardOpen(true);
    else navigate("/perfil");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    const email = draft.email.trim();
    const phone = draft.phone.trim();
    if (!name) {
      setErrorField("name");
      setError("Escribe tu nombre completo.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorField("email");
      setError("Escribe un correo electrónico válido.");
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "").length;
    if (
      !/^[+\d\s()-]+$/.test(phone) ||
      phoneDigits < 10 ||
      phoneDigits > 15
    ) {
      setErrorField("phone");
      setError("Escribe un teléfono válido de entre 10 y 15 dígitos.");
      return;
    }
    setSaving(true);
    setError("");
    setErrorField(null);
    try {
      await onSave({ ...draft, name, email, phone });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo guardar el perfil.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button type="button" className="back back-button" onClick={cancel}>
        <Icon icon={arrowBackOutline} /> Volver a mi perfil
      </button>
      <Heading
        title="Editar mi perfil"
        subtitle="Actualiza tus datos y dale tu toque personal."
      />
      <form className="stack" onSubmit={submit} aria-busy={saving}>
        <fieldset disabled={saving} className="edit-fields">
          <section className="photo-editor" aria-label="Foto de perfil">
            <ProfileAvatar name={draft.name} photoUrl={draft.photoUrl} />
            <button
              className="button secondary"
              type="button"
              onClick={() => setCameraOpen(true)}
            >
              <Icon icon={cameraOutline} />{" "}
              {draft.photoUrl ? "Volver a tomar foto" : "Tomar foto de perfil"}
            </button>
            {draft.photoUrl && (
              <button
                className="text-button"
                type="button"
                onClick={() =>
                  setDraft((current) => ({ ...current, photoUrl: null }))
                }
              >
                Quitar foto
              </button>
            )}
            <p>La foto se enviará al guardar los cambios.</p>
          </section>
          <label>
            Nombre completo
            <input
              name="name"
              aria-describedby={
                error && errorField === "name" ? "profile-error" : undefined
              }
              aria-invalid={
                (Boolean(error) && errorField === "name") || undefined
              }
              autoComplete="name"
              required
              maxLength={80}
              value={draft.name}
              onChange={(event) => {
                setError("");
                setErrorField(null);
                setDraft((current) => ({
                  ...current,
                  name: event.target.value,
                }));
              }}
            />
          </label>
          <label>
            Correo electrónico
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={draft.email}
              aria-describedby={
                error && errorField === "email" ? "profile-error" : undefined
              }
              aria-invalid={
                (Boolean(error) && errorField === "email") || undefined
              }
              onChange={(event) => {
                setError("");
                setErrorField(null);
                setDraft((current) => ({
                  ...current,
                  email: event.target.value,
                }));
              }}
            />
          </label>
          <label>
            Teléfono
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              required
              maxLength={25}
              value={draft.phone}
              aria-describedby={
                error && errorField === "phone" ? "profile-error" : undefined
              }
              aria-invalid={
                (Boolean(error) && errorField === "phone") || undefined
              }
              onChange={(event) => {
                setError("");
                setErrorField(null);
                setDraft((current) => ({
                  ...current,
                  phone: event.target.value,
                }));
              }}
            />
          </label>
          {error && (
            <p id="profile-error" className="form-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="button"
            type="submit"
            disabled={!changed || saving}
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
          <button className="button secondary" type="button" onClick={cancel}>
            Cancelar
          </button>
        </fieldset>
      </form>
      <Notice>Los datos y la foto se guardan en tu cuenta al confirmar.</Notice>
      <PhotoCaptureModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onAccept={(photoUrl) => {
          setDraft((current) => ({ ...current, photoUrl }));
          setCameraOpen(false);
        }}
      />
      <IonAlert
        isOpen={discardOpen}
        onDidDismiss={() => setDiscardOpen(false)}
        header="¿Descartar los cambios?"
        message="Los datos y la foto que no guardaste se perderán."
        buttons={[
          { text: "Seguir editando", role: "cancel" },
          {
            text: "Descartar",
            role: "destructive",
            handler: () => navigate("/perfil"),
          },
        ]}
      />
    </>
  );
}
