// Almas Impuras - funciona offline. Com internet, sempre busca a versão mais nova primeiro.
const V='almas-impuras-0.20.1';
const BASE=['./','./index.html','./manifest.webmanifest','./logo.webp','./icon-192.png','./icon-512.png','./fontes/fontes.css','./fontes/marcellus-400-latin.woff2','./fontes/montserrat-latin.woff2','./three.module.min.js','./jspdf.umd.min.js','./fontes/pdf/marcellus.ttf','./fontes/pdf/montserrat.ttf','./fontes/pdf/montserrat-b.ttf','./livro/pagina.webp','./livro/faixa.webp','./livro/capa.webp','./fontes/livro/Cinzel-Bold.woff2','./fontes/livro/CinzelDecorative-Bold.woff2','./fontes/livro/CrimsonPro-Regular.woff2','./fontes/livro/CrimsonPro-Italic.woff2','./fontes/livro/CrimsonPro-Bold.woff2','./fontes/livro/IMFellEnglishSC-Regular.woff2','./fontes/livro/AlmasImpuras-Simbolos.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))))});
