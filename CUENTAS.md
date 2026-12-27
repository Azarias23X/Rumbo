# Activar las cuentas de Rumbo

Mientras `config.js` esté vacío, la app funciona como siempre (sin cuentas).

`TU_APP` es la dirección donde está publicada la app, con la barra final
(por ejemplo `https://usuario.github.io/Rumbo/`). Tiene que ser `https`; abierta como archivo no funciona.

## 1. Crear el proyecto (Supabase)
1. Entrá a https://supabase.com, creá una cuenta y un proyecto nuevo.
2. **SQL Editor** → pegá todo `supabase/schema.sql` → **Run**.
3. Copiá la **Project URL** y la **Publishable key** (en *Project Settings → API Keys*) a `config.js`.
   Nunca uses la clave *secret* ni *service_role*.
4. **Authentication → URL Configuration**: poné `TU_APP` en *Site URL* y también en *Redirect URLs*.

## 2. Entrar con Google
1. En https://console.cloud.google.com creá un proyecto y configurá la pantalla de consentimiento (tipo *External*).
2. **Credentials → Create credentials → OAuth client ID → Web application**.
   - *Authorized JavaScript origins*: el dominio de tu app (sin la ruta).
   - *Authorized redirect URIs*: la URL que muestra Supabase en **Authentication → Providers → Google**
     (`https://xxxx.supabase.co/auth/v1/callback`).
3. Pegá el *Client ID* y el *Client Secret* en ese mismo proveedor de Supabase y activalo.
4. Publicá la pantalla de consentimiento; si no, solo entran los usuarios de prueba.

Si querés empezar sin Google, poné `google: false` en `config.js`.

## 3. Entrar con email
El correo que trae Supabase **solo envía a los miembros de tu equipo** y muy pocos por hora.
Para el público necesitás un proveedor propio (Resend, Brevo, etc.) en
**Authentication → Emails → SMTP Settings**. Sin eso no llegan la confirmación ni la recuperación de contraseña.

## 4. Antes de invitar gente
- [ ] Publicar una política de privacidad: vas a guardar datos personales y financieros de otras personas.
- [ ] Probar con dos cuentas que ninguna ve datos de la otra.
- [ ] Probar en un celular real, incluida la app instalada.

## Límites del plan gratuito
Se pausa tras una semana casi sin actividad; 500 MB de base de datos y 1 GB de archivos
(revisá los valores vigentes en https://supabase.com/pricing). Los videos grandes pueden no subir
por el límite de tamaño por archivo.

## Cómo sincroniza
Se sube unos segundos después de cada cambio, al volver a la app y cada minuto. Si dos equipos
cambian cosas distintas, se combinan; si cambian **el mismo campo**, gana el que sincroniza último.
La clave de Gemini nunca se sube. Los adjuntos borrados quedan en la nube hasta borrar la cuenta.
