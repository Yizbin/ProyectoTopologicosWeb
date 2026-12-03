import type { ClientProfile } from "../types/profile";
import { request, setSessionToken, ApiError } from "./api";

interface PerfilApi {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  fotoPerfilUrl: string | null;
}
const mapProfile = (p: PerfilApi): ClientProfile => ({
  id: p.id,
  name: p.nombre,
  email: p.correo,
  phone: p.telefono,
  photoUrl: p.fotoPerfilUrl,
});

export async function login(
  email: string,
  password: string,
): Promise<ClientProfile> {
  const result = await request<{
    access_token: string;
    usuario: { rol: string };
  }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ correo: email, contrasena: password }),
  });

  if (result.usuario.rol !== "CLIENTE")
    throw new ApiError("Esta aplicación es exclusiva para clientes.");
  setSessionToken(result.access_token);
  try {
    return await getProfile();
  } catch (error) {
    setSessionToken(null);
    throw error;
  }
}

export async function getProfile() {
  return mapProfile(await request<PerfilApi>("/perfil"));
}
export async function updateProfile(profile: ClientProfile) {
  return mapProfile(
    await request<PerfilApi>("/perfil", {
      method: "PATCH",
      body: JSON.stringify({
        nombre: profile.name,
        correo: profile.email,
        telefono: profile.phone,
      }),
    }),
  );
}

export async function updatePhoto(photoUrl: string | null) {
  if (!photoUrl)
    return mapProfile(
      await request<PerfilApi>("/perfil/foto", { method: "DELETE" }),
    );
  const blob = await (await fetch(photoUrl)).blob();
  const form = new FormData();
  form.append(
    "foto",
    blob,
    "perfil." +
      (blob.type === "image/png"
        ? "png"
        : blob.type === "image/webp"
          ? "webp"
          : "jpg"),
  );
  return mapProfile(
    await request<PerfilApi>("/perfil/foto", { method: "PUT", body: form }),
  );
}
