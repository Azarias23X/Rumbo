# Versión gratis, versión completa y suscripciones

Mientras no hagas estos pasos, la app sigue como siempre, con todo desbloqueado.

**Gratis:** Hoy, Proyectos y Tareas, Hábitos, el Reino (primera isla) y la sincronización.
**Completa:** todo lo demás, la IA incluida y el mapa entero. La tienen el administrador, las cortesías y quien paga.

## 1. Base de datos (Supabase → SQL Editor)
Pegá `supabase/planes.sql`. Antes de ejecutar, cambiá `TU_EMAIL_AQUI` (la última consulta) por el email con el que
entrás a Rumbo. Hacelo solo en Supabase, no guardes tu email en este repositorio.

## 2. Funciones (Supabase → Edge Functions)
- Creá una función llamada `pago` con el contenido de `supabase/functions/pago/index.ts` y desactivá **Verify JWT**.
- Actualizá la función `ai` con `supabase/functions/ai/index.ts` (así la IA queda reservada a la versión completa).

## 3. Mercado Pago en modo de prueba
1. En [Mercado Pago Developers](https://www.mercadopago.com.ar/developers) → **Tus integraciones**, creá una aplicación.
2. En **Cuentas de prueba** creá dos, de Argentina: un **vendedor** y un **comprador**.
3. En una ventana privada entrá como el vendedor de prueba, creá una aplicación y copiá el **Access Token** de **Producción**
   (Suscripciones no usa credenciales de prueba: se usan las de producción del vendedor de prueba).
4. En Supabase → Edge Functions → **Secrets**, creá `MP_ACCESS_TOKEN` con ese valor.
   El token no va en el código, en el repositorio ni en un chat.
5. En esa aplicación → **Webhooks**, poné la URL
   `https://bsagmcpaeagwmomrllyy.supabase.co/functions/v1/pago` y marcá **Planes y suscripciones**.

Precios: por defecto $5.000 por mes y $50.000 por año (son de prueba). Para cambiarlos, creá los secretos
`MP_PRECIO_MENSUAL` y `MP_PRECIO_ANUAL`.

## 4. Probar
1. En Rumbo → **Datos y Ajustes** vas a ver **Administrador**. Marcá **Ver la app como usuario gratis**.
2. Tocá **Ver Rumbo completo**, escribí el email del **comprador de prueba** y elegí un plan.
3. En Mercado Pago entrá como el comprador de prueba y pagá con una
   [tarjeta de prueba](https://www.mercadopago.com.ar/developers/es/docs/checkout-api/integration-test/test-cards),
   poniendo `APRO` como nombre del titular.
4. Al volver, en Administrador deberías ver **Suscripciones activas: 1** y el botón **Cancelar suscripción**.

## 5. Encender el cobro
En **Administrador** marcá **Cobro activado para todos**. Desde ahí, quien no pague ni tenga cortesía ve la versión gratis.
En el mismo panel agregás o quitás los emails con acceso gratis (tienen que registrarse con ese email y confirmarlo).

## Páginas legales y botones
- Completá `legal/datos.js` (titular, CUIT, domicilio y email de atención). Recién ahí se muestran los enlaces.
- Volvé a ejecutar `supabase/planes.sql` y a publicar la función `pago`.
- Las solicitudes de arrepentimiento y baja aparecen en **Administrador**, con un aviso al celular si tenés
  notificaciones activadas. Respondelas dentro de las 24 horas: cancelá la suscripción y, si corresponde,
  devolvé el dinero desde Mercado Pago.
- Los textos son un borrador: hacelos revisar por un abogado o contador.

## Antes de cobrar de verdad
- Cambiá `MP_ACCESS_TOKEN` por el token de producción de tu cuenta real, y configurá ahí el webhook.
- GitHub Pages no permite alojar un negocio ni software de pago: mové la app a otro alojamiento con dominio propio
  y creá el secreto `APP_URL` con la dirección nueva terminada en `?pago=1`.
- Publicá términos, política de privacidad y cómo cancelar. Consultá con un contador cómo facturar.
- El bloqueo de pantallas ocurre en el navegador: alguien con conocimientos podría saltearlo. La IA sí queda
  protegida en el servidor.
