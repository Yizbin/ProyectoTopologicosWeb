import { useState } from "react";
import { IonApp } from "@ionic/react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { initialProfile } from "./demo";
import type { ClientProfile } from "./types/profile";
import { LoginPage } from "./pages/LoginPage";
import { ProfilePage } from "./pages/ProfilePage";
import { EditProfilePage } from "./pages/EditProfilePage";

export function App() {
  const [signedIn, setSignedIn] = useState(false);
  const [profile, setProfile] = useState<ClientProfile>(initialProfile);
  const navigate = useNavigate();

  function enter() {
    setSignedIn(true);
    navigate("/perfil", { replace: true });
  }

  function logout() {
    setSignedIn(false);
    setProfile(initialProfile);
    navigate("/login", { replace: true });
  }

  function saveProfile(updatedProfile: ClientProfile) {
    setProfile(updatedProfile);
    navigate("/perfil", { replace: true, state: { profileSaved: true } });
  }

  return (
    <IonApp>
      <AppLayout>
        <Routes>
          <Route
            path="/login"
            element={
              signedIn ? (
                <Navigate to="/perfil" replace />
              ) : (
                <LoginPage onEnter={enter} />
              )
            }
          />
          <Route
            path="/perfil"
            element={
              signedIn ? (
                <ProfilePage profile={profile} onLogout={logout} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/perfil/editar"
            element={
              signedIn ? (
                <EditProfilePage profile={profile} onSave={saveProfile} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="*"
            element={<Navigate to={signedIn ? "/perfil" : "/login"} replace />}
          />
        </Routes>
      </AppLayout>
    </IonApp>
  );
}
