// Almas Impuras - funciona offline. Com internet, sempre busca a versão mais nova primeiro.
const V='almas-impuras-0.53.0.1';
const BASE=['./','./index.html','./manifest.webmanifest','./logo.webp','./icon-192.png','./icon-512.png','./fontes/fontes.css','./fontes/marcellus-400-latin.woff2','./fontes/montserrat-latin.woff2','./three.module.min.js','./jspdf.umd.min.js','./fontes/pdf/marcellus.ttf','./fontes/pdf/montserrat.ttf','./fontes/pdf/montserrat-b.ttf','./heroi/amalia.webp','./heroi/amalia-f.webp','./heroi/amalia-c.webp','./heroi/amalia-p.webp','./dados/batidas.mp3','./dados/amostras.webp','./dados/mesa.webp','./livro/pagina.webp','./livro/faixa.webp','./livro/capa.webp','./fontes/livro/Cinzel-Bold.woff2','./fontes/livro/CinzelDecorative-Bold.woff2','./fontes/livro/CrimsonPro-Regular.woff2','./fontes/livro/CrimsonPro-Italic.woff2','./fontes/livro/CrimsonPro-Bold.woff2','./fontes/livro/IMFellEnglishSC-Regular.woff2','./fontes/livro/AlmasImpuras-Simbolos.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* rede primeiro; 5 s sem resposta (sinal fraco) ou erro do servidor = o que está guardado. Só página boa entra no lugar da guardada. */
let lento=0; // depois da primeira espera em vão, as próximas quase não esperam
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/versao.json')||r.headers.has('range'))return;
const tem=()=>caches.match(r);
e.respondWith(new Promise(ok=>{let foi=0;const t=setTimeout(()=>tem().then(m=>{foi=1;if(m){lento=Date.now();ok(m)}}),Date.now()-lento<3e4?300:5000);
fetch(r).then(async res=>{clearTimeout(t);if(!foi)lento=0;if(res.status===200){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp)).catch(()=>{})}ok(res.status>=500&&await tem()||res)})
.catch(async()=>{clearTimeout(t);ok(await tem()||(/\/(vtt|sala)\//.test(r.url)?Response.error():await caches.match('./index.html')||Response.error()))})}))});
