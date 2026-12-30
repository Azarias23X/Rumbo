import sys,json
sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
k=sys.argv[1]; T=json.load(open('guiones.json'))[k]
E_="A young man from Buenos Aires talking straight to camera in a useful, fast-moving TikTok. Direct, sharp, complicit, like a friend who tells you the truth because he cares. Brisk pace, natural emphasis. First line: a pointed question that stings a little, short beat before the second sentence. Lines about the problem: serious and empathetic, never dramatic. Lines about the solution: brighter, clear and practical. Last line warm, confident, inviting. Clean, dry, close-mic studio recording with no background noise. Never a radio announcer. Argentine Rioplatense Spanish. Pause about one second after each line of the transcript."
gemini.tts('\n\n'.join(T),'Alnilam',E_,f'voz/{k}.wav')
