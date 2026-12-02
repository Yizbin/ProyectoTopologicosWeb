import { AppLayout } from "./components/AppLayout";
import { useState } from "react";
import { IonApp } from "@ionic/react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { initialBookings, type Booking } from "./demo";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { HomePage } from "./pages/HomePage";
import { ScannerPage } from "./pages/ScannerPage";
import { CatalogPage } from "./pages/CatalogPage";
import { SpaceDetailPage } from "./pages/SpaceDetailPage";
import { ReservePage } from "./pages/ReservePage";
import { BookingsPage } from "./pages/BookingsPage";
import { BookingDetailPage } from "./pages/BookingDetailPage";
import { ProfilePage } from "./pages/ProfilePage";

export function App() {
  const [signedIn, setSignedIn] = useState(false);
  const [name, setName] = useState("Andrea");
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const navigate = useNavigate();
  function enter(value: string) {
    setName(value.trim() || "Andrea");
    setSignedIn(true);
    navigate("/inicio", { replace: true });
  }
  function logout() {
    setSignedIn(false);
    setBookings(initialBookings);
    navigate("/login", { replace: true });
  }
  return (
    <IonApp>
      <AppLayout signedIn={signedIn}>
        <Routes>
          <Route
            path="/login"
            element={
              signedIn ? (
                <Navigate to="/inicio" replace />
              ) : (
                <LoginPage onEnter={enter} />
              )
            }
          />
          <Route
            path="/registro"
            element={
              signedIn ? (
                <Navigate to="/inicio" replace />
              ) : (
                <RegisterPage onEnter={enter} />
              )
            }
          />
          <Route
            path="/*"
            element={
              signedIn ? (
                <Routes>
                  <Route
                    path="inicio"
                    element={<HomePage name={name} bookings={bookings} />}
                  />
                  <Route path="escanear" element={<ScannerPage />} />
                  <Route path="espacios" element={<CatalogPage />} />
                  <Route path="espacios/:id" element={<SpaceDetailPage />} />
                  <Route
                    path="espacios/:id/reservar"
                    element={
                      <ReservePage
                        onCreate={(b) =>
                          setBookings((current) => [b, ...current])
                        }
                      />
                    }
                  />
                  <Route
                    path="reservas"
                    element={<BookingsPage bookings={bookings} />}
                  />
                  <Route
                    path="reservas/:id"
                    element={
                      <BookingDetailPage
                        bookings={bookings}
                        onCancel={(id) =>
                          setBookings((current) =>
                            current.map((b) =>
                              b.id === id ? { ...b, status: "Cancelada" } : b,
                            ),
                          )
                        }
                      />
                    }
                  />
                  <Route
                    path="perfil"
                    element={<ProfilePage name={name} onLogout={logout} />}
                  />
                  <Route path="*" element={<Navigate to="/inicio" replace />} />
                </Routes>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </AppLayout>
    </IonApp>
  );
}
