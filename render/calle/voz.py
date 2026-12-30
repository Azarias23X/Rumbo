import sys; sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
T=["Vas por la calle, y surge.","Un gasto.","Una idea.","Algo que no te podés olvidar.","Tocás acá arriba.","Lo cargás. ¡Y listo!","Ni diez segundos.","Rumbo. Gratis en rumbopa punto com."]
E_="A young man from Buenos Aires in a very fast, playful, dynamic TikTok ad. Upbeat, smiling, energetic, quick pace, short punchy lines, natural and conversational, never a radio announcer. Lines two and three are quick and snappy like ticking off a list. 'Y listo' is satisfied and light. Last line warm and inviting. Clean, dry, close-mic studio recording, no background noise. Argentine Rioplatense Spanish. Pause about half a second after each line."
gemini.tts('\n\n'.join(T),'Alnilam',E_,'voz/a.wav')
