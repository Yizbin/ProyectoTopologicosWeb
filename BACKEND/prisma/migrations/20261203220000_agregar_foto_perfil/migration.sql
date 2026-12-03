-- Columnas opcionales: conserva usuarios, credenciales y relaciones existentes.
ALTER TABLE usuarios
  ADD COLUMN fotoPerfilUrl TEXT NULL,
  ADD COLUMN fotoPerfilPublicId VARCHAR(191) NULL;
