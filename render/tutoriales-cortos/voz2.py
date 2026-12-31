import sys; sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
B="A young man from Buenos Aires talking to a friend in a short, useful TikTok about an app. Rioplatense accent. Warm, clear, playful and friendly, never salesy. Brisk pace, very clear diction. {} Last line warm and inviting; the web address 'rumbopa punto com' is said slowly and clearly, as 'rum-bo-pa punto com'. Clean, dry, close-mic studio recording with no room echo. Pause about half a second between lines."
G={'mic':(["¿No anotás los gastos porque da fiaca? Entonces, decilos.",
"En Rumbo tocás el micrófono, y le hablás como a un amigo: «gasté quince mil en el súper».",
"Entiende que es un gasto, y lo guarda en Finanzas.",
"Probá también: «recordame mañana a las diez llamar a Juan». Y te lo agenda, con aviso.",
"¿Hay gente cerca? Lo escribís ahí mismo.",
"Dos segundos, y listo. Rumbo, gratis, en rumbopa punto com."],"First line teasing. The quoted phrases are said in a slightly different, casual tone, as if dictating to the phone."),
'volver':(["¿Dejaste de usar tu app de organización, y ahora te da miedo abrirla?",
"En Rumbo, si faltás unos días, no te reta. Te pregunta: ¿arrancamos limpio desde hoy?",
"Tocás que sí, y lo atrasado se reparte solo, de a poquito. No se borra nada.",
"¿Querés decidir una por una? Tenés cuatro salidas: para hoy, mañana, algún día, o se va.",
"Volver vale más que no fallar nunca. Rumbo, gratis, en rumbopa punto com."],"First line complicit and funny. 'no te reta' relieved and warm. The four options are said crisply one by one.")}
k=sys.argv[1];t,e=G[k];gemini.tts('\n\n'.join(t),'Alnilam',B.format(e),f'voz/{k}.wav')
