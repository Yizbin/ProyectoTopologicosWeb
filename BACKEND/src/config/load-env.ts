import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'dotenv';

const BACKEND_ENV_PATH = resolve(dirname(fileURLToPath(import.meta.url)), '../../.env');

/**
 * Carga variables desde `.env` eliminando cualquier UTF-8 BOM inicial.
 * Respeta variables ya definidas en `process.env` y no falla si `.env` no existe.
 */
export function cargarVariablesEntorno(rutaEnv?: string): void {
  const candidatas = rutaEnv
    ? [rutaEnv]
    : Array.from(new Set([resolve(process.cwd(), '.env'), BACKEND_ENV_PATH]));

  for (const ruta of candidatas) {
    if (!existsSync(ruta)) continue;

    const contenido = readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '');
    const parsed = parse(contenido);

    for (const [clave, valor] of Object.entries(parsed)) {
      if (process.env[clave] === undefined) {
        process.env[clave] = valor;
      }
    }
    return;
  }
}

cargarVariablesEntorno();
