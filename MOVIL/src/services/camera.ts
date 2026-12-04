import { Capacitor } from "@capacitor/core";
import { Camera } from "@capacitor/camera";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;

export async function readProfilePhotoBlob(blob: Blob): Promise<string> {
  if (
    !ALLOWED_IMAGE_TYPES.has(blob.type) ||
    blob.size > MAX_PROFILE_PHOTO_BYTES
  ) {
    throw new Error("Usa una imagen JPEG, PNG o WebP de hasta 5 MB.");
  }
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo preparar la foto."));
    reader.readAsDataURL(blob);
  });
}

export async function takeProfilePhoto(): Promise<string | null> {
  try {
    if (Capacitor.isNativePlatform()) {
      const current = await Camera.checkPermissions();
      const permission =
        current.camera === "prompt" ||
        current.camera === "prompt-with-rationale"
          ? await Camera.requestPermissions({ permissions: ["camera"] })
          : current;
      if (permission.camera !== "granted")
        throw new Error(
          "Permiso de cámara denegado. Revisa los ajustes o continúa editando sin cambiar tu foto.",
        );
    }
    const photo = await Camera.takePhoto({
      quality: 80,
      targetWidth: 1024,
      targetHeight: 1024,
      webUseInput: true,
    });
    if (!photo.webPath)
      throw new Error(
        "No se pudo leer la foto. Conserva la actual o inténtalo de nuevo.",
      );
    const blob = await (await fetch(photo.webPath)).blob();
    return await readProfilePhotoBlob(blob);
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code ?? "")
        : "";
    const message = error instanceof Error ? error.message : String(error);
    if (
      /cancel|user closed/i.test(message) ||
      code === "OS-PLUG-CAMR-0006"
    ) {
      return null;
    }
    if (error instanceof Error && /Permiso|No se pudo|Usa una/.test(message))
      throw error;
    throw new Error(
      "Cámara no disponible o sin permiso. Puedes conservar tu foto y seguir editando tus datos.",
    );
  }
}
