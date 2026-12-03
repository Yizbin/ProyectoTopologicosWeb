# Casa Norte · Perfil móvil

Interfaz en React + TypeScript + Ionic, con configuración base de Capacitor para Android. El alcance móvil es consultar y editar el perfil del cliente, incluyendo una foto tomada con la cámara. Conserva la identidad visual del portal de Casa Norte.

## Estado de este avance

Solo se implementan pantallas y datos ficticios en memoria. El acceso es simulado: no ingresar credenciales reales. No hay llamadas al backend, persistencia, cámara real ni permisos nativos. La captura utiliza una ilustración local identificada como foto de ejemplo. Recargar o salir reinicia los datos.

## Ejecutar y verificar

Requisitos: Node.js 22.12 o superior y npm.

```powershell
cd MOVIL
npm ci
npm run dev
```

Abrir http://localhost:5174 y pulsar **Entrar a la demostración**. No se necesita ejecutar el backend.

```powershell
npm run typecheck
npm run build
```

## Pantallas y organización

- `src/pages/LoginPage.tsx`: acceso simulado a la cuenta del cliente (`#/login`).
- `src/pages/ProfilePage.tsx`: consulta de datos, foto y salida (`#/perfil`).
- `src/pages/EditProfilePage.tsx`: edición de nombre, correo, teléfono y foto (`#/perfil/editar`).
- `src/components/PhotoCaptureModal.tsx`: captura simulada, vista previa, repetir, aceptar y cancelar; estados de permiso denegado y cámara no disponible.
- `src/components/ProfileAvatar.tsx`: foto o iniciales si no hay imagen.
- `src/components/`: estructura de la aplicación y presentación compartida.
- `src/types/profile.ts`: contrato de presentación del perfil.
- `src/demo.ts`: perfil inicial y referencia a la imagen ficticia local.
- `public/images/perfil-demo.svg`: ilustración de ejemplo para la captura simulada.
- `src/App.tsx`: rutas, acceso y estado compartido en memoria.
- `src/styles.css`: diseño móvil y áreas seguras.

## Recorrido de revisión

1. Entrar a la demostración y consultar el perfil ficticio.
2. Abrir **Editar mi perfil**, cambiar los datos y comprobar las validaciones de nombre, correo y teléfono.
3. Pulsar **Tomar foto de perfil** y **Simular captura**. Revisar la imagen, volver a tomarla o aceptarla.
4. Cancelar la captura conserva la foto anterior. Aceptarla solo cambia el borrador; **Guardar cambios** aplica datos y foto al perfil de la demostración.
5. Quitar la foto muestra las iniciales. Cancelar la edición con cambios pide confirmación para descartarlos.
6. En la captura, abrir **Probar estados de la cámara**. Probar permiso denegado y cámara no disponible; cerrar permite seguir editando sin cambiar la foto.
7. Salir o recargar reinicia el perfil de ejemplo.

## Siguiente avance

Conectar el acceso y la edición al mismo backend y base de datos del proyecto, acordar los campos editables y agregar soporte para guardar la foto. Integrar posteriormente `@capacitor/camera`, permisos, manejo de cancelación y fallos. Ese plugin aún no está instalado.

La validación de esta interfaz es ilustrativa; las reglas y permisos definitivos deben validarse en el servidor. No se generan ni gestionan credenciales desde el mock.

## Android

Esta entrega tiene configuración base de Capacitor (`webDir: dist`); no incluye proyecto Android generado ni APK probado. En la etapa de integración, con Android Studio y los requisitos de la versión de Capacitor instalada:

```powershell
npm run android:add
npm run android:sync
npm run android:open
```

`android:add` se ejecuta una sola vez. No publicar archivos de firma, llaves ni contraseñas. La comprobación en un teléfono real queda pendiente para esa etapa.
