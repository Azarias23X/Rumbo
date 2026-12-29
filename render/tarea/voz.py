import sys
sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
T=["Mirá lo que pasa cuando cumplís una tarea.","Sumás experiencia.","Tu personaje avanza.","¡Y subís de nivel!","Descargá Rumbo gratis, y..."]
E_="A young man from Buenos Aires making a fun, quick TikTok about a game-like app. Playful, excited and complicit, like showing a friend a cool trick. Fast pace, bright smiling energy that keeps building. First line: intriguing, 'watch this'. Lines two and three: quick and rising. Line four: a real burst of joy. Last line: warm and direct, and it ends on a suspended, unfinished rising tone, as if the sentence continues. Clean, dry, close-mic studio recording with no background noise. Never a radio announcer. Argentine Rioplatense Spanish. Pause about one second after each line of the transcript."
gemini.tts('\n\n'.join(T),'Alnilam',E_,f'voz/{sys.argv[1]}.wav')
