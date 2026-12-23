// node video.cjs id saida [s] [fps] : vídeo do personagem, quadro a quadro
const {chromium}=require('playwright'),{spawn}=require('child_process');
(async()=>{const [id,out,S=12,F=30]=process.argv.slice(2),b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();
const er=[];p.on('pageerror',e=>er.push(''+e));p.on('console',m=>{if(m.type()=='error')er.push(m.text())});
await p.goto('http://localhost:8123/versao.json');await p.setContent('<base href="http://localhost:8123/"><canvas id=c style="width:540px;height:960px;display:block"></canvas>');
for(const f of['vivo.js','herois-atlas.js','herois.js'])await p.addScriptTag({url:'http://localhost:8123/src/'+f});
await p.evaluate(async id=>{window.V=await Vivo.monta(document.getElementById('c'),{...Herois.um(id),dpr:1,manual:true,guarda:true})},id);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+F,'-i','-','-c:v','libx264','-threads','1','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<S*F;i++){const d=await p.evaluate(t=>{V.pinta(t);return document.getElementById('c').toDataURL('image/jpeg',.92)},2+i/F);ff.stdin.write(Buffer.from(d.split(',')[1],'base64'))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(id,er.length?er:'ok');await b.close()})();
