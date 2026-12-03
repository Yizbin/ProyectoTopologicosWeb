import { useEffect, useState } from "react";
import { IonApp } from "@ionic/react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import type { ClientProfile } from "./types/profile";
import { LoginPage } from "./pages/LoginPage";
import { ProfilePage } from "./pages/ProfilePage";
import { EditProfilePage } from "./pages/EditProfilePage";
import {
  login,
  updateProfile,
  updatePhoto,
  getProfile,
} from "./services/profile";
import { ApiError, setSessionToken } from "./services/api";
import { getSessionToken } from "./services/session";

export function App() {
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [notice, setNotice] = useState("");
  const [restoring, setRestoring] = useState(() => Boolean(getSessionToken()));
  const [restoreError, setRestoreError] = useState("");
  const [restoreAttempt, setRestoreAttempt] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    function expired(event: Event) {
      setProfile(null);
      setNotice(
        (event as CustomEvent<string>).detail ||
          "Tu sesión expiró. Inicia sesión nuevamente.",
      );
      navigate("/login", { replace: true });
    }
    window.addEventListener("session-expired", expired);
    return () => window.removeEventListener("session-expired", expired);
  }, [navigate]);
  useEffect(() => {
    if (!getSessionToken()) {
      setRestoring(false);
      return;
    }
    let active = true;
    setRestoring(true);
    setRestoreError("");
    void getProfile()
      .then((value) => {
        if (active) setProfile(value);
      })
      .catch((error) => {
        if (!active) return;
        if (!(error instanceof ApiError && error.status === 401)) {
          setRestoreError(
            error instanceof Error
              ? error.message
              : "No se pudo recuperar tu sesión.",
          );
        }
      })
      .finally(() => {
        if (active) setRestoring(false);
      });
    return () => {
      active = false;
    };
  }, [restoreAttempt]);
  async function enter(email: string, password: string) {
    setProfile(await login(email, password));
    setNotice("");
    navigate("/perfil", { replace: true });
  }
  function logout() {
    setSessionToken(null);
    setRestoreError("");
    setRestoring(false);
    setProfile(null);
    setNotice("");
    navigate("/login", { replace: true });
  }
  async function saveProfile(draft: ClientProfile) {
    if (!profile) return;
    const updated = await updateProfile(draft);
    if (draft.photoUrl !== profile.photoUrl) {
      try {
        setProfile(await updatePhoto(draft.photoUrl));
      } catch (error) {
        // Los datos y la foto tienen operaciones independientes: informar el guardado parcial.
        if (error instanceof ApiError && error.status === 401) throw error;
        setProfile(updated);
        throw new Error(
          "Tus datos se guardaron, pero la foto no cambió. " +
            (error instanceof Error ? error.message : "Inténtalo de nuevo."),
        );
      }
    } else setProfile(updated);
    navigate("/perfil", { replace: true, state: { profileSaved: true } });
  }
  async function refresh() {
    setProfile(await getProfile());
  }
  return (
    <IonApp>
      <AppLayout>
        {restoring ? (
          <p role="status" className="notice">
            Recuperando tu sesión…
          </p>
        ) : restoreError ? (
          <section>
            <h1>No pudimos cargar tu perfil</h1>
            <p role="alert">{restoreError}</p>
            <button
              type="button"
              className="button"
              onClick={() => setRestoreAttempt((value) => value + 1)}
            >
              Reintentar
            </button>
            <button type="button" className="button secondary" onClick={logout}>
              Ir al inicio de sesión
            </button>
          </section>
        ) : (
          <Routes>
            <Route
              path="/login"
              element={
                profile ? (
                  <Navigate to="/perfil" replace />
                ) : (
                  <LoginPage onEnter={enter} notice={notice} />
                )
              }
            />
            <Route
              path="/perfil"
              element={
                profile ? (
                  <ProfilePage
                    profile={profile}
                    onLogout={logout}
                    onRefresh={refresh}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/perfil/editar"
              element={
                profile ? (
                  <EditProfilePage profile={profile} onSave={saveProfile} />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="*"
              element={<Navigate to={profile ? "/perfil" : "/login"} replace />}
            />
          </Routes>
        )}
      </AppLayout>
    </IonApp>
  );
}
