/* Janelas (modal), notas de atualização e compartilhar/importar uma ficha com amigos.
   Uma ficha compartilhada vira um código (JSON comprimido em gzip, base64url) dentro de um link do site:
   https://almasimpurasofc.github.io/Almas-Impuras-APP/#ficha=AIF1.xxxx  — quem abre o link recebe a pergunta
   "Importar a ficha?" e ela entra como personagem novo. O código também pode ser colado, ou ir num arquivo .json. */
const SITE_FICHA='https://almasimpurasofc.github.io/Almas-Impuras-APP/';

/* ---------- janela ---------- */
function modal(html){fecharModal();const m=document.createElement('div');m.id='modal';m.innerHTML=`<div class="caixa mbox">${html}</div>`;
  m.addEventListener('click',e=>{if(e.target==m||e.target.closest('[data-fecha]'))fecharModal()});document.body.appendChild(m);return m}
function fecharModal(){const m=$('#modal');if(m){m.remove();return true}return false}

/* ---------- notas de atualização (a mais nova primeiro) ---------- */
const NOTAS=[
  ['0.6.0',['Mesa, na aba Mestre: crie uma mesa e convide seus amigos. O mestre mostra a cena (com imagem), escreve no mural de avisos, marca a próxima sessão e o local, compartilha fichas de NPC, itens, magias e habilidades criadas, manda presentes (PO e itens) e divide o combate (a ordem de iniciativa aparece para todos). Os jogadores guardam itens, magias e habilidades na própria ficha com um toque, veem os NPCs e conversam na mesa, com dados rápidos; quem quiser mostra as próprias rolagens para a mesa.','Quem vê a ficha: em Personagem escolha Ninguém, Todos os amigos, só alguns amigos ou o mestre de uma mesa sua.','Notificações: pedidos de amizade, mensagens, convites e conversa da mesa, mural de avisos, cena revelada, aviso da sessão, presentes, "é a sua vez" no combate e lembrete 1 hora antes da sessão. No aplicativo Android elas chegam mesmo com o app fechado (o celular confere a cada 15 minutos, mais ou menos). Em Amigos, "Ligar avisos" pede a permissão e dá para escolher quais avisos receber.','Pedidos de amizade e mensagens chegam mesmo que o amigo esteja fora do app: ele recebe quando abrir.','O nome que você usa em Amigos, se mudar, muda para todos os seus amigos e nas mesas.','O diário da campanha e as preferências agora vão de verdade para a sua conta (antes ficavam só no aparelho).']],
  ['0.5.6',['Graduações: a INT que você recebe ao ganhar um nível agora pode contar para esse nível. Ao mudar a INT de uma ficha que já tem níveis, o app pergunta: "Recebi no último nível" ou "Só para os próximos níveis". A INT guardada de cada nível continua em Perícias › Graduações por nível.']],
  ['0.5.5',['Magias Armadura de Terra, Espírito da Sorte e Névoa Congelante: o custo mostrava junto o tempo de conjuração, que ficava vazio. Agora custo e tempo (1 Ação Padrão) aparecem cada um no seu lugar.']],
  ['0.5.3',['Graduações de perícia corrigidas: não são mais retroativas. Cada nível dá as graduações da classe + o mod. de INT que você tinha quando ganhou aquele nível; subir a INT depois só vale para os próximos níveis. O valor temporário de INT não muda mais as graduações.','Em Perícias, "Graduações por nível" mostra a INT guardada de cada nível. Nas fichas que já existiam, todos os níveis ficaram com a INT atual: se você subiu a INT no caminho, corrija ali os níveis antigos.','Samurai: 2 graduações + mod. de INT por nível. Caçador: Dado de Vida d10. Placas Parcial: penalidade -4.','Foco Elemental (só para quem tem ao menos 1 nível de Elementar): no Grimório, a aba "◈ Foco Elemental" separa as magias guardadas no foco das normais; toque em ◈ numa magia para guardar ou tirar. Na ficha, o cartão Foco Elemental mostra as magias e as categorias usadas (cabem tantas quanto o seu nível de Elementar; Comum ocupa 1, Incomum 2...). Incomum a partir do 3º nível de Elementar, Sagrada do 5º, Lendária do 7º, Divina do 9º. As magias do foco também aparecem no modo sessão e no PDF.','Humanos: a graduação extra da Versatilidade (1 no 1º nível e 1 a cada nível) entra sozinha nas graduações restantes. Em Extras ficam só as outras.','CD Profana agora é automática: CD base + 6 (uma a mais que a Divina).']],
  ['0.5.2',['Token: volta a sair sempre em alta resolução (1024 px, ou 512). A opção de 150 px saiu: entrava no tamanho certo, mas borrada. No Owlbear, depois de importar, abra o token em Edit Defaults e ajuste a grade para ocupar o token inteiro (a janela do token explica).']],
  ['0.5.1',['Token: o Owlbear não lê o tamanho gravado na imagem e usa 150 px por quadrado. A opção nova (e padrão) "Pronto para o Owlbear" gera o token já nesse tamanho: ele entra em 1×1 (ou 2×2, 3×3) sem ajustar nada. Quem preferir alta resolução escolhe 1024 px e, na importação do Owlbear, ajusta o tamanho da grade em SETTINGS (a janela do token explica).']],
  ['0.5.0',['Diário da campanha, na aba Mestre: uma entrada por sessão, com data, título e texto. Fica salvo na sua conta e aparece em qualquer aparelho. "Enviar aos amigos" manda a entrada para quem você escolher, pelas mensagens.','Token para o Owlbear: o PNG agora diz que o token inteiro ocupa 1 quadrado (ou 2×2, 3×3, se escolher).']],
  ['0.2.19',['Nova aba Mestre: suas fichas de NPC em cartões rápidos (foto, nome, PV e PM com − e +, CA, iniciativa, deslocamento, percepção, atributos, salvaguardas, ataques e condições). "＋ Novo NPC" cria só com o essencial (e vários de uma vez: Bandido 1, Bandido 2…); "Ficha completa" abre o NPC como uma ficha normal. Também dá para copiar um personagem seu para NPC e duplicar NPCs. As fichas dos amigos marcadas como visíveis aparecem em "Jogadores", atualizadas enquanto eles jogam.','Combate: ordem de iniciativa com rodada e vez, "Próximo ›", rolar a iniciativa de um NPC/jogador com um toque ou de todos os NPCs de uma vez. No modo sessão também tem a seção Combate (com "Rolar a minha"), e virar a rodada desconta as durações.','Magias com um toque: no modo sessão, toque numa magia conhecida para ver custo, CD, alcance e duração, lançar (desconta os PM, temporários primeiro, e põe nas magias ativas com as rodadas) e rolar os dados do texto.','Inventário visual em Equipamentos: arraste armas, proteções e itens entre Corpo, Cinto, Bolsa e Sem lugar (ou toque para escolher). A zona fica vermelha e aparece um aviso quando passa do máximo.','Versões da ficha: em Personagens, "Versões" mostra as últimas 12 versões guardadas sozinhas enquanto você edita (a cada 3 minutos) e volta para qualquer uma.','Token: escolha se ocupa 1×1, 2×2 ou 3×3 na grade do Owlbear e, se quiser, uma barra de vida com os PV da ficha.']],
  ['0.2.18',['Token animado: na janela do token escolha "Normal" (imagem parada) ou "Animado". Cada elemento tem seus efeitos: o símbolo do elemento girando em volta da moldura com rastro, chamas tremulando e brasas no Fogo, bolhas e ondas no Água, pedras orbitando na Terra, vento e folhas no Ar, raios piscando e faíscas correndo no aro na Eletricidade, raios de sol girando na Luz, fumaça e brilho sombrio nas Trevas, estrelas cintilando e cometa na Criação. As raças e clássicas têm reflexo correndo no metal, pedras cintilando, folhas, pétalas, brasas ou runas acendendo. Sai um vídeo WebM de 3 s com fundo transparente, que se repete sem emenda (ou WebP animado).','Owlbear Rodeo: o PNG do token agora sai no tamanho certo da grade: o aro ocupa 1 quadrado (antes entrava enorme, 6,83×6,83).','No aplicativo, "Baixar" salva de verdade: o arquivo vai para Documentos › Almas Impuras e aparece um aviso com a opção de compartilhar (antes só abria o compartilhar). Vale também para o PDF da ficha.']],
  ['0.2.17',['Modo sessão: toque em Dano, Cura ou Temporários (ou Gastar, Recuperar e Temporários na mana) e a opção fica marcada em dourado; depois o − e o + mexem nela, de 1 em 1 ou pelo valor digitado. Toque de novo para desmarcar. Digitar um valor e tocar na opção continua aplicando na hora.','Modo sessão: nova seção Perícias, que abre a lista de todas as perícias com o total; toque numa para rolar. As de classe têm uma bolinha dourada.','Tokens com molduras novas, bem mais caprichadas: metal polido com reflexos e gravação, filigrana incrustada, pedras lapidadas em engastes, medalhão da classe e faixa novos, e ornamentos próprios de cada elemento e raça (chamas em camadas, ondas com espuma, cristais, fitas de vento, raios ramificados, sol, vinhas de espinhos, constelação, runas anãs, chifres, folhagem, flores, louros e presas).']],
  ['0.2.16',['Subir de nível: agora dá para usar a média dos dados em vez de rolar. A média do dado de vida (arredondada para cima, como no livro: d6 = 4, d8 = 5, d10 = 6, d12 = 7) + mod. de Constituição vai direto para os PV, e a do dado de mana (com o bônus da classe, como o +3 do Elementar) para os PM. Desmarque a opção para rolar com os dados 3D.','A conta guarda mais coisas: tema, animações, modo desempenho, transições, estilo dos dados e o papel de parede (com a posição e o zoom). Ao entrar em outro aparelho, a ficha fica igual.']],
  ['0.2.15',['Token para o Owlbear Rodeo: em Personagem (ao lado da foto) ou no modo sessão, toque em "Token (Owlbear)". Monte o token com a foto da ficha ou outra imagem (arraste e dê zoom), escolha a moldura e baixe o PNG redondo de fundo transparente para arrastar na cena.','Molduras: uma para cada elemento (chamas, ondas, pedras, ventos, raios, sol, espinhos, estrelas), uma para cada raça (bronze rúnico do Anão, chifres e brasas do Demônio, folhas do Elfo, flores do Halfling, louros do Humano, presas do Orc...) e clássicas. Selo com o ícone da classe e faixa com o nome, se quiser.']],
  ['0.2.14',['Modo sessão: botão no topo da ficha. Uma página de grimório para usar durante o jogo, nas cores do seu tema: vida e mana com barras, dano, cura e temporários; CA, iniciativa e deslocamento; atributos, salvaguardas, ataques e armas para tocar e rolar.','Condições: as do livro (Agarrado, Caído, Cego, Contido, com a regra), as citadas no livro ou uma sua, com duração em rodadas se quiser. Contadores (munição, cargas, usos) e magias ativas. "Passar rodada" desconta as durações.','Descanso volta PV e PM ao máximo; "Encerrar efeitos" limpa condições e magias. As rolagens da sessão ficam listadas.']],
  ['0.2.13',['Rolar direto da ficha: toque no total de uma perícia, ataque, salvaguarda ou modificador de atributo e os dados 3D rolam 1d20 + o valor, com o nome do teste. A iniciativa tem um dadinho ao lado.','Armas: o botão "Rolar ataque" rola o ataque e oferece "Rolar dano" com o dano da arma em seguida.','Desfazer: o botão de seta no cabeçalho volta a última alteração da ficha.','Subir de nível (opcional): em Classes e níveis, o assistente mostra o que muda no BBA, nas salvaguardas, nas graduações e o que a classe ganha no nível novo, e oferece rolar o dado de vida. Só muda algo se você confirmar.']],
  ['0.2.12',['As seções da ficha abrem e fecham suavemente, sem a página pular.','Com uma janela aberta (como Adicionar arma ou armadura), a ficha de trás não rola mais junto.','Nova barra de rolagem na cor do tema, que só aparece enquanto você rola (a do navegador saiu).']],
  ['0.2.11',['Papel de parede ajustável: em Configurações, arraste a prévia para escolher a parte da imagem que aparece e use a pinça (ou a roda do mouse, ou o controle de Zoom) para aproximar. "Centralizar" volta ao começo.']],
  ['0.2.10',['Papel de parede funcionando: a imagem escolhida em Configurações aparece ao fundo de todas as telas, como os tapetes do TCG, com os cartões translúcidos por cima. O controle "Escurecer" deixa a imagem mais clara ou mais escura.']],
  ['0.2.9',['Exportar ficha em PDF: em Personagens, toque em "PDF" (ou em Compartilhar › Exportar PDF). Sai uma ficha completa em A4, no estilo do grimório, com foto, atributos, perícias, ataques, salvaguardas, armas, armaduras, equipamentos, magias conhecidas, talentos e textos. No aplicativo, abre o compartilhar para salvar ou enviar.','Tocar num tipo de dado não esconde mais a ficha (o botão do dado também trocava de aba sem querer).','Enquanto verifica atualizações, a ficha de trás não rola mais.']],
  ['0.2.8',['Dados de resina: os dados agora são translúcidos, com algo preso lá dentro, como dados artesanais. Cada tema de mana tem o seu (Brasa, Maré, Jade, Bruma, Relâmpago, Holograma, Abismo, Nebulosa e o Carmesim do padrão), com números de ouro, cobre ou prata.','Na bandeja dos dados dá para escolher o estilo, sem precisar trocar o tema do aplicativo; "Do tema" acompanha o tema escolhido.','Com a mesa vazia aparece um d20 de amostra do estilo, e a câmera se aproxima conforme a quantidade de dados.','A bandeja não pula mais ao rolar: o espaço do resultado fica sempre no lugar.']],
  ['0.2.7',['Dados 3D: toque no botão de dado no canto da ficha. Escolha d100, d20, d12, d10, d8, d6, d4 ou d3 (quantos quiser, até 12), some um modificador e role: os dados giram e quicam em 3D de verdade. Segure um tipo de dado para tirar um.','Foto do personagem: agora dá para recortar, arrastando e aproximando a imagem para escolher a parte que fica no círculo.','Temas das manas: as animações (brasas, bolhas, faíscas, estrelas...) agora passam por cima dos cartões, e não só no fundo.','A barra de baixo não desce mais nem some ao trocar de aba.']],
  ['0.2.6',['Configurações (engrenagem no alto): temas das 8 manas, que mudam as cores de todo o aplicativo e trazem a sua animação ao fundo (brasas, bolhas, poeira, vento, faíscas, raios de luz, névoa escura, estrelas).','Papel de parede: escolha uma imagem sua para o fundo e quanto ela fica escurecida.','Modo desempenho para celulares mais fracos: tira as animações do tema e as transições (automático, ligado ou desligado).','Foto do personagem: toque no círculo da ficha para escolher. Ela aparece no cabeçalho e na lista de personagens (e para os amigos que podem ver a ficha).','Transições ao trocar de aba e ao abrir cada seção da ficha.']],
  ['0.2.5.1',['Nova ordem da ficha: Personagem, Vida, Atributos, Classes, Perícias, BBA, Salvaguardas, Armas, Armaduras, Equipamentos e Magias.','Talentos: toque em "Adicionar talento" e escolha do livro, com abas por categoria (Geral, Marcial, Conjuração e Classe). O texto vem preenchido e dá para editar. Na aba Sistema, cada talento tem o botão "Adicionar à ficha atual".','Informações raciais e Origem se preenchem sozinhas ao escolher a raça e a origem; Informações da classe, ao escolher as classes. Tudo continua editável, e o botão "Usar o texto do livro" traz o texto de volta.','Versão para computador (Windows): baixe o instalador na página de downloads.']],
  ['0.2.5',['Armas e armaduras: ao adicionar, escolha uma do livro e tudo é preenchido (dano, crítico, alcance, CA, penalidade...). Dá para mudar qualquer campo depois.','Aba Sistema: novas listas de Armas e Armaduras, com as propriedades e o botão ＋ para pôr na ficha.','Espaços: escolha o local de cada item (Corpo, Cinto ou Bolsa). Os espaços enchem as bolinhas sozinhos: 0,5 enche meia, 1 enche inteira. Bolinhas novas, com a cor de cada item.','Ficha em nova ordem: Personagem, Vida, Atributos, Classes, Perícias, Armas, Armaduras, Equipamentos e Magias.','Amigos: nova aba para adicionar amigos pelo código, aceitar pedidos e trocar mensagens.','Na ficha, a opção "Permitir que amigos visualizem essa ficha": os amigos veem a ficha (só para ler) no seu perfil.']],
  ['0.2.4',['Notas de atualização: aparecem depois de cada atualização e ficam na aba Conta.','Compartilhar ficha: cada personagem tem o botão Compartilhar, que gera um link para mandar aos amigos (WhatsApp, Telegram...). Quem abre o link recebe a ficha como personagem novo.','Importar ficha: em Personagens, cole o link ou o código, ou escolha um arquivo.']],
  ['0.2.3',['Tela de abertura "Verificando atualizações": o aplicativo avisa quando sai uma versão nova.','Botão Procurar atualizações na aba Conta.']],
  ['0.2.2',['No aplicativo, o teclado volta a começar com letra maiúscula e a mostrar sugestões de palavras.','Raça e origem: lista de opções do livro que abre ao tocar e filtra enquanto você escreve.']],
  ['0.2.1',['Rolagem muito mais leve: o fundo deixou de ser redesenhado a cada movimento.','O app abre mais rápido (a aba Sistema só é montada quando você entra nela).']],
  ['0.2.0',['Visual de grimório, igual ao do TCG.','Vários personagens, cada um com a sua ficha.','Cálculos automáticos da Ficha 2e: perícias de classe, graduações, atributo de conjuração e CD por categoria de magia.','Conta com e-mail e senha: as fichas ficam salvas na nuvem.','Aplicativo para Android.']]
];
function notas(){modal(`<h2 class="titulo">Notas de atualização</h2><div class="notas">${NOTAS.map(([v,l],i)=>`<h3>${v.split('.').length>3?v.split('.').slice(0,3).join('.')+' Alpha · revisão '+v.split('.')[3]:v+' Alpha'}${i==0?' <small>atual</small>':''}</h3><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div><button class="btn main lg" data-fecha>Fechar</button>`);
  try{localStorage.setItem('ficha:notas',VERSAO.numero)}catch(e){}$('#nnov')&&$('#nnov').remove()}
const notasNovas=()=>{try{return localStorage.getItem('ficha:notas')!==VERSAO.numero}catch(e){return false}};

/* ---------- código da ficha ---------- */
const b64u=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const deb64u=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'==='.slice((s.length+3)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const zip=async(txt,mode)=>{const st=new Blob([txt]).stream().pipeThrough(mode=='c'?new CompressionStream('gzip'):new DecompressionStream('gzip'));return new Uint8Array(await new Response(st).arrayBuffer())};
// pacote: a ficha sem identificação do aparelho + as magias criadas que ela conhece
function pacote(x){const {id,criada,atualizado,...resto}=x;const mg=B.custom.filter(s=>x.known.includes(s.n)||(x.foco||[]).includes(s.n));return {t:'ficha-almas-impuras',v:1,ficha:resto,magias:mg}}
async function codigo(x){const pk=pacote(x);delete pk.ficha.foto; // a foto deixaria o link enorme: ela vai só no arquivo .json
  const txt=JSON.stringify(pk);
  if(window.CompressionStream)return 'AIF1.'+b64u(await zip(txt,'c'));return 'AIF0.'+b64u(new TextEncoder().encode(txt))}
async function lerCodigo(txt){txt=String(txt||'').trim();
  if(txt.startsWith('{'))return JSON.parse(txt);
  const m=txt.match(/AIF([01])\.([A-Za-z0-9_-]+)/);if(!m)throw new Error('sem código');
  const u8=deb64u(m[2]);return JSON.parse(m[1]=='1'?new TextDecoder().decode(await zip(u8,'d')):new TextDecoder().decode(u8))}
// aceita o pacote de uma ficha, uma ficha solta ou o backup com várias
function fichasDe(o){if(o&&o.t=='ficha-almas-impuras')return {fichas:[o.ficha],magias:o.magias||[]};
  if(o&&o.fichas)return {fichas:Object.values(o.fichas),magias:o.custom||[]};if(o&&o.f)return {fichas:[o],magias:[]};throw new Error('formato')}
const vazia=x=>!Object.values(x.f).some(v=>v!==''&&v!=null)&&!x.cls.length&&!x.known.length&&!Object.values(x.l).some(a=>a&&a.length);
function importar(o){const {fichas,magias}=fichasDe(o);let ult=null;
  // a ficha em branco que o app cria sozinho sai do caminho
  lista().forEach(x=>{if(vazia(x)){delete B.fichas[x.id];B.apagadas[x.id]=Date.now()}});
  fichas.forEach(x=>{const y=arruma({...JSON.parse(JSON.stringify(x)),id:uid(),criada:Date.now(),atualizado:Date.now()});delete y.vis;B.fichas[y.id]=y;ult=y});
  let nm=0;magias.forEach(s=>{if(s&&s.n&&![...SP,...B.custom].some(z=>z.n.toLowerCase()==s.n.toLowerCase())){B.custom.push(s);nm++}});
  if(nm)B.customAt=Date.now();gravar();if(window.Conta)Conta.touch();return {n:fichas.length,ult,nm}}

/* ---------- compartilhar ---------- */
/* salvar um arquivo (PDF, token...): no aplicativo grava em Documentos/Almas Impuras e oferece compartilhar (antes só abria o compartilhar,
   e o arquivo ficava no cache); no site/PC, download normal. Sem acesso a Documentos: cache + compartilhar. */
async function salvarArquivo(blob,nome){
  const c=window.Capacitor,P=c&&c.Plugins;
  if(!(P&&P.Filesystem&&c.isNativePlatform&&c.isNativePlatform())){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return true}
  const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>no(r.error);r.readAsDataURL(blob)});
  let uri='',salvo=false;
  try{const r=await P.Filesystem.writeFile({path:'Almas Impuras/'+nome,data,directory:'DOCUMENTS',recursive:true});uri=r.uri;salvo=true}
  catch(e){try{const r=await P.Filesystem.writeFile({path:nome,data,directory:'CACHE'});uri=r.uri}catch(e2){tt('Não consegui salvar o arquivo.');return false}}
  const compartilhar=async()=>{if(P.Share&&uri){try{await P.Share.share({title:nome,files:[uri],dialogTitle:'Enviar '+nome})}catch(e){}}};
  if(!salvo){await compartilhar();return true}
  const ant=document.getElementById('modal')&&!document.getElementById('modal').hidden;
  const caixa=document.createElement('div');caixa.className='salvo-aviso';caixa.innerHTML=`<b>Salvo</b><span>Documentos › Almas Impuras › ${esc(nome)}</span><div><button class="btn o" data-sa="c">Compartilhar</button><button class="btn main" data-sa="ok">OK</button></div>`;
  document.body.appendChild(caixa);
  caixa.addEventListener('click',async e=>{const b=e.target.closest('[data-sa]');if(!b)return;caixa.remove();if(b.dataset.sa==='c')await compartilhar()});
  setTimeout(()=>caixa.remove(),12000);void ant;
  return true;
}
window.salvarArquivo=salvarArquivo;
const plugShare=()=>{const c=window.Capacitor;return c&&c.isNativePlatform&&c.isNativePlatform()&&c.Plugins&&c.Plugins.Share};
async function compartilhar(id){const x=B.fichas[id];if(!x)return;let cod;try{cod=await codigo(x)}catch(e){tt('Não consegui gerar o código.');return}
  const link=SITE_FICHA+'#ficha='+cod,nome=nomeDe(x),det=[classesDe(x),x.f.raca].filter(Boolean).join(' · ');
  const web=!plugShare();
  modal(`<h2 class="titulo">Compartilhar</h2><p class="c"><b class="nmf">${esc(nome)}</b><br><span class="nt">${esc(det||'Ficha em branco')}</span></p>
  <p class="nt">Mande o link para um amigo: ao abrir, a ficha entra como um personagem novo no app dele (no site ou no aplicativo). Quem está no aplicativo também pode copiar o link e colar em Personagens › Importar ficha.</p>
  <div class="g"><button class="btn main" id="shs">Compartilhar link</button><button class="btn" id="shc">Copiar link</button><button class="btn" data-pdf="${id}">Exportar PDF</button>${web?'<button class="btn o" id="shf">Baixar arquivo (.json)</button>':''}<button class="btn o" data-fecha>Fechar</button></div>`);
  const texto=`Ficha de ${nome} (Almas Impuras). Toque para importar: ${link}`;
  $('#shs').onclick=async()=>{const P=plugShare();
    try{if(P)await P.share({title:'Ficha de '+nome,text:texto,dialogTitle:'Compartilhar ficha'});else if(navigator.share)await navigator.share({title:'Ficha de '+nome,text:texto});else{await copiar(texto);tt('Link copiado: cole na conversa.')}}
    catch(e){/* cancelado */}};
  $('#shc').onclick=async()=>{try{await copiar(link);tt('Link copiado.')}catch(e){tt('Não consegui copiar.')}};
  if(web)$('#shf').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(pacote(x),null,1)],{type:'application/json'}));a.download=(nome.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'ficha')+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}}
async function copiar(t){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);
  const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();if(!ok)throw 0}

/* ---------- importar ---------- */
function telaImportar(){modal(`<h2 class="titulo">Importar ficha</h2><p class="nt">Cole o link ou o código que o seu amigo mandou, ou escolha o arquivo .json. A ficha entra como um personagem novo; nada do que você já tem é apagado.</p>
  <textarea id="imt" placeholder="Cole aqui o link ou o código" autocapitalize="off" autocorrect="off" spellcheck="false" style="min-height:90px"></textarea>
  <div class="g g2" style="margin-top:10px"><button class="btn main" id="imok">Importar</button><label class="btn o arq">Escolher arquivo<input type="file" id="imf" accept=".json,application/json,text/plain" hidden></label></div>
  <p class="msg" id="imm"></p><button class="btn o lg" data-fecha>Cancelar</button>`);
  const ir=async txt=>{try{const r=importar(await lerCodigo(txt));fecharModal();if(r.ult)abrir(r.ult.id);aba(0);tt(r.n>1?r.n+' fichas importadas.':'Ficha de '+nomeDe(r.ult)+' importada'+(r.nm?' (com '+r.nm+' magia(s) criada(s))':'')+'.')}
    catch(e){$('#imm').textContent='Não reconheci esse link, código ou arquivo.'}};
  $('#imok').onclick=()=>ir($('#imt').value);
  $('#imf').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(ir)}}

/* link com #ficha=... aberto: pergunta antes de importar */
async function linkRecebido(){const h=location.hash.match(/ficha=([^&]+)/);if(!h)return;
  history.replaceState(null,'',location.pathname+location.search);
  let o;try{o=await lerCodigo(decodeURIComponent(h[1]))}catch(e){tt('Esse link de ficha está incompleto.');return}
  let fs;try{fs=fichasDe(o)}catch(e){return}const x=arruma(JSON.parse(JSON.stringify(fs.fichas[0])));
  modal(`<h2 class="titulo">Ficha recebida</h2><p class="c"><b class="nmf">${esc(nomeDe(x))}</b><br><span class="nt">${esc([classesDe(x),x.f.raca,nivelDe(x)?'nível '+nivelDe(x):''].filter(Boolean).join(' · ')||'Ficha em branco')}</span></p>
  <p class="nt c">Importar como um personagem novo? As suas fichas continuam como estão.</p><div class="g g2"><button class="btn main" id="lrok">Importar</button><button class="btn o" data-fecha>Agora não</button></div>`);
  $('#lrok').onclick=()=>{const r=importar(o);fecharModal();abrir(r.ult.id);aba(0);tt('Ficha de '+nomeDe(r.ult)+' importada.')}}

/* depois da abertura: link de ficha recebido, senão as notas da versão nova */
window.depoisAbertura=()=>{if(/ficha=/.test(location.hash))linkRecebido();else if(notasNovas())notas()};
addEventListener('hashchange',()=>{if(/ficha=/.test(location.hash))linkRecebido()});

document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.sh)compartilhar(t.dataset.sh);
  if(t.id=='imp')telaImportar();
  if(t.id=='nts')notas()});
