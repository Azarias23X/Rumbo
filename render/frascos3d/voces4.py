import sys; sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
B=" Argentine Rioplatense accent (vos, sh-sound for ll and y). Very clear diction. Clean, dry, close-mic studio recording, no room echo, no background noise, no music. Pause about one second between lines."
G={
'cer':('Puck',["Che… ¿dormís?","¿Pagaste la luz?","Che… ¿cerraste el auto?"],"A mischievous cartoon brain waking its owner in the middle of the night. Loud cheeky whisper, innocent and annoying, very funny. Second line is cheerful and cruel."),
'dor':('Algenib',["Sí. Callate.","¡Noooo!"],"A man half asleep in bed, groggy, mumbling but clearly understandable, annoyed. Last line a short, comic, desperate groan."),
'n1':('Alnilam',["Si tu cerebro te hace esto, guardate este truco.","Anotá qué es, qué día lo hacés, y el primer paso.","Listo: ya no tiene que acordarse él.","Seguime, que acá le sacamos peso a la cabeza."],"A young man from Buenos Aires, complicit and warm, talking to a friend on TikTok, brisk pace, energetic but not shouting."),
'n2':('Alnilam',["No sos vago. Tu lista está mal escrita.","«Médico» no es una tarea. Es un susto.","Ponele un verbo: pedir turno por WhatsApp.","¿Auto? Llamar al taller.","¿Viaje? Mirar un pasaje.","Seguime, que acá las destrabamos.","Y comentá la tuya: te la escribo para que salga corriendo."],"A young man from Buenos Aires revealing something liberating to a friend on TikTok. First line direct and reassuring, strong. Brisk, playful, confident."),
'n3':('Alnilam',["Tenés una hora libre. ¿Qué hacés primero?","A: treinta mensajes.","B: la factura que vence hoy.","O C: limpiar la cocina.","Elegí. Tres, dos, uno.","Era la B. Lo que vence, va primero.","¿Elegiste la C? Eso no es limpiar. Es escaparse con un trapo.","Seguime si vos también te escapás así.","Y confesá: ¿cuál elegiste?"],"A witty young game show host from Buenos Aires on TikTok, brisk, playful, a little teasing. 'Es escaparse con un trapo' is the punchline, deadpan."),
'esp':('Leda',["¡Elegime a mí!"],"A tiny, adorable, seductive cartoon sponge, excited and funny."),
}
v,t,e=G[sys.argv[1]];gemini.tts('\n\n'.join(t),v,e+B,f'voz/{sys.argv[1]}.wav')
