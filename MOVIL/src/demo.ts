import type { ClientProfile } from "./types/profile";

export const initialProfile: ClientProfile = {
  id: "cliente-demo",
  name: "Andrea López",
  email: "andrea@example.com",
  phone: "6621234567",
  photoUrl: null,
};

// Ilustración local para mostrar la vista previa sin acceder a una cámara real.
export const demoPhotoUrl = "/images/perfil-demo.svg";
