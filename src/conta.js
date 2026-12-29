/* Conta (e-mail e senha) para guardar todas as fichas na nuvem e abrir em qualquer aparelho.
   Usa o mesmo projeto Firebase do Almas Impuras TCG: a conta é a mesma nos dois.
   Os dados ficam no documento users/{uid}, no campo "ficha" (o TCG usa o campo "dados" do mesmo documento;
   os dois gravam com merge para um não apagar o outro). Sem internet, tudo continua salvo no aparelho. */
(function () {
  'use strict';
  const FIREBASE = {
    apiKey: "AIzaSyCKht6BOd4_2-wPxrM_8B6TKlmegUdwxWY",
    authDomain: "almas-impuras-tcg.firebaseapp.com",
    projectId: "almas-impuras-tcg",
    storageBucket: "almas-impuras-tcg.firebasestorage.app",
    messagingSenderId: "292042788776",
    appId: "1:292042788776:web:bba4de96045e3e20db579d"
  };
  const V = '10.12.2', SDK = ['app', 'auth', 'firestore'].map(n => `https://www.gstatic.com/firebasejs/${V}/firebase-${n}-compat.js`);
  let auth = null, db = null, user = null, loading = null, bridge = null, timer = 0, error = '', working = false, synced = '';
  const subs = [];
  let prontoOk; const pronto = new Promise(r => { prontoOk = r; }); // resolve quando o Firebase diz se há alguém conectado (ou falha)
  const emit = () => subs.forEach(f => { try { f(); } catch (e) { /* a tela cuida */ } });
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Sem conexão com o serviço de contas.')); document.head.appendChild(s); });
  const MSG = {
    'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/wrong-password': 'E-mail ou senha incorretos.', 'auth/user-not-found': 'Não existe conta com esse e-mail.',
    'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Use Entrar.', 'auth/weak-password': 'A senha precisa de pelo menos 6 caracteres.',
    'auth/invalid-email': 'E-mail inválido.', 'auth/network-request-failed': 'Sem conexão.', 'auth/too-many-requests': 'Muitas tentativas. Espere um pouco.',
    'auth/missing-password': 'Escreva a senha.', 'permission-denied': 'A nuvem recusou o acesso (confira as regras do Firestore).'
  };
  const fail = e => { error = MSG[e && e.code] || (e && e.message) || 'Algo deu errado.'; working = false; emit(); };

  function init() {
    if (loading) return loading;
    loading = (async () => {
      for (const s of SDK) await load(s);
      const fb = window.firebase;
      if (!fb.apps.length) fb.initializeApp(FIREBASE);
      auth = fb.auth(); db = fb.firestore();
      auth.onAuthStateChanged(async u => {
        clearTimeout(timer); timer = null; clearTimeout(denovo); espera = 0;
        ultimoEnvio = '';
        base = {}; imTem = new Map(); imNao = new Map(); espaco = null; erroCheia = false; clearTimeout(imVolta);
        if (u) try { base = JSON.parse(localStorage.getItem('ai-sinc:' + u.uid)) || {}; } catch {}
        user = u; error = ''; synced = '';
        prontoOk();
        if (u) { try { localStorage.removeItem('ficha:convidado'); } catch (e) { /* sem armazenamento */ } } // entrou: a abertura volta a pedir login se sair da conta
        emit();
        if (docOff) { docOff(); docOff = null; }
        ouveCombate(u);
        if (u) { try { await pull(); } catch (e) { error = 'Entrou, mas não consegui sincronizar: ' + (MSG[e && e.code] || e.message || e); emit(); } ouveDoc(); }
      });
      return true;
    })().catch(e => { error = e.message; loading = null; prontoOk(); emit(); return false; });
    return loading;
  }
  const ref = () => db.collection('users').doc(user.uid);
  /* ao vivo (0.9.3): outra coisa gravou na conta (a extensão do Owlbear mudando PV/PM/condições, outro aparelho):
     mescla na hora. Pula o eco do que este aparelho acabou de gravar e espera se há um envio marcado. */
  let docOff = null, ultimoEnvio = '', base = {}, fila = Promise.resolve();
  // Só a última referência de combate, separada por conta e fora dos backups.
  function lembrar(banco) {
    base = Object.fromEntries(Object.entries(banco.fichas || {}).map(([id,x]) => [id, bridge.resumo(x)]));
    try { localStorage.setItem('ai-sinc:' + user.uid, JSON.stringify(base)); } catch {}
  }
  /* imagens (imagens.js): cada uma no seu documento, gravado e apagado na MESMA transação da ficha. Por isso toda referência do
     documento atual tem imagem, e quem grava só precisa mandar as que ele ainda não cita. */
  let imTem = new Map(), imNao = new Map(), imVolta = null, espaco = null, erroCheia = false;
  const imDoc = m => ref().collection('fichaWall').doc('im_' + m), LIMITE = 1048576 - 4096, tamanho = s => new Blob([s]).size;
  const citadas = o => Imagens.faltam(typeof o === 'string' ? JSON.parse(o) : o || {});
  const naoTem = o => [...Imagens.faltam(o)].filter(m => !imTem.has(m) && !(Date.now() - imNao.get(m) < 60000));
  /* baixa o que falta; o que não vier fica como referência e tenta de novo depois */
  async function baixaImagens(l) {
    const atual = user; let volta = false;
    await Promise.all(l.map(async m => {
      try {
        const s = await Promise.race([imDoc(m).get(), new Promise((_, no) => setTimeout(() => no(Error('demorou')), 15000))]), d = s.exists && s.data().d;
        if (d && atual === user) imTem.set(m, d); else imNao.set(m, Date.now());
      } catch (e) { volta = true; imNao.set(m, Date.now()); }
    }));
    if (volta && atual === user) { clearTimeout(imVolta); imVolta = setTimeout(() => { fila = fila.then(completa).catch(() => {}); }, 61000); }
  }
  async function completa() {
    if (!user || !bridge) return; const atual = user, l = naoTem(bridge.get()); if (l.length) await baixaImagens(l);
    if (atual === user && Imagens.poe(bridge.get(), imTem)) bridge.imagens();
  }
  /* ficha da nuvem que cita imagem que este aparelho ainda não tem: baixa antes de juntar */
  async function chega(d) {
    const atual = user; for (const [m, s] of Imagens.tira(bridge.get()).ims) imTem.set(m, s);
    const l = [...new Set([...naoTem(JSON.parse(d)), ...naoTem(bridge.get())])]; if (l.length) await baixaImagens(l);
    if (atual === user) receber(d);
  }
  /* escreve a ficha e as imagens na transação; devolve o texto gravado */
  function escreve(tx, doc, dados, banco) {
    const d = dados && dados.ficha, { json, ims } = Imagens.tira(banco), { ficha, fichaAtualizada, ...resto } = dados || {}, usa = tamanho(json) + tamanho(JSON.stringify(resto));
    imTem = new Map([...ims, ...[...imTem].filter(([m]) => json.includes(m))]); espaco = { usa, max: LIMITE };
    if (usa > LIMITE) throw Object.assign(new Error('A conta encheu: as últimas mudanças estão salvas só neste aparelho. Apague fichas, NPCs ou conversas que não usa mais e sincronize de novo.'), { code: 'cheia' });
    if (json !== d) {
      const antes = citadas(d || '{}'), agora = citadas(json);
      for (const [m, s] of ims) if (!antes.has(m)) tx.set(imDoc(m), { d: s, at: Date.now() });
      for (const m of antes) if (!agora.has(m)) tx.delete(imDoc(m));
      tx.set(doc, { ficha: json, fichaAtualizada: Date.now() }, { merge: true });
    }
    return json;
  }
  function receber(d) {
    const banco = JSON.parse(d);
    if (Imagens.faltam(banco).size || Imagens.faltam(bridge.get()).size) {
      for (const [m, s] of Imagens.tira(bridge.get()).ims) imTem.set(m, s);
      Imagens.poe(banco, imTem); if (Imagens.poe(bridge.get(), imTem)) bridge.imagens();
    }
    bridge.merge(banco, base);
    lembrar(banco);
    ultimoEnvio = d;
  }
  function ouveDoc() {
    if (docOff || !user) return;
    const atual = user;
    docOff = ref().onSnapshot({includeMetadataChanges:true}, s => {
      if (user !== atual || s.metadata.hasPendingWrites || s.metadata.fromCache) return;
      if (s.exists && s.data().combate) chegaCombate(s.data().combate);
      const d = s.exists && s.data().ficha;
      if (!d || d === ultimoEnvio || timer) return;
      try {
        const b = JSON.parse(d); for (const [m, x] of Imagens.faltam(b).size ? Imagens.tira(bridge.get()).ims : []) imTem.set(m, x);
        if (naoTem(b).length) fila = fila.then(() => atual === user && d !== ultimoEnvio ? chega(d) : 0).catch(() => {}); else receber(d);
      } catch (e) { /* dado ilegível */ }
    }, () => { docOff = null; });
  }
  // Firestore repete a leitura se a extensão gravar entre a leitura e o commit.
  function push() {
    const atual = user;
    if (!atual || !bridge) return Promise.resolve();
    const doc = ref();
    const envio = fila.then(async () => {
      if (atual !== user) return;
      if (Imagens.faltam(bridge.get()).size) await completa();
      const resultado = await db.runTransaction(async tx => {
        const snap = await tx.get(doc);
        if (atual !== user) throw new Error('A conta mudou.');
        const dados = snap.exists && snap.data(), d = dados && dados.ficha;
        if (d && d !== ultimoEnvio) await chega(d);
        if (atual !== user) throw new Error('A conta mudou.');
        const ficha = escreve(tx, doc, dados, bridge.get());
        return { ficha, referencia: base };
      });
      if (atual !== user) return;
      if (resultado.referencia === base) {
        ultimoEnvio = resultado.ficha;
        lembrar(JSON.parse(ultimoEnvio));
      }
      if (erroCheia) { erroCheia = false; error = ''; }
      synced = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); emit();
    });
    fila = envio.catch(e => { if (e && e.code === 'cheia') { erroCheia = true; error = e.message; emit(); } });
    return envio;
  }
  // Usar a mesma fila da sincronização. Só publicar a alteração local depois
  // do commit. O Firestore pode executar a função interna mais de uma vez.
  function movimentar({fid,tipo,destino,id,alterar}){
    const atual=user;
    if(!atual||!db||!bridge||!navigator.onLine)throw Error('Conecte sua conta à internet para transferir.');
    const dono=ref(),cod=bridge.get().social?.cod;
    if(!cod||!['arm','arv','eq'].includes(tipo))throw Error('Entre na aba Amigos para ativar sua conta.');
    const caixa=caixaItens(destino||cod);
    const carta=destino?caixa.doc():caixa.doc(id);
    const envio=fila.then(async()=>{
      const resultado=await db.runTransaction(async tx=>{
        const conta=await tx.get(dono);
        const outro=await tx.get(destino?db.collection('donos').doc(destino):carta);
        if(atual!==user)throw Error('A conta mudou.');
        if(!outro.exists)throw Error(destino?'Jogador indisponível.':'Esse item já foi recebido.');
        if(destino&&(outro.data().app!=='ficha'||outro.data().uid===atual.uid))throw Error('Destino inválido.');
        if(destino){
          const canal=await tx.get(donoItens(destino));
          if(!canal.exists||canal.data().uid!==outro.data().uid||canal.data().app!=='ficha-itens')
            throw Error('Peça ao jogador para atualizar a Ficha e entrar na conta antes de receber.');
        }
        const dados=conta.exists&&conta.data(),d=dados&&dados.ficha;
        if(d&&d!==ultimoEnvio)await chega(d);
        if(atual!==user)throw Error('A conta mudou.');
        const banco=JSON.parse(JSON.stringify(bridge.get()));
        const x=banco.fichas[fid];
        if(cod!==banco.social?.cod||!x||x.npc)throw Error('Escolha uma ficha de personagem da sua conta.');
        x.l||={};x.l[tipo]||=[];
        const mensagem=alterar(x,banco,destino?null:outro.data());
        x.invRev={...x.invRev,[tipo]:(Number(x.invRev?.[tipo])||0)+1};
        x.atualizado=Math.max(Date.now(),(+x.atualizado||0)+1);
        const ficha=escreve(tx,dono,dados,banco);
        if(destino)tx.set(carta,{...mensagem,de:cod,id:carta.id,quando:Date.now()});
        else tx.delete(carta);
        return ficha;
      });
      if(atual===user){
        receber(resultado);
        window.Desfazer?.limpar(fid);
        const x=bridge.get().fichas[fid];
        if(x?.vis)window.Amigos?.mudou(x);
      }
    });
    fila=envio.catch(()=>{});
    return envio;
  }
  /* envio marcado; se a rede falhar no meio, tenta de novo sozinho (5 s, 15 s, 45 s, depois a cada 2 min) em vez de esperar a próxima mudança */
  let denovo = 0, espera = 0;
  function tenta() {
    timer = null; const atual = user; clearTimeout(denovo);
    push().then(() => { espera = 0; if (user && user === atual) ouveDoc(); }).catch(e => {
      if (user !== atual || !user || /cheia|permission-denied|invalid-argument/.test(e && e.code)) return;
      espera = Math.min(120000, espera ? espera * 3 : 5000); denovo = setTimeout(tenta, espera);
    });
  }
  const pull = push;
  const run = async f => { working = true; error = ''; emit(); await init(); if (!auth) { working = false; emit(); return; } try { await f(); working = false; emit(); } catch (e) { fail(e); } };

  /* amigos (aba Amigos): o código de amigo fica em donos/{código} (com app:'ficha', para não confundir com os códigos do TCG);
     caixas/{código}/itens: qualquer conta deposita, só o dono lê e apaga. São as mesmas regras do Firestore que o TCG usa. */
  // Clientes antigos apagam qualquer mensagem após ler a caixa social.
  // Reservar uma caixa separada com o mesmo dono protege entregas pendentes.
  const donoItens=cod=>db.collection('donos').doc('I'+cod);
  const caixaItens=cod=>db.collection('caixas').doc('I'+cod).collection('itens');
  let caixaOff=null,itensOff=null,geracao=0;
  async function ouvirItens(cod,g){
    const atual=user,ref=donoItens(cod);
    await db.runTransaction(async tx=>{
      const doc=await tx.get(ref);
      if(!doc.exists)tx.set(ref,{uid:atual.uid,criado:Date.now(),app:'ficha-itens'});
      else if(doc.data().uid!==atual.uid||doc.data().app!=='ficha-itens')throw Error('Caixa indisponível');
    });
    if(user!==atual||geracao!==g)return;
    itensOff=caixaItens(cod).onSnapshot(snap=>{
      if(user!==atual||geracao!==g)return;
      for(const ch of snap.docChanges()){
        const d=ch.doc.data();
        if(d?.id===ch.doc.id)Entrega.observar(cod,ch.doc.id,ch.type==='removed'?null:d);
      }
    },()=>Entrega.indisponivel());
  }
  const social = {
    movimentar,
    pronto: () => !!(user && db),
    async registrar(cod) {
      const d = db.collection('donos').doc(cod), s0 = await d.get();
      if (!s0.exists) { await d.set({ uid: user.uid, criado: Date.now(), app: 'ficha' }); return true; }
      return s0.data().uid === user.uid;
    },
    async existe(cod) { const s0 = await db.collection('donos').doc(cod).get(); return s0.exists && s0.data().app === 'ficha'; },
    enviar: (cod, item) => db.collection('caixas').doc(cod).collection('itens').add(Object.assign({}, item, { quando: Date.now() })),
    ouvir(cod, fn, erro) {
      social.parar();
      const g=geracao;
      ouvirItens(cod,g).catch(()=>{if(g===geracao)Entrega.indisponivel();});
      caixaOff = db.collection('caixas').doc(cod).collection('itens').onSnapshot(snap => {
        snap.docChanges().forEach(ch => {
          const msg=ch.doc.data();
          if (ch.type !== 'added') return; try { fn(ch.doc.data()); } catch (e) { /* item ruim */ } ch.doc.ref.delete().catch(() => {}); });
      }, e => { if (erro) erro(e); });
    },
    parar() { geracao++; if(itensOff){itensOff();itensOff=null;} Entrega.limpar(); if (caixaOff) { caixaOff(); caixaOff = null; } }
  };

  /* papel de parede: num documento à parte (users/{uid}/fichaWall/img), para não pesar o documento principal */
  const wall = {
    async salvar(dataUrl) { if (!user || !db) return; await db.collection('users').doc(user.uid).collection('fichaWall').doc('img').set({ d: dataUrl || '', at: Date.now() }); },
    async ler() { if (!user || !db) return null; const s = await db.collection('users').doc(user.uid).collection('fichaWall').doc('img').get(); return s.exists ? s.data().d || null : null; }
  };
  /* iniciativa do mapa (0.22.0): a extensão do Owlbear grava em users/{uid}/fichaWall/combate {d, at} e lê os pedidos em
     users/{uid}/fichaWall/combateCmd {l:[pedidos]}. Documentos pequenos, para não baixar as fichas a cada turno. Se as regras não
     deixarem, os dois lados usam os campos `combate` e `combateCmd` do documento principal. */
  let combCb = null, combOff = null, combUlt = '';
  const chegaCombate = d => { if (d === combUlt) return; combUlt = d; if (combCb) combCb(d); };
  const sala = n => ref().collection('fichaWall').doc(n);
  function ouveCombate(u) { if (combOff) { combOff(); combOff = null; } combUlt = ''; if (!u) return; try { combOff = sala('combate').onSnapshot(s => { if (s.exists && s.data().d) chegaCombate(s.data().d); }, () => { combOff = null; }); } catch (e) { combOff = null; } }
  async function mandaCombate(cmd) {
    if (!user || !db || navigator.onLine === false) throw new Error('sem conta');
    const c = { cid: Math.random().toString(36).slice(2, 10), ...cmd, at: Date.now() }, junta = l => [...(Array.isArray(l) ? l : []).filter(x => c.at - x.at < 90000), c].slice(-40);
    try { await db.runTransaction(async tx => { const d = sala('combateCmd'), s = await tx.get(d); tx.set(d, { l: junta(s.exists && s.data().l) }); }); }
    catch (e) { if (e.code !== 'permission-denied') throw e; await db.runTransaction(async tx => { const s = await tx.get(ref()); tx.set(ref(), { combateCmd: junta(s.exists && s.data().combateCmd) }, { merge: true }); }); }
  }
  window.Conta = {
    combate: { ouve: f => { combCb = f; }, manda: mandaCombate },
    wall,
    cfg: { apiKey: FIREBASE.apiKey, projectId: FIREBASE.projectId },
    social,
    configured: () => !!FIREBASE,
    pronto: () => pronto, ligada: () => !!auth,
    user: () => user, error: () => error, working: () => working, synced: () => synced, espaco: () => espaco,
    label: () => user ? (user.email || 'Conta') : '',
    subscribe: f => subs.push(f),
    bind: b => { bridge = b; if (navigator.onLine !== false) init(); else addEventListener('online', () => init(), { once: true }); },
    touch: () => { if (!user) return; clearTimeout(timer); clearTimeout(denovo); espera = 0; timer = setTimeout(tenta, 1500); },
    sync: () => run(pull),
    email: (mail, pass, create) => run(() => create ? auth.createUserWithEmailAndPassword(mail, pass) : auth.signInWithEmailAndPassword(mail, pass)),
    reset: mail => run(async () => { await auth.sendPasswordResetEmail(mail); error = 'Enviei um e-mail para redefinir a senha.'; }),
    out: () => run(() => auth.signOut())
  };
  // ao voltar a internet, manda o que mudou enquanto estava sem
  addEventListener('online', () => { if (user) tenta(); });
})();
