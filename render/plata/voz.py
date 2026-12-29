import sys
sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
T=["¿En qué se te fue la plata este mes?","Un cafecito.","Un delivery.","Una suscripción que ni usás.","Son gastos hormiga. Y Rumbo te los muestra.","¡Doscientos mil pesos!","Ahora ya sabés. Descargala gratis."]
E_="A young man from Buenos Aires making a fun, quick TikTok. Lively, playful and complicit, like telling a friend a funny truth. Fast pace, bright energy. First line: curious, teasing question. Lines two to four: short and sly, like listing suspects. 'Doscientos mil pesos' with real surprise. Last line warm and confident. Clean, dry, close-mic studio recording with no background noise. Never a radio announcer. Argentine Rioplatense Spanish. Pause about one second after each line of the transcript."
gemini.tts('\n\n'.join(T),'Alnilam',E_,f'voz/{sys.argv[1]}.wav')
