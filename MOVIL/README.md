# Casa Norte · Móvil

Interfaz móvil en React + TypeScript + Ionic, con configuración base de Capacitor para Android. Conserva el verde, crema, tipografía y marca CN del portal web.

## Estado de este avance

Todas las pantallas usan datos de ejemplo en memoria. No hay llamadas al backend, autenticación real, cobros, consulta real de disponibilidad ni acceso a la cámara. Recargar o salir reinicia los datos. No ingreses credenciales reales: el acceso y registro solo simulan la navegación.

## Ejecutar

Requisitos: Node.js 22.12 o superior y npm.

```powershell
cd MOVIL
npm ci
npm run dev
```

Abrir http://localhost:5174. El backend no necesita estar activo. Para ver el diseño como teléfono, usar las herramientas de dispositivo del navegador. En otra máquina de la misma red se puede abrir la IP de la computadora con el puerto 5174, si el firewall lo permite.

```powershell
npm run typecheck
npm run build
npm run preview
```

## Recorrido de revisión

1. Entrar mediante “Entrar a la demostración”, o completar los formularios de acceso/registro con datos ficticios.
2. En Inicio, abrir Escanear. La vista no activa la cámara.
3. Abrir “Probar estados de la maqueta” para simular QR válido, permiso denegado, cámara no disponible o QR inválido. El QR válido lleva directamente a la selección de personas y tiempo, con precio visible, omitiendo el catálogo y el detalle del espacio. La selección manual siempre está disponible como alternativa.
4. Elegir un espacio, consultar su detalle, elegir fecha, duración, personas y horario.
5. Revisar el resumen y crear una reserva de ejemplo. Consultarla en Mis reservas.
6. Cancelarla desde su detalle y verla en Historial. La cancelación pide confirmación.
7. Consultar Mi cuenta y salir de la demostración.

También se pueden revisar búsquedas sin resultados y Mis reservas sin próximas visitas cancelando las reservas activas de ejemplo.

## Pantallas y rutas

Las rutas usan hash para funcionar también con los archivos empaquetados de Capacitor.

| Ruta | Pantalla |
| --- | --- |
| `#/login` | Acceso y entrada a demostración |
| `#/registro` | Registro de ejemplo |
| `#/inicio` | Inicio y próxima visita |
| `#/escanear` | Escáner y estados alternativos |
| `#/espacios` | Selección manual, búsqueda y filtros |
| `#/espacios/:id` | Detalle del espacio |
| `#/espacios/:id/reservar` | Horarios y resumen previo |
| `#/reservas` | Próximas reservas e historial |
| `#/reservas/:id` | Resultado, detalle y cancelación simulada |
| `#/perfil` | Cuenta y salida |

## Organización

- `src/App.tsx`: rutas y estado compartido de la demostración.
- `src/pages/`: cada pantalla en su propio archivo (acceso, registro, inicio, escáner, catálogo, espacio, reserva, reservaciones, detalle y perfil).
- `src/components/`: presentación compartida, tarjetas, estados vacíos y estructura de navegación.
- `src/demo.ts`: espacios, reservas y tipos locales de presentación.
- `src/styles.css`: identidad visual y diseño móvil con áreas seguras.
- `capacitor.config.ts`: configuración de empaquetado; `webDir` apunta a `dist`.

## Android: siguiente etapa

Esta entrega no incluye un proyecto Android generado ni un APK probado. Para preparar el contenedor más adelante, instalar Android Studio y los requisitos de la versión de Capacitor resuelta en `package-lock.json`, y ejecutar:

```powershell
npm run android:add
npm run android:sync
npm run android:open
```

`android:add` se ejecuta una sola vez. Compilar el APK desde Android Studio. No agregar llaves, archivos de firma ni contraseñas al repositorio.

## Conexión pendiente

- Sustituir datos y acciones locales por los endpoints existentes de NestJS.
- Reutilizar los contratos y manejo de errores de la API, adaptando almacenamiento de sesión para móvil.
- Configurar una URL de API accesible desde el teléfono.
- Integrar lector QR, permisos y errores nativos con las pantallas ya preparadas.
- Dejar disponibilidad, montos y reglas de reserva como autoridad del backend. Las opciones del prototipo son ilustrativas.
- Validar en un Android real y recopilar evidencias.
