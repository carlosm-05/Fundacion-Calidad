# Fundación Calidad — documentación y guía de traspaso

Guía funcional y técnica para operar, configurar y mantener el sitio web de Fundación Calidad.

> **Seguridad:** este README está versionado en Git. No guardar aquí contraseñas, claves API, tokens, secretos de pago ni el contenido de `.env`, aunque se tenga previsto no publicar el repositorio. Compartir credenciales por un gestor de contraseñas o un canal privado seguro. Los valores reales se configuran localmente o en el panel de variables de entorno del proveedor.

## 1. Sitio y accesos

- **Sitio publicado en Lovable:** <https://green-foundation-hub.lovable.app>
- **Dominio canónico configurado en SEO:** <https://www.fundacioncalidad.org>
- **Proyecto de Lovable:** <https://lovable.dev/projects/738487e1-038a-46f3-8f4a-7d9913f94910>
- **Acceso de administración:** abre `/login` en el dominio publicado, por ejemplo `https://www.fundacioncalidad.org/login`.
- **Panel privado:** `/admin`; requiere iniciar sesión como administrador.

Confirma con el responsable cuál es el dominio de producción vigente y cuál cuenta de hosting está activa antes de hacer cambios o compartir enlaces.

### Credenciales de administración

No hay credenciales predeterminadas documentadas en el código. El panel autentica mediante Supabase Auth con correo y contraseña. El correo debe coincidir con `ADMIN_EMAIL` configurado en el servidor y con la cuenta administrativa habilitada en Supabase.

Solicita al responsable el correo y acceso mediante un canal seguro. Si no se conoce la contraseña, el administrador del proyecto Supabase debe invitar o restablecer la cuenta desde Supabase Auth; no se debe inventar una clave ni reutilizar una contraseña de otra cuenta. `SUPABASE_SERVICE_ROLE_KEY`, contraseñas y secretos de pasarelas son credenciales privilegiadas: nunca compartirlas en este archivo, en GitHub ni en mensajes sin cifrar.

## 2. Qué hace el sitio

Sitio institucional adaptable a escritorio y móvil. Está construido con React, TypeScript, TanStack Start/Router, Tailwind CSS y Supabase. La navegación móvil usa menú desplegable; hay galerías/carruseles, enlaces a contacto, animaciones de aparición y metadatos SEO.

La página de inicio presenta la fundación, misión y valores, proyectos, cifras de impacto, llamada a la acción, ubicación y contacto. También hay catálogo público, registro de clientes, compras de servicios y donaciones.

### Páginas y rutas

| Ruta | Función |
| --- | --- |
| `/` | Inicio, información institucional, proyectos, impacto, ubicación y formulario de contacto. |
| `/proyectos/:slug` | Detalle de un proyecto: descripción, objetivos, actividades, impacto y, según el proyecto, galería o video. |
| `/productos-servicios` | Catálogo público de productos metalmecánicos y servicios; muestra disponibilidad, precio informativo, galerías y fichas técnicas. |
| `/donacion` | Donaciones por DaviPlata o PayPal. |
| `/login` | Inicio de sesión del administrador. |
| `/admin` | Panel privado: catálogo, compras y donaciones. |
| `/cuenta/registro` | Registro de una cuenta de cliente. |
| `/cuenta/login` | Inicio de sesión de clientes. |
| `/cuenta/recuperar` | Solicitud de recuperación de contraseña. |
| `/cuenta/confirmar` | Confirmación de correo o validación del enlace de recuperación enviado por Supabase. |
| `/cuenta/restablecer` | Cambio de contraseña tras validar el enlace. |
| `/cuenta/compras` | Historial de compras de la cuenta autenticada. |
| `/pago/resultado` | Estado de una compra o donación después del checkout. |
| `/metalmecanicos` | Redirige a `/productos-servicios` por compatibilidad. |
| `/api/wompi-event` | Webhook POST de Wompi para compras de servicios y registros históricos. |
| `/api/paypal-event` | Webhook POST para eventos de PayPal. |
| `/api/catalog-images` | Endpoint privado que recibe imágenes del catálogo. |
| `/api/catalog-technical-sheets` | Endpoint privado que prepara la carga de fichas técnicas PDF. |

Los slugs de proyecto definidos actualmente en `src/content/site.ts` son `pista-eliana-caicedo`, `senderismo`, `avistamiento-fauna`, `compostaje` y `permacultura`.

**No hay un módulo de noticias ni un CMS para editar el contenido institucional, proyectos, cifras o datos de contacto.** Esos contenidos se mantienen en el código. El panel de administración solo gestiona productos, servicios, compras y donaciones.

## 3. Operación del panel de administración

1. Inicia sesión en `/login` con la cuenta administrativa de Supabase.
2. En **Productos** o **Servicios**, crea, edita, publica/oculta o elimina registros. Eliminar no se puede deshacer.
3. Las galerías admiten hasta 8 imágenes JPG, PNG o WebP de hasta 5 MB cada una. Los productos también admiten una ficha técnica PDF de hasta 20 MB.
4. El campo de precio informativo es texto. Para habilitar la compra de un servicio, configura además su precio de compra en COP; el checkout de servicios usa ese monto, no el precio informativo.
5. En **Compras** consulta operaciones iniciadas por clientes. En **Donaciones** consulta los registros; las donaciones de transferencia manual requieren verificar el ingreso en la cuenta externa antes de aprobarlas o rechazarlas.
6. Usa **Cerrar sesión** al terminar, especialmente en equipos compartidos.

Las imágenes y las fichas técnicas se guardan en buckets públicos de Supabase Storage. Solo el servidor usa la clave de servicio para escribir/eliminar; no exponer esa clave en el navegador.

## 4. Donaciones, pagos y correo

- **DaviPlata:** la persona registra sus datos y recibe instrucciones para transferir. El aviso o registro no prueba que el dinero haya llegado; verificar el movimiento manualmente y luego revisarlo en el panel.
- **PayPal:** checkout en USD y confirmación de eventos mediante webhook.
- **Compra de servicios:** requiere cuenta de cliente, precio de compra configurado y Wompi activo. Las compras aparecen en el historial del cliente y en el panel.
- **Formulario de contacto:** envía un correo mediante Brevo a la dirección institucional definida en `src/lib/server/contact-server.ts`. La misma integración envía avisos de intención de donación manual.

URLs de notificación para registrar en las plataformas de pago:

- Wompi (compras de servicios y registros históricos): `https://<dominio-de-produccion>/api/wompi-event`
- PayPal: `https://<dominio-de-produccion>/api/paypal-event`

En local, confirma que los proveedores permiten enviar webhooks a tu entorno; un `localhost` normalmente no es accesible desde ellos. Configura los entornos de prueba antes de activar pagos reales y realiza una prueba controlada de cada flujo.

## 5. Datos que se editan en el código

La mayor parte del contenido institucional está en `src/content/site.ts`:

- Nombre, lema, enlaces de navegación, proyectos, textos, galerías, video y cifras (`org`, `navLinks`, `projects`, `stats`).
- Correo, teléfono, dirección, WhatsApp y redes sociales (`contact`).
- Ubicación, coordenadas y enlaces de Google Maps (`location`).
- Métodos, monedas, montos sugeridos y cuenta receptora de donaciones (`donation`).
- Productos/servicios estáticos de respaldo (`metalProducts`, `services`); la página del catálogo obtiene sus registros de Supabase.

Las secciones y elementos visuales se implementan en `src/components/` y las páginas en `src/routes/`. Imágenes locales están en `src/assets/`; el favicon y recursos públicos están en `public/`.

Las cifras de impacto aparecen escritas en el código y se muestran públicamente. Confirma su vigencia y exactitud con la Fundación antes de presentarlas como cifras verificadas. Revisa también que los datos de contacto, redes, dirección de Maps y contenido de proyectos sigan vigentes.

## 6. Requisitos y ejecución local

Requisitos: Node.js compatible con el proyecto y npm. El repositorio incluye `package-lock.json`; usa npm para instalar dependencias.

```powershell
npm install
npm run dev
```

El servidor local usa el puerto configurado por la integración de Vite/Lovable (habitualmente `8080`). Revisa la URL exacta que imprime el comando.

Comandos disponibles:

```powershell
npm run dev       # servidor de desarrollo
npm run build     # compilación de producción
npm run preview   # vista previa del build de Nitro
npm run lint      # ESLint
```

El despliegue está configurado para Vercel (`nitro.preset: "vercel"` en `vite.config.ts`). El proyecto también está conectado a Lovable; sus cambios se sincronizan con el repositorio según la integración configurada. No asumir que una cuenta, dominio o proyecto de hosting pertenece al nuevo responsable: confirmar y transferir accesos en el proveedor correspondiente.

## 7. Configuración de entorno

En desarrollo, crea `.env` en la raíz y completa los valores directamente desde los responsables de cada servicio. `.env` está excluido por `.gitignore`; no lo compartas ni lo subas. En producción, configura los valores en **Vercel → Settings → Environment Variables** y vuelve a desplegar.

Todas estas variables son de servidor; **no** añadirles prefijo `VITE_`:

| Variable | Uso |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto Supabase. |
| `SUPABASE_ANON_KEY` | Clave pública de Supabase utilizada por operaciones de cliente/lectura. |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave privilegiada de servidor para catálogo, almacenamiento, compras y donaciones. Mantener secreta. |
| `ADMIN_EMAIL` | Único correo permitido para el inicio de sesión administrador del servidor. |
| `APP_URL` | URL pública base de la aplicación, sin rutas; necesaria para redirecciones de correo y pago. Usa HTTPS en producción. |
| `NODE_ENV` | El servidor usa `production` para cookies seguras y validación de URL de producción. |
| `WOMPI_PUBLIC_KEY` | Clave pública del comercio para el checkout Wompi de compras de servicios. |
| `WOMPI_INTEGRITY_SECRET` | Secreto de firma de integridad Wompi para compras de servicios. |
| `WOMPI_EVENTS_SECRET` | Secreto para validar eventos/notificaciones Wompi de compras y donaciones históricas. |
| `WOMPI_ENVIRONMENT` | `test` o `production`, consistente con las credenciales de Wompi. |
| `PAYPAL_CLIENT_ID` | Identificador de la aplicación PayPal. |
| `PAYPAL_CLIENT_SECRET` | Secreto de la aplicación PayPal. |
| `PAYPAL_WEBHOOK_ID` | ID del webhook configurado en PayPal. |
| `PAYPAL_ENVIRONMENT` | `sandbox` o `live`, consistente con las credenciales de PayPal. |
| `BREVO_API_KEY` | Clave de API de Brevo para mensajes de contacto y avisos. |

Sin las variables respectivas, el acceso, catálogo privado, pagos o correo pueden informar que no están configurados. `ADMIN_PASSWORD` y `DB_PASSWORD` no son variables leídas por la aplicación; no son sustituto de la cuenta Auth ni de `SUPABASE_SERVICE_ROLE_KEY`.

## 8. Supabase: base de datos, Auth y almacenamiento

### Migraciones SQL

Las migraciones están en `supabase/migrations/`. Para una base de datos nueva, aplicar en este orden, revisando cada script en el SQL Editor o con el mecanismo autorizado del proyecto:

1. `catalogos_productos_servicios.sql`
2. `catalog_images.sql`
3. `product_technical_sheets.sql`
4. `expand_product_technical_sheet_size.sql`
5. `clientes_compras.sql`
6. `admin_email_transition.sql` — solo si se está realizando la transición de la cuenta administrativa prevista por ese script.
7. `donaciones_wompi.sql`
8. `donaciones_multimetodo.sql`
9. `donaciones_paypal_usd.sql`

No vuelvas a ejecutar una migración sobre una base existente sin comprobar su historial y el efecto del script. `admin_email_transition.sql` tiene una precondición: requiere que el usuario Auth administrativo indicado dentro del SQL ya exista; confirma que esa cuenta corresponde al proyecto antes de ejecutarla. No editar o ejecutar migraciones de producción sin respaldo y autorización.

Las migraciones crean los catálogos, perfiles/clientes, compras, donaciones, políticas de acceso y buckets de Storage. Los registros iniciales incluyen servicios de ejemplo marcados como provisionales; revisarlos y reemplazarlos/ocultarlos antes de anunciar el catálogo.

### Auth y permisos

- Habilita Supabase Auth por correo y contraseña.
- Configura las URLs de sitio y redirección de producción para la confirmación y recuperación de cuenta (`/cuenta/confirmar`) y permite el origen local durante desarrollo.
- Crea o invita a la cuenta administrativa de Supabase Auth usando el correo configurado en `ADMIN_EMAIL`.
- Las cuentas de clientes se registran desde `/cuenta/registro`; requieren nombre, apellidos, correo y contraseña de al menos 8 caracteres. Según la configuración de Supabase, el cliente tendrá que confirmar su correo antes de iniciar sesión.
- Las sesiones se guardan en cookies `httpOnly`. La cuenta cliente no puede usar el panel administrativo.
- Revisa RLS y políticas después de migrar; no concedas permisos de escritura pública a `anon`.

## 9. Arquitectura y estructura de carpetas

```text
src/
├── assets/                 # Imágenes y videos importados por la interfaz
├── components/             # Frontend: secciones, navegación, formularios y componentes
│   └── ui/                 # Primitivas visuales reutilizables
├── content/                # Contenido institucional y datos editables
├── hooks/                  # Hooks de React compartidos por el frontend
├── lib/
│   ├── server/             # Backend: Auth, catálogo, pagos, correo y funciones de servidor
│   ├── error-capture.ts    # Captura/utilidades de errores
│   ├── error-page.ts       # Presentación y manejo de errores
│   ├── lovable-error-reporting.ts
│   └── utils.ts            # Utilidades compartidas (por ejemplo, clases CSS)
├── routes/                 # Rutas TanStack; páginas y endpoints de servidor
│   ├── api/                # Backend HTTP: webhooks y carga de archivos
│   ├── cuenta/             # Frontend de cuenta y compras del cliente
│   ├── pago/               # Resultado de pagos
│   ├── proyectos/          # Detalle dinámico de proyectos
│   ├── admin.tsx           # Interfaz del panel privado
│   ├── index.tsx           # Página de inicio
│   └── ...                 # Login, catálogo, donaciones y otras páginas
├── routeTree.gen.ts        # Generado por TanStack; no editar manualmente
├── router.tsx              # Configuración del router
├── server.ts               # Entrada del servidor TanStack Start
└── start.ts                # Configuración de inicio de la aplicación
supabase/
└── migrations/             # Esquema, políticas RLS, buckets y cambios de base de datos
public/                     # Archivos servidos directamente (favicon, robots, sitemap)
```

### Cómo distinguir frontend y backend

- **Frontend:** `src/components/`, `src/hooks/`, `src/content/` y las páginas de `src/routes/`. `src/routes/admin.tsx` es la interfaz del administrador, no la lógica de acceso a datos.
- **Backend:** `src/lib/server/` contiene funciones `createServerFn`, lógica de autenticación, acceso a Supabase, compras/donaciones y correo. `src/routes/api/` contiene endpoints HTTP que llaman esa lógica.
- **Compartido/infraestructura:** `src/lib/` fuera de `server/`, `src/router.tsx`, `src/start.ts` y `src/server.ts`.
- **Base de datos:** migraciones SQL de `supabase/migrations/`.

TanStack Start usa rutas basadas en archivos: no mover páginas fuera de `src/routes/` ni renombrar rutas sin revisar las URLs generadas. `src/routeTree.gen.ts` se regenera automáticamente; no editarlo a mano. Cuando se cree una nueva función privada, ubicarla en `src/lib/server/` y mantener las credenciales fuera del código del navegador.

### Archivos importantes

| Ubicación | Responsabilidad |
| --- | --- |
| `src/routes/` | Rutas y páginas del sitio, área de cliente, panel y webhooks. |
| `src/content/site.ts` | Contenido institucional editable, proyectos, contactos, ubicación y donaciones. |
| `src/components/` | Componentes de interfaz compartidos y secciones de inicio. |
| `src/lib/server/auth-server.ts` | Sesión del administrador y autenticación Supabase. |
| `src/lib/server/customer-auth-server.ts` | Registro, autenticación, sesión y recuperación de clientes. |
| `src/lib/server/catalog-server.ts` | Lectura y administración del catálogo Supabase. |
| `src/lib/server/purchase-server.ts` | Compras, pagos, donaciones y verificación de eventos. |
| `src/lib/server/contact-server.ts` | Envío de mensajes mediante Brevo. |
| `supabase/migrations/` | Esquema, políticas y Storage. |
| `public/`, `src/assets/` | Recursos estáticos e imágenes locales. |
| `vite.config.ts`, `vercel.json` | Build de Vercel y redirecciones/rutas del hosting. |

## 10. Solución de problemas

- **No puedo entrar a `/admin`:** confirma que la aplicación apunta al Supabase correcto, que existen `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `ADMIN_EMAIL`, y que la cuenta Auth coincide con ese correo. Restablece la contraseña en Supabase; no la busques ni la pongas en README.
- **Panel o catálogo no carga / no permite guardar:** comprueba `SUPABASE_SERVICE_ROLE_KEY`, las migraciones, las políticas, el estado del proyecto Supabase y los logs del servidor.
- **No aparecen fichas o imágenes:** revisa las migraciones de Storage, los buckets y límites MIME/tamaño, y que el despliegue use las variables del Supabase correcto.
- **No funciona el registro o recuperación:** confirma `APP_URL`, el dominio en la lista de redirecciones de Supabase y el servicio de correo de Auth.
- **No inicia una compra Wompi o una donación PayPal queda pendiente:** confirma modo y credenciales, precio/monto, `APP_URL`, webhook, secretos y logs de servidor. La página de retorno por sí sola no confirma pagos.
- **No llega el formulario de contacto:** confirma `BREVO_API_KEY`, que el remitente institucional esté habilitado en Brevo y revisa los logs del servidor.
- **Cambios de textos o estadísticas no aparecen:** verifica `src/content/site.ts`, vuelve a compilar y desplegar; no se editan desde el panel.

## 11. Traspaso de accesos recomendado

El responsable actual debe transferir por un gestor seguro: cuenta/correo administrador, acceso al proyecto Supabase, Vercel, Lovable, dominio/DNS, Brevo, Wompi (compras de servicios) y PayPal. Comparte las claves de servicio solo con quien realmente las necesite y revócalas/rotálas al cambiar de responsable. Después del traspaso, prueba inicio de sesión, registro, correo, carga de catálogo y pagos en modo de prueba.