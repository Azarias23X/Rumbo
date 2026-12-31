import sys; sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
T=["¿Mil cosas en la cabeza, y ninguna en orden?",
"Rumbo las junta en un solo lugar. Mirá qué fácil se usa.",
"Uno. Entrás, y elegís cómo usarla. Si recién empezás, tocá: Sencilla.",
"Dos. Escribís lo que tenés que hacer, y tocás: Anotar. Listo, ya salió de tu cabeza.",
"Tres. Con la estrella, marcás lo importante de hoy. Tres cosas, no más.",
"Cuatro. ¿Terminaste algo? Tocás el círculo, y sumás puntos.",
"En Finanzas, anotás lo que gastás y lo que cobrás. En Hábitos, lo que querés repetir cada día.",
"¿Y los puntos? Hacen avanzar a Aldo por el mapa. Vos cumplís, él camina.",
"Y si un día necesitás más, pasás a Profunda: proyectos, metas y clientes.",
"Empezá hoy, con tres cosas. Gratis, en rumbopa punto com."]
E_="A young man from Buenos Aires showing a friend how to use an app on his phone, in a short, useful TikTok tutorial. Rioplatense accent. Warm, clear, relaxed and friendly, never salesy. Medium-brisk pace, very clear diction. First line: a complicit question. The numbers 'Uno', 'Dos', 'Tres', 'Cuatro' are said crisply, with a tiny beat after each. Smile in the voice on the line about Aldo. Last line warm and inviting. Clean, dry, close-mic studio recording with no room echo. Pause about half a second between lines."
if __name__=='__main__': print(gemini.tts('\n\n'.join(T),'Alnilam',E_,f'voz/{sys.argv[1]}.wav'))
