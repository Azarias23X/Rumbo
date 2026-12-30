# Activar la IA integrada y las notificaciones con la app cerrada

Se hace una sola vez en [Supabase](https://supabase.com/dashboard/project/bsagmcpaeagwmomrllyy) y vale para todas las personas.
Las claves quedan guardadas en Supabase: **nunca** las pegues en la app, en GitHub ni en un chat.

## 1. Base de datos
**SQL Editor** → **New query** → pegá todo `supabase/extras.sql` → **Run**.

## 2. Función `ai`
1. **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. Nombre: `ai`. Borrá el ejemplo, pegá `supabase/functions/ai/index.ts` y tocá **Deploy**.
3. En los ajustes de la función, desactivá **Verify JWT** (la función comprueba la sesión por su cuenta).

## 3. Función `push`
Igual que la anterior, con nombre `push` y el archivo `supabase/functions/push/index.ts`. También sin **Verify JWT**.

## 4. Clave de la IA
1. Creá una clave en [Google AI Studio](https://aistudio.google.com/apikey).
2. En Supabase: **Edge Functions** → **Secrets** → agregá `GEMINI_API_KEY` con esa clave.

Opcionales:

| Secreto | Para qué | Si no está |
|---|---|---|
| `AI_DAILY_LIMIT` | usos de IA por persona y día | 40 |
| `AI_TOTAL_LIMIT` | usos de IA por día entre todos | 1000 |
| `GEMINI_MODEL` | elegir el modelo | el «flash lite» más nuevo |
| `GIPHY_API_KEY` | GIFs de internet en los memes del resumen mensual ([GIPHY Developers](https://developers.giphy.com/)) | solo memes propios de Aldo |

## 5. Probar
- Iniciá sesión en la app, abrí **Datos y Ajustes**: tiene que aparecer «IA incluida activa».
- Tocá **Activar notificaciones**: tiene que decir «Activadas también con la app cerrada».
- Poné «Check-in de la mañana» unos minutos en el futuro, cerrá la app y esperá.
- Si no llega: **Edge Functions** → `push` → **Logs**.

## 6. Refuerzo de seguridad
**SQL Editor** → **New query** → pegá todo `supabase/seguridad.sql` → **Run**. Va siempre último: si volvés a ejecutar otro archivo, ejecutá este de nuevo.
La tabla que aparece al final tiene que decir «cerrado» en todas las filas.

## 7. Rumbo IA (el chat)
Viene **apagada**: mientras no la enciendas, nadie la ve.
1. Volvé a desplegar la función `ai` con el contenido actual de `supabase/functions/ai/index.ts`.
2. En **Edge Functions** → **Secrets** agregá `RUMBO_IA`:

| Valor | Quién la ve |
|---|---|
| (sin cargar) | nadie |
| `admin` | solo las cuentas de administración, para probarla |
| `todos` | todas las personas con Rumbo completo |

3. Cerrá y abrí Rumbo: aparece «IA» en el menú.

- **Antes de poner `todos`, pasá la clave de Gemini a un plan pago.** El gratuito permite muy pocos pedidos por minuto en total: con varias personas a la vez, la mayoría recibiría «está con mucha demanda». Además, en el gratuito Google puede usar lo que se escribe.
- Cada mensaje cuenta para `AI_DAILY_LIMIT` y `AI_TOTAL_LIMIT`, junto con los demás usos de IA.
- `GEMINI_CHAT_MODEL` (opcional) elige el modelo del chat.
- Para apagarla, borrá `RUMBO_IA`. Las conversaciones quedan guardadas.

## A tener en cuenta
- En el plan gratuito de Gemini, Google puede usar lo que se envía para mejorar sus productos.
  La IA recibe datos de tareas, hábitos y finanzas: decílo en tu política de privacidad, o usá un plan pago.
- La IA y los avisos con la app cerrada requieren haber iniciado sesión.
- En iPhone hay que agregar la app a la pantalla de inicio (Compartir → Agregar a inicio).
- La voz usa el sintetizador del celular. Las voces de Gemini siguen requiriendo una clave propia.
- El plan gratuito de Supabase pausa el proyecto tras una semana sin actividad.
