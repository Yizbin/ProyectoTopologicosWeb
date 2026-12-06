# Desplegar Casa Norte en Railway

El repositorio contiene tres aplicaciones web independientes y una aplicación móvil.
Para la web se necesitan cuatro servicios en un mismo proyecto de Railway:
MySQL, backend, portal y administración. MOVIL no se despliega como servidor.

## 1. Preparar el repositorio

Sube a GitHub los cambios de despliegue. Cada aplicación tiene un Dockerfile;
Railway lo utiliza para construir su imagen. No subas archivos .env ni credenciales.
Los Dockerfile excluyen dependencias locales y secretos del contexto de construcción.

## 2. Crear la base de datos

En Railway crea un proyecto y agrega una base de datos MySQL. Conserva su volumen
persistente. Estos pasos crean una base nueva: no copian tus datos locales.
Para conservar datos existentes necesitas una exportación e importación separadas.

## 3. Crear el backend

Agrega un servicio desde tu repositorio GitHub y configura:

| Ajuste | Valor |
| --- | --- |
| Nombre del servicio | backend |
| Root Directory | /BACKEND |
| Pre-deploy Command | npx prisma migrate deploy |
| Healthcheck Path | / |

Deja vacíos Build Command y Start Command: los define el Dockerfile.
El build genera Prisma y compila NestJS. Las migraciones se ejecutan antes de
publicar la versión, nunca con migrate dev ni db push.

Variables del backend:

| Variable | Valor |
| --- | --- |
| DATABASE_URL | ${{MySQL.MYSQL_URL}} |
| JWT_SECRET | Un secreto aleatorio largo generado para producción |
| OBSERVE_APP_KEY | Tu clave válida de NestJS Observe |
| OBSERVE_APP_SECRET | Tu secreto válido de NestJS Observe |
| OBSERVE_SERVICE_ID | sistema-reservas |
| ALLOWED_ORIGINS | Los dos orígenes HTTPS de las interfaces, separados por coma |

La referencia MySQL debe coincidir con el nombre real de tu servicio de base de datos.
Usa su URL interna, no el proxy público. Railway proporciona PORT automáticamente.
La configuración actual del proyecto exige las dos credenciales de Observe al arrancar.
No copies los valores de ejemplo como credenciales reales.

Si usarás fotos, agrega también CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y
CLOUDINARY_API_SECRET exclusivamente al backend.

Despliega y genera un dominio público HTTPS para el backend desde Networking.
Comprueba que su raíz responde y que /api/docs abre Swagger.
El healthcheck raíz comprueba el arranque; no consulta MySQL en cada solicitud.

## 4. Crear las interfaces

Agrega dos servicios del mismo repositorio:

| Servicio | Root Directory | Healthcheck Path |
| --- | --- | --- |
| portal | /FRONTEND | /health |
| admin | /FRONTEND-ADMIN | /health |

En ambos configura API_BASE_URL con el origen público HTTPS del backend,
por ejemplo https://backend-ejemplo.up.railway.app, sin barra final ni /api/docs.
No uses un dominio privado aquí: esta configuración de Nginx utiliza DNS público.
Deja vacíos Build Command y Start Command. Genera un dominio público para cada
interfaz y despliega. Usa el puerto que escucha el contenedor (PORT; 8080 por defecto).

Las interfaces sirven archivos compilados con Nginx, admiten recargar rutas internas
y redirigen /api/... al backend quitando ese prefijo. La URL de API no queda fijada
a localhost. API_BASE_URL es una variable de ejecución; VITE_API_BASE_URL se fija
en /api durante la construcción de la imagen del portal.

Actualiza ALLOWED_ORIGINS del backend con los dominios definitivos de las interfaces.
Si conectas MOVIL, conserva además sus orígenes de Capacitor y configura su
VITE_API_BASE_URL con el origen público del backend.

## 5. Datos y comprobación

Una base nueva queda sin los datos de demostración. El seed existente crea usuarios
con contraseñas públicas y restablece contraseñas al repetirse: no lo automatices en
producción. Para una demostración aislada puedes ejecutarlo conscientemente desde
una shell del servicio backend con npm run seed; cambia las contraseñas antes de
permitir acceso. Para producción, prepara un administrador propio y datos reales.

Comprueba inicio de sesión, consulta de espacios y una reserva desde el portal,
después inicio de sesión y consultas desde administración. Recarga una ruta interna
para verificar el fallback de la SPA. Revisa los logs de migración y del backend.

Antes de usar datos reales, configura copias de seguridad de MySQL y revisa el
consumo y los límites de gasto en Railway. El coste depende del plan y los recursos.

## Referencias

- https://docs.railway.com/deployments/monorepo
- https://docs.railway.com/deployments/healthchecks
- https://docs.railway.com/guides/dockerfiles
