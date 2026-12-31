import sys; sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
T=["Así está tu plata: toda mezclada en un frasco.",
"El sueldo, las cuentas, la tarjeta… ¡Todo junto!",
"Así organizás tus finanzas con Rumbo.",
"Uno: anotás lo que entra, y lo que sale. Y ves cuánto te queda este mes.",
"Dos: mirás en qué se te va. Cada gasto, en su frasco.",
"Tres: cargás lo que debés. Cuánto te falta, y cuándo vence.",
"Cuatro: anotás lo que viene. Y cuando llega el día, te avisa.",
"¿Tenés un emprendimiento? Esa plata, va aparte.",
"Ahora sí: cada peso, en su lugar.",
"Empezá gratis, en rumbopa punto com."]
E_="A young man from Buenos Aires talking to a friend in a fun, useful TikTok about organizing money. Rioplatense accent. Warm, playful, energetic, never salesy. Brisk pace, very clear diction. First two lines amused, as if looking at a messy jar. 'Todo junto' comically overwhelmed. Line three bright and confident, like a reveal. The numbers uno, dos, tres, cuatro crisp. 'Ahora sí' relieved and happy. The web address 'rumbopa punto com' said slowly and clearly, 'rum-bo-pa'. Clean, dry, close-mic studio recording with no room echo. Pause about half a second between lines."
gemini.tts('\n\n'.join(T),'Alnilam',E_,'voz/a.wav')
