import { getSessionToken, setSessionToken } from "./session";
export { setSessionToken } from "./session";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");
export class ApiError extends Error {
  constructor(
    message: string,
    public status = 0,
  ) {
    super(message);
  }
}

export function formatErrorMessage(raw: unknown, fallback: string): string {
  if (Array.isArray(raw)) {
    const joined = raw
      .map((item) => String(item).trim())
      .filter(Boolean)
      .join(". ");
    return joined || fallback;
  }
  if (typeof raw === "string" && raw.trim()) {
    return raw.trim();
  }
  return fallback;
}
export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!apiBaseUrl)
    throw new ApiError(
      "Configura VITE_API_BASE_URL para conectar con el servicio.",
    );
  const headers = new Headers(options.headers);
  const requestToken = getSessionToken();
  if (requestToken) headers.set("Authorization", "Bearer " + requestToken);
  if (options.body && !(options.body instanceof FormData))
    headers.set("Content-Type", "application/json");
  let response: Response;
  try {
    response = await fetch(apiBaseUrl + path, {
      ...options,
      headers,
      signal: AbortSignal.timeout(45000),
    });
  } catch {
    throw new ApiError(
      "No se pudo conectar con el servicio. Comprueba tu conexión e intenta de nuevo.",
    );
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    if (
      response.status === 401 &&
      requestToken &&
      requestToken === getSessionToken()
    ) {
      setSessionToken(null);
      window.dispatchEvent(
        new CustomEvent("session-expired", {
          detail: formatErrorMessage(
            payload?.message,
            "Tu sesión expiró. Inicia sesión nuevamente.",
          ),
        }),
      );
    }
    throw new ApiError(
      formatErrorMessage(
        payload?.message,
        "No se pudo completar la operación.",
      ),
      response.status,
    );
  }
  return payload?.success === true ? payload.data : payload;
}
