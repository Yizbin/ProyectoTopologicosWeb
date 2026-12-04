const SESSION_KEY = "casa-norte.mobile-session";

function readStoredToken(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

let token = readStoredToken();

export function getSessionToken(): string | null {
  return token;
}

export function setSessionToken(value: string | null): void {
  token = value;
  try {
    if (value) window.localStorage.setItem(SESSION_KEY, value);
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Si el navegador bloquea almacenamiento, la sesión aún funciona en memoria.
  }
}
