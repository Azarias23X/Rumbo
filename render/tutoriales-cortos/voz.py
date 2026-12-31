import sys; sys.path.insert(0,'/home/user/Rumbo/render/tutorial'); import gemini
T=["¿Anotaste «organizar el cumple», y sigue ahí hace semanas?",
"No es vagancia. Es que eso no es una tarea. Es un proyecto.",
"Una tarea, la hacés de una sentada. Un proyecto, son varias tareas juntas.",
"En Rumbo se arma así. Uno. En Proyectos, tocá: más Proyecto. Ponele nombre, y activá: Mostrar avance.",
"Dos. Tocá: más Tarea. ¿Te asusta el formulario? Completá solo dos cosas: qué hay que hacer, y de qué proyecto es. El resto, dejalo así.",
"Tres. En la Lista, marcá con la estrella el paso de hoy. Y te aparece en la pantalla Hoy.",
"Cuando lo terminás, tocás el círculo. Y el proyecto avanza solo.",
"¿No ves Proyectos? Es porque usás el modo Sencilla. En Ajustes pasás a Profunda, y no perdés nada.",
"Ahora vos. ¿Qué venís pateando? Partilo en tres pasos. Rumbo, gratis, en rumbopa punto com."]
E_="A young man from Buenos Aires showing a friend how to use an app on his phone, in a short, useful TikTok tutorial. Rioplatense accent. Warm, clear, relaxed and friendly, never salesy. Brisk pace, very clear diction. First line: a complicit question, teasing. 'No es vagancia': warm and reassuring. 'Es un proyecto': like revealing the trick. The numbers 'Uno', 'Dos', 'Tres' are said crisply, with a tiny beat after each. 'El resto, dejalo así': relieved, light. Last line warm and inviting. Clean, dry, close-mic studio recording with no room echo. Pause about half a second between lines."
if __name__=='__main__': print(gemini.tts('\n\n'.join(T),'Alnilam',E_,f'voz/{sys.argv[1]}.wav'))
