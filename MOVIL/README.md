# Casa Norte · Perfil móvil

Aplicación React + TypeScript + Ionic + Capacitor para consultar y editar el perfil del cliente y tomar su foto. Usa el backend NestJS existente y Cloudinary a través del servidor. Las pantallas están separadas de los servicios HTTP y de cámara.

## Configuración

1. Instalar dependencias en `BACKEND/` y `MOVIL/` con `npm ci`.
2. En `BACKEND/.env`, completar las variables del archivo `.env.example` y las credenciales de Cloudinary. No ponerlas en el frontend ni en Git.

```dotenv
CLOUDINARY_CLOUD_NAME="tu_cloud_name"
CLOUDINARY_API_KEY="tu_api_key"
CLOUDINARY_API_SECRET="tu_api_secret"
```

3. Aplicar la migración aditiva y generar el cliente Prisma desde `BACKEND/`:

```powershell
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```

La migración agrega `fotoPerfilUrl` y `fotoPerfilPublicId`, ambos opcionales. No elimina datos existentes. `migrate deploy` aplica todas las migraciones pendientes de esa base: revisar el entorno antes de ejecutarlo. No usar `db push` ni reiniciar la base.

4. Copiar `MOVIL/.env.example` a `MOVIL/.env` y configurar:

```dotenv
VITE_API_BASE_URL="http://localhost:3000"
```

En un teléfono, usar una URL HTTPS accesible del backend; `localhost` apunta al teléfono, no a la computadora. Reiniciar Vite o reconstruir el APK después de cambiar esta variable.

5. Agregar a `ALLOWED_ORIGINS` del backend el origen utilizado, conservando los actuales. Para desarrollo web, `http://localhost:5174`; el origen Android predeterminado es `https://localhost`. La configuración de ejemplo contiene ambos. CORS no sustituye el token de acceso.
6. Desde `MOVIL/`, ejecutar `npm run dev` y abrir http://localhost:5174. Iniciar sesión con una cuenta CLIENTE existente. La sesión se conserva en sessionStorage durante la pestaña y se revalida al recargar. Cerrar sesión la elimina. Si el servicio falla al recuperar el perfil, se ofrece reintentar sin descartar la sesión. No hay acceso de demostración ni mocks activos.

## Flujo

- Login real con `POST /auth/login`.
- Consulta actualizada desde `GET /perfil`.
- Edición con `PATCH /perfil`, solo nombre, correo y teléfono.
- Foto con `PUT /perfil/foto`, multipart con campo `foto`.
- Quitar foto con `DELETE /perfil/foto`.

Los cuatro endpoints de perfil requieren JWT y rol CLIENTE; el ID siempre se obtiene del token. No modifican los endpoints de administración ni el formato global de respuestas.

La captura usa `@capacitor/camera` 8.1 (`takePhoto`). En Android se abre la cámara nativa; en navegador se usa la entrada de captura del dispositivo y su disponibilidad depende del navegador. No se solicitan permisos hasta pulsar Tomar foto. El usuario puede cancelar, volver a tomar, previsualizar o conservar la foto anterior. La imagen solo se envía al guardar.

Los datos y la foto usan operaciones independientes. Si se guardan los datos y falla la foto, la aplicación lo informa y conserva el borrador para reintentar; no muestra éxito completo.

## Almacenamiento

Las fotos se envían en memoria al backend, se validan por contenido (JPEG, PNG o WebP; máximo 5 MB) y se suben a Cloudinary con identificador aleatorio. Cloudinary genera una imagen de perfil de 512 × 512. La base guarda su URL HTTPS y su identificador; no guarda el archivo ni su base64. No se utiliza un upload preset sin firma ni se entregan credenciales al móvil.

La entrega de imágenes en esta implementación es pública mediante URL de Cloudinary; la edición y carga sí requieren autenticación. No usar este mecanismo para documentos privados.

La imagen anterior se limpia solo después de guardar la nueva referencia. Si falla la BD, se intenta limpiar la subida nueva. La actualización condicional detecta cambios simultáneos de foto. Una limpieza fallida se registra sin exponer credenciales; puede dejar un archivo huérfano que deberá limpiarse posteriormente.

Sin configuración de Cloudinary, el login y la edición de datos siguen disponibles, pero la carga de foto devuelve un error de servicio. No se realizaron cargas reales durante las pruebas automatizadas.

## Organización

- `src/pages/`: LoginPage, ProfilePage y EditProfilePage.
- `src/components/PhotoCaptureModal.tsx`: captura, vista previa y errores de cámara.
- `src/components/ProfileAvatar.tsx`: imagen o iniciales.
- `src/services/api.ts`: conexión, respuestas, timeout y sesión expirada.
- `src/services/profile.ts`: operaciones y mapeo del contrato del backend.
- `src/services/camera.ts`: captura y preparación de la imagen.
- `src/types/profile.ts`: modelo de presentación.
- `src/App.tsx`: rutas y estado compartido.

## Android y verificación

Requisitos: Node.js 22.12+, Android Studio y herramientas requeridas por Capacitor 8. El proyecto Android y el APK no se generan en esta entrega.

```powershell
npm run android:add
npm run android:sync
npm run android:open
```

`android:add` se ejecuta una sola vez. El plugin usa la actividad de cámara; sin guardar en galería no se requieren permisos de almacenamiento. Si se decide declarar CAMERA en el manifiesto nativo, debe gestionarse su permiso en tiempo de ejecución (el servicio ya comprueba permisos). Para iOS se necesita configurar la descripción de uso de cámara en Info.plist antes de distribuir. No subir llaves de firma.

Pruebas del proyecto:

```powershell
# BACKEND/
npm run typecheck
npm run build
npm run lint
npm test

# MOVIL/
npm run build
npm test
```

Antes de entregar: configurar credenciales y BD, instalar en Android real, comprobar acceso, edición, carga, reemplazo, eliminación, permisos denegados, cancelación y persistencia tras cerrar sesión. Las pruebas unitarias/HTTP usan dobles de Cloudinary y BD; no sustituyen esa comprobación real.
