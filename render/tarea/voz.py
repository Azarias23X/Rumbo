import sys
sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
T=["Descargá Rumbo gratis.","Descargala gratis, en rumbo pa punto com."]
E_="A young man from Buenos Aires making a fun, quick TikTok about a game-like app. Playful, excited and complicit, like showing a friend a cool trick. Fast pace, bright smiling energy that keeps building. Both lines: warm, direct and final, with a clear falling, finished intonation that closes the video. Clean, dry, close-mic studio recording with no background noise. Never a radio announcer. Argentine Rioplatense Spanish. Pause about one second after each line of the transcript."
gemini.tts('\n\n'.join(T),'Alnilam',E_,f'voz/{sys.argv[1]}.wav')
