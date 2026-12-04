import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const storage = new Map<string, string>();
let browser: EventTarget & {
  localStorage: {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
    removeItem: (key: string) => void;
  };
};

beforeEach(() => {
  vi.resetModules();
  storage.clear();
  browser = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    },
  });
  vi.stubGlobal("window", browser);
  vi.stubEnv("VITE_API_BASE_URL", "http://api.test");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Sesión persistente en dispositivo y manejo de errores API", () => {
  it("recupera el token tras recargar los módulos y permite cargar el perfil", async () => {
    const session = await import("./session");
    session.setSessionToken("sesion-de-prueba");
    vi.resetModules();
    const reloaded = await import("./session");
    expect(reloaded.getSessionToken()).toBe("sesion-de-prueba");
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        Response.json({ success: true, data: { id: "cliente" } }),
      );
    vi.stubGlobal("fetch", fetchMock);
    const { request } = await import("./api");
    expect(await request("/perfil")).toEqual({ id: "cliente" });
    const headers = fetchMock.mock.calls[0][1].headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer sesion-de-prueba");
  });
  it("un fallo de almacenamiento de fotos no borra la sesión", async () => {
    const { request, setSessionToken } = await import("./api");
    setSessionToken("sesion");
    const expired = vi.fn();
    browser.addEventListener("session-expired", expired);
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { message: "No se pudo guardar la foto." },
            { status: 503 },
          ),
        ),
    );
    await expect(
      request("/perfil/foto", { method: "PUT", body: new FormData() }),
    ).rejects.toThrow("No se pudo guardar la foto.");
    expect((await import("./session")).getSessionToken()).toBe("sesion");
    expect(expired).not.toHaveBeenCalled();
  });
  it("un 401 elimina la sesión y conserva la explicación del backend", async () => {
    const { request, setSessionToken } = await import("./api");
    setSessionToken("sesion");
    const expired = vi.fn();
    browser.addEventListener("session-expired", expired);
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { message: "No autorizado: jwt expired." },
            { status: 401 },
          ),
        ),
    );
    await expect(request("/perfil")).rejects.toThrow("jwt expired");
    expect((await import("./session")).getSessionToken()).toBeNull();
    expect(storage.size).toBe(0);
    expect((expired.mock.calls[0][0] as CustomEvent).detail).toBe(
      "No autorizado: jwt expired.",
    );
  });
  it("un 401 de una petición anterior no cierra una sesión nueva", async () => {
    const { request, setSessionToken } = await import("./api");
    setSessionToken("anterior");
    let complete!: (response: Response) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(
        () =>
          new Promise<Response>((resolve) => {
            complete = resolve;
          }),
      ),
    );
    const pending = request("/perfil");
    setSessionToken("nueva");
    complete(Response.json({}, { status: 401 }));
    await expect(pending).rejects.toThrow();
    expect((await import("./session")).getSessionToken()).toBe("nueva");
  });
  it("un error de red conserva la sesión y permite reintentar", async () => {
    const { request, setSessionToken } = await import("./api");
    setSessionToken("sesion");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Network error")),
    );
    await expect(request("/perfil")).rejects.toThrow("No se pudo conectar");
    expect((await import("./session")).getSessionToken()).toBe("sesion");
  });
  it("cerrar sesión la elimina también del almacenamiento persistente", async () => {
    const { setSessionToken } = await import("./session");
    setSessionToken("sesion");
    setSessionToken(null);
    vi.resetModules();
    expect((await import("./session")).getSessionToken()).toBeNull();
    expect(storage.size).toBe(0);
  });
  it("normaliza arreglos de validación HTTP 400 a un mensaje legible", async () => {
    const { ApiError, request, setSessionToken } = await import("./api");
    setSessionToken("sesion");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          {
            message: [
              "El correo no es válido",
              "El teléfono debe tener entre 10 y 15 dígitos",
            ],
            statusCode: 400,
          },
          { status: 400 },
        ),
      ),
    );
    await expect(
      request("/perfil", { method: "PATCH", body: JSON.stringify({}) }),
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof ApiError &&
        err.status === 400 &&
        err.message ===
          "El correo no es válido. El teléfono debe tener entre 10 y 15 dígitos",
    );
  });
});
