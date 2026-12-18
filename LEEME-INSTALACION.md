# Planificador Numerológico de Prosperidad 2027 — Instalación

Esta guía es para ponerlo en línea con **GitHub + Vercel + Upstash Redis** (el mismo camino que ya usas). Son unos 15 minutos. No necesitas programar nada.

## Qué hace

- **Tú** entras al panel (`tu-sitio.vercel.app/admin.html`), escribes el nombre completo y la fecha de nacimiento de la persona y se crea un enlace personal.
- **Ella** abre el enlace y debe escribir **esos mismos datos** para entrar. Puede regresar las veces que quiera, desde cualquier dispositivo, y lo que escribe se queda guardado.
- Si alguien cambia la fecha o el nombre, **no entra**. Cada enlace solo abre con los datos que tú registraste. Nadie puede consultar el planificador de otra persona.

## Reglas de seguridad ya incluidas

- El enlace tiene un código largo imposible de adivinar.
- Para entrar se compara una huella cifrada de lo que escribe la persona contra la registrada (acentos, mayúsculas y "de/la/del" no importan).
- Después de **8 intentos con datos incorrectos**, ese enlace se bloquea 1 hora (tú lo puedes desbloquear desde el panel).
- Tu panel se bloquea 15 minutos después de 10 claves incorrectas.
- Si corriges el nombre o la fecha de alguien desde el panel, las sesiones abiertas se cierran y debe volver a entrar con los datos nuevos.
- Puedes **pausar**, **corregir datos**, **desbloquear** o **eliminar** cualquier enlace.

## Paso 1 · Sube la carpeta a GitHub

1. En GitHub crea un repositorio nuevo, privado (por ejemplo `planificador-2027`).
2. Sube **todo el contenido** de esta carpeta (`api`, `public`, `extra`, `package.json`, `vercel.json`).
   - Opción fácil: en el repositorio, **Add file → Upload files** y arrastra las carpetas.

## Paso 2 · Impórtalo en Vercel

1. En Vercel: **Add New → Project** y elige ese repositorio.
2. No cambies nada de la configuración (Framework: *Other*). Pulsa **Deploy**.
   Va a abrir, pero todavía sin base de datos: eso se conecta en el siguiente paso.

## Paso 3 · Conecta la base de datos (Upstash Redis)

1. En tu proyecto de Vercel entra a **Storage** → **Create Database** → elige **Upstash (Redis)**.
2. Ponle un nombre, elige la región más cercana (Estados Unidos este suele estar bien) y conéctala al proyecto.
3. Vercel agrega solo las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN` (o `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`). Funciona con cualquiera de las dos parejas.

> Importante: usa una base de datos **nueva** para este proyecto. Así no se mezcla con la del generador de mapas.

## Paso 4 · Tus dos claves

En **Settings → Environment Variables** agrega:

| Nombre | Qué poner |
|---|---|
| `ADMIN_KEY` | La contraseña de tu panel. Larga y solo tuya (por ejemplo 4 palabras unidas). |
| `SESSION_SECRET` | Otra frase larga y distinta, al azar. Es opcional, pero recomendada. |

Guárdalas en tu gestor de contraseñas. **No se las compartas a nadie, ni a mí.**

## Paso 5 · Vuelve a desplegar

En **Deployments**, en el último, pulsa **Redeploy**. Es necesario para que tome las claves.

## Paso 6 · Pruébalo (5 minutos)

1. Abre `https://TU-SITIO.vercel.app/admin.html` y entra con tu `ADMIN_KEY`.
2. Crea un enlace con **tus propios datos**. Copia el mensaje de WhatsApp que te prepara.
3. Ábrelo en tu celular. Escribe tus datos: debe entrar.
4. Ábrelo y escribe una fecha distinta: debe decir que los datos no coinciden.
5. Escribe algo en una hoja, ábrelo en tu computadora con tus datos y confirma que ahí aparece lo mismo.
6. Elimina el enlace de prueba.

## Cómo usarlo cada día

1. Entras a `/admin.html`.
2. Escribes **nombre completo, fecha de nacimiento** y, si quieres, **cómo le dices** (nombre o apodo) y el mes en que empieza su plan de 90 días. Al entrar, cada persona confirma o cambia cómo quiere que la llamen.
3. Pulsas **Crear enlace** y **Copiar mensaje para WhatsApp**. Ya viene redactado.
4. Si la persona escribió mal su nombre contigo, usa **Corregir datos**.

## Actualizar un sitio que ya tienes en línea

Si ya hiciste los pasos 1 al 5, no empiezas de nuevo: en GitHub, reemplaza el contenido de tu repositorio con el de esta carpeta (sube y reemplaza `api`, `public`, `extra`, `package.json`, `vercel.json`). Vercel se vuelve a publicar solo en uno o dos minutos. Los enlaces que ya enviaste, sus datos y sus respuestas siguen igual, porque viven en Upstash. Las variables `ADMIN_KEY` y `SESSION_SECRET` no se tocan.

## Tu logo y tu foto

Ya vienen incluidos en `public/assets`: tu logo (`logo.png` para fondos claros y `logo-dorado.png` para el menú morado), el monograma (`monograma.png`, `monograma-oscuro.png`), tu foto para los círculos de "Tere te guía" (`tere.jpg`) y los íconos de la app (`icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`). Si algún día quieres cambiarlos, reemplaza el archivo con el mismo nombre.

## Instalar como app y descargar en PDF

- Al abrir su enlace en el celular, el planificador explica cómo agregarlo a la pantalla de inicio (iPhone y Android). Cada enlace instala su propio ícono, que abre directo ese planificador.
- En iPhone, la app instalada guarda sus datos aparte de Safari, así que la primera vez pedirá otra vez nombre y fecha. Lo escrito no se pierde.
- Las descargas en PDF (con avances y en blanco) usan la ventana de impresión del navegador: se elige **Guardar como PDF**.

## Privacidad

Se guardan en tu Upstash: nombre, fecha de nacimiento (para armar sus números) y lo que cada persona escribe en su planificador. Nada se comparte con terceros ni aparece en buscadores (el sitio lleva "noindex"). Se recomienda avisarlo en tu aviso de privacidad.

Para respaldar: en el panel de Upstash puedes exportar los datos. Cada persona también puede descargar un respaldo propio desde su planificador.

## Si algo falla

- **"Falta configurar ADMIN_KEY" o "base de datos"** en el panel: revisa los pasos 3 y 4 y vuelve a desplegar.
- **"No encontramos este enlace"**: el enlace se copió incompleto o lo eliminaste.
- **Alguien se bloqueó**: en el panel, botón **Desbloquear**.

## Carpetas (por si las necesitas)

- `public/` — el planificador, sus íconos (`assets`) y el panel (`admin.html`).
- `api/` — la parte que valida los datos y guarda las respuestas.
- `extra/admin.html` — copia de tu panel.
- `sync.sh` — solo para quien desarrolla: regenera `public/` desde la carpeta del planificador.
