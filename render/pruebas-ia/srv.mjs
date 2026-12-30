// corre la función real con Supabase simulado: node --experimental-strip-types srv.mjs
import fs from 'node:fs';
let src=fs.readFileSync('/home/user/Rumbo/supabase/functions/ai/index.ts','utf8').replace(/import \{ createClient \}.*\n/,'const createClient=globalThis.__cc;\n');
fs.writeFileSync('/tmp/claude-0/s/637850333817/scratchpad/ia/fn.ts',src);
export const st={user:{id:'u1'},plan:{paywall:true,pro:true,admin:true},take:true,env:{RUMBO_IA:'todos',GEMINI_API_KEY:process.env.GEMINI_API_KEY}};
globalThis.__cc=()=>({auth:{getUser:async t=>({data:{user:t?st.user:null}})},rpc:async n=>({data:n==='plan_de'?st.plan:st.take})});
globalThis.Deno={env:{get:k=>st.env[k]},serve:f=>{globalThis.__fn=f}};
await import('./fn.ts');
export const call=async(body,tok='t')=>{const r=await globalThis.__fn(new Request('http://x',{method:'POST',headers:tok?{Authorization:'Bearer '+tok}:{},body:JSON.stringify(body)}));return{s:r.status,j:await r.json()}};
