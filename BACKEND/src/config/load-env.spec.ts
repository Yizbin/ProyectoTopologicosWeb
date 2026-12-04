import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cargarVariablesEntorno } from './load-env.js';
import { construirDatabaseUrl } from '../prisma/prisma.service.js';

describe('cargarVariablesEntorno y construirDatabaseUrl', () => {
  const tempDirs: string[] = [];
  const originalDbUrl = process.env.DATABASE_URL;
  const originalTestVar = process.env.TEST_LOAD_ENV_ONLY;

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) rmSync(dir, { recursive: true, force: true });
    }
    if (originalDbUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalDbUrl;

    if (originalTestVar === undefined) delete process.env.TEST_LOAD_ENV_ONLY;
    else process.env.TEST_LOAD_ENV_ONLY = originalTestVar;
  });

  it('carga un archivo .env con UTF-8 BOM sin corromper la primera clave', () => {
    delete process.env.DATABASE_URL;
    delete process.env.TEST_LOAD_ENV_ONLY;

    const dir = mkdtempSync(join(tmpdir(), 'casa-norte-env-'));
    tempDirs.push(dir);
    const envFile = join(dir, '.env');
    writeFileSync(
      envFile,
      '\uFEFFDATABASE_URL="mysql://user:pass@localhost:3306/db_test"\nTEST_LOAD_ENV_ONLY=ok\n',
      'utf8',
    );

    cargarVariablesEntorno(envFile);

    expect(process.env.DATABASE_URL).toBe('mysql://user:pass@localhost:3306/db_test');
    expect(process.env['\uFEFFDATABASE_URL']).toBeUndefined();
    expect(process.env.TEST_LOAD_ENV_ONLY).toBe('ok');
  });

  it('no sobrescribe variables ya presentes ni falla cuando .env no existe', () => {
    process.env.DATABASE_URL = 'mysql://ya_definida:pass@localhost:3306/actual';
    const dir = mkdtempSync(join(tmpdir(), 'casa-norte-env-'));
    tempDirs.push(dir);
    const envFile = join(dir, '.env');
    writeFileSync(envFile, 'DATABASE_URL="mysql://otra:pass@localhost:3306/otra"\n', 'utf8');

    cargarVariablesEntorno(envFile);
    expect(process.env.DATABASE_URL).toBe('mysql://ya_definida:pass@localhost:3306/actual');

    expect(() => cargarVariablesEntorno(join(dir, 'inexistente.env'))).not.toThrow();
  });

  it('valida DATABASE_URL con errores claros en español y configura allowPublicKeyRetrieval local', () => {
    expect(() => construirDatabaseUrl(undefined)).toThrow(/Falta la variable de entorno DATABASE_URL/);
    expect(() => construirDatabaseUrl('   ')).toThrow(/Falta la variable de entorno DATABASE_URL/);
    expect(() => construirDatabaseUrl('no-es-url')).toThrow(/formato de URL válido/);

    const localUrl = construirDatabaseUrl('mysql://user:pass@localhost:3306/sistema_reservas');
    expect(localUrl.searchParams.get('allowPublicKeyRetrieval')).toBe('true');

    const remoteUrl = construirDatabaseUrl('mysql://user:pass@db.ejemplo.com:3306/sistema_reservas');
    expect(remoteUrl.searchParams.has('allowPublicKeyRetrieval')).toBe(false);
  });
});
