import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { isNativePlatformMock, checkPermissionsMock, requestPermissionsMock, takePhotoMock } =
  vi.hoisted(() => ({
    isNativePlatformMock: vi.fn(),
    checkPermissionsMock: vi.fn(),
    requestPermissionsMock: vi.fn(),
    takePhotoMock: vi.fn(),
  }));

vi.mock("@capacitor/core", () => ({
  Capacitor: {
    isNativePlatform: isNativePlatformMock,
  },
}));

vi.mock("@capacitor/camera", () => ({
  Camera: {
    checkPermissions: checkPermissionsMock,
    requestPermissions: requestPermissionsMock,
    takePhoto: takePhotoMock,
  },
}));

import { readProfilePhotoBlob, takeProfilePhoto } from "./camera";

class FakeFileReader {
  result: string | ArrayBuffer | null = null;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;

  readAsDataURL(blob: Blob) {
    this.result = `data:${blob.type};base64,ZmFrZQ==`;
    this.onload?.();
  }
}

describe("Servicio nativo de cámara y lectura de foto de perfil", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("FileReader", FakeFileReader);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("solicita permiso en plataforma nativa, captura la foto y devuelve DataURL", async () => {
    isNativePlatformMock.mockReturnValue(true);
    checkPermissionsMock.mockResolvedValue({ camera: "prompt", photos: "prompt" });
    requestPermissionsMock.mockResolvedValue({
      camera: "granted",
      photos: "granted",
    });
    takePhotoMock.mockResolvedValue({
      type: 0,
      saved: false,
      webPath: "http://localhost/_capacitor_file_/foto.jpg",
    });
    const validBlob = new Blob(["jpg-data"], { type: "image/jpeg" });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        blob: async () => validBlob,
      }),
    );

    const dataUrl = await takeProfilePhoto();

    expect(checkPermissionsMock).toHaveBeenCalledTimes(1);
    expect(requestPermissionsMock).toHaveBeenCalledWith({
      permissions: ["camera"],
    });
    expect(takePhotoMock).toHaveBeenCalledWith({
      quality: 80,
      targetWidth: 1024,
      targetHeight: 1024,
      webUseInput: true,
    });
    expect(dataUrl).toBe("data:image/jpeg;base64,ZmFrZQ==");
  });

  it("devuelve null de forma silenciosa cuando el usuario cancela la captura", async () => {
    isNativePlatformMock.mockReturnValue(false);
    takePhotoMock.mockRejectedValue(new Error("User cancelled photos app"));

    await expect(takeProfilePhoto()).resolves.toBeNull();
  });

  it("lanza un mensaje claro cuando se deniega el permiso de cámara", async () => {
    isNativePlatformMock.mockReturnValue(true);
    checkPermissionsMock.mockResolvedValue({ camera: "denied", photos: "denied" });

    await expect(takeProfilePhoto()).rejects.toThrow(/Permiso de cámara denegado/);
    expect(requestPermissionsMock).not.toHaveBeenCalled();
    expect(takePhotoMock).not.toHaveBeenCalled();
  });

  it("lanza un mensaje de degradación elegante cuando falla el hardware o la cámara", async () => {
    isNativePlatformMock.mockReturnValue(true);
    checkPermissionsMock.mockResolvedValue({
      camera: "granted",
      photos: "granted",
    });
    takePhotoMock.mockRejectedValue(new Error("Camera hardware unavailable"));

    await expect(takeProfilePhoto()).rejects.toThrow(
      /Cámara no disponible o sin permiso/,
    );
  });

  it("rechaza formatos no soportados o imágenes mayores a 5 MB", async () => {
    const invalidType = new Blob(["gif-data"], { type: "image/gif" });
    await expect(readProfilePhotoBlob(invalidType)).rejects.toThrow(
      /JPEG, PNG o WebP de hasta 5 MB/,
    );

    const oversized = {
      type: "image/png",
      size: 5 * 1024 * 1024 + 1,
    } as Blob;
    await expect(readProfilePhotoBlob(oversized)).rejects.toThrow(
      /JPEG, PNG o WebP de hasta 5 MB/,
    );
  });
});
