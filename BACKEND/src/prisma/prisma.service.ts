import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { cargarVariablesEntorno } from '../config/load-env.js';
import { PrismaClient } from '../generated/prisma/client.js';

export function construirDatabaseUrl(rawUrl: string | undefined): URL {
  const value = rawUrl?.trim();
  if (!value) {
    throw new Error(
      'Falta la variable de entorno DATABASE_URL. Configúrala en BACKEND/.env o en el entorno del sistema antes de iniciar el servidor.',
    );
  }

  let databaseUrl: URL;
  try {
    databaseUrl = new URL(value);
  } catch {
    throw new Error(
      'La variable de entorno DATABASE_URL no tiene un formato de URL válido (se espera mysql://usuario:password@host:puerto/base_datos).',
    );
  }

  const esConexionLocal = ['localhost', '127.0.0.1', '[::1]'].includes(databaseUrl.hostname);
  if (esConexionLocal && !databaseUrl.searchParams.has('allowPublicKeyRetrieval')) {
    databaseUrl.searchParams.set('allowPublicKeyRetrieval', 'true');
  }

  return databaseUrl;
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    if (!process.env.DATABASE_URL) {
      cargarVariablesEntorno();
    }
    const databaseUrl = construirDatabaseUrl(process.env.DATABASE_URL);
    const adapter = new PrismaMariaDb(databaseUrl.toString());
    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
