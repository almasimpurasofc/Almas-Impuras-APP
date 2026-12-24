/* Almas Impuras · Ficha — Background Runner (Android): com o app fechado, confere a caixa de entrada a cada ~15 minutos
   e mostra notificação dos pedidos de amizade, mensagens e coisas da mesa. Não apaga nada: o app lê e apaga quando abrir.
   O app manda a configuração pelo evento "config" (Amigos.runner em src/amigos.js):
     {k: chave da web do Firebase, p: projeto, rt: sessão da conta (refresh token), cod: código de amigo, av: avisos desligados}
   Copiado para www/runners/ pelo build.py. Sem DOM aqui: só fetch, CapacitorKV e CapacitorNotifications. */
addEventListener('config', (resolve, reject, args) => {
  try {
    const d = args || {};
    if (d.cod && d.rt) CapacitorKV.set('cfg', JSON.stringify(d)); else CapacitorKV.remove('cfg');
    resolve();
  } catch (e) { resolve(); }
});

const ler = k => { try { const r = CapacitorKV.get(k); const v = r && (typeof r === 'string' ? r : r.value); return v ? JSON.parse(v) : null; } catch (e) { return null; } };

function texto(f, cfg, vez) {
  const s = k => { const x = f[k]; return x ? (x.stringValue != null ? x.stringValue : x.integerValue != null ? String(x.integerValue) : x.doubleValue != null ? String(x.doubleValue) : '') : ''; };
  const av = cfg.av || {}, on = c => av[c] !== false, nome = s('nome') || 'Um amigo', t = s('t'), op = s('op');
  if (t === 'pedido') return on('am') ? `${nome} quer ser seu amigo.` : '';
  if (t === 'aceito') return on('am') ? `${nome} aceitou o seu pedido de amizade.` : '';
  if (t === 'msg') return on('msg') ? `${nome}: ${s('txt').slice(0, 140)}` : '';
  if (t === 'sala') return on('sala') ? `${nome} chama você para o mapa “${s('mn') || 'Sala'}”.` : '';
  if (t !== 'mesa') return '';
  if (op === 'convite') return on('conv') ? `${nome} convidou você para a mesa “${s('mn') || 'Mesa'}”.` : '';
  if (op === 'fala') return s('k') === 'chat' && on('chat') ? `💬 ${nome}: ${s('txt').slice(0, 140)}` : '';
  if (op === 'presente') { const po = s('po'); return on('pres') ? `🎁 ${nome} mandou um presente na mesa${po && po !== '0' ? ': ' + po + ' PO' : ''}.` : ''; }
  if (op === 'teste') return on('mesa') ? `🎲 ${nome} pede um teste de ${s('tn') || 'd20'}${s('sec') === '1' ? ' (secreto)' : s('cd') && s('cd') !== '0' ? ' (CD ' + s('cd') + ')' : ''}.` : '';
  if (op === 'resultado') return on('mesa') ? `🎲 ${nome} rolou o teste: ${s('total')}.` : '';
  if (op === 'presenca') return on('mesa') ? `📅 ${nome}: ${({ vou: 'vou', talvez: 'talvez', nao: 'não vou' })[s('s')] || ''} na sessão.` : '';
  if (op === 'aceita') return on('mesa') ? `${nome} entrou na sua mesa.` : '';
  if (op === 'sai') return on('mesa') ? `${nome} saiu da sua mesa.` : '';
  if (op === 'tirar') return on('mural') ? (s('fim') ? `${nome} encerrou a mesa.` : `Você saiu de uma mesa de ${nome}.`) : '';
  if (op === 'estado') {
    if (s('aviso')) return on('mural') ? s('aviso').slice(0, 160) : '';
    // é a sua vez no combate? (avisa uma vez por rodada/vez)
    try {
      const e = JSON.parse(s('e') || '{}'), ini = e.ini, it = ini && ini.lista && ini.lista[ini.vez];
      if (it && String(it.ref || '').indexOf('j:' + cfg.cod + ':') === 0 && on('vez')) {
        const chave = s('mid') + ':' + ini.rod + ':' + ini.vez;
        if (vez[s('mid')] !== chave) { vez[s('mid')] = chave; return `⚔️ ${e.nome || 'Mesa'}: é a sua vez!`; }
      }
    } catch (x) { /* estado ilegível */ }
  }
  return '';
}

addEventListener('conferir', async (resolve) => {
  try {
    const cfg = ler('cfg'); if (!cfg || !cfg.rt || !cfg.cod) { resolve(); return; }
    const tk = await fetch('https://securetoken.googleapis.com/v1/token?key=' + cfg.k, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(cfg.rt)
    });
    if (!tk.ok) { resolve(); return; }
    const tj = await tk.json();
    if (tj.refresh_token && tj.refresh_token !== cfg.rt) { cfg.rt = tj.refresh_token; CapacitorKV.set('cfg', JSON.stringify(cfg)); }
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${cfg.p}/databases/(default)/documents/caixas/${cfg.cod}/itens?pageSize=80`,
      { headers: { Authorization: 'Bearer ' + tj.id_token } });
    if (!r.ok) { resolve(); return; }
    const j = await r.json(), visto = ler('visto') || [], vez = ler('vez') || {}, novos = [];
    (j.documents || []).sort((a, b) => String(a.createTime).localeCompare(String(b.createTime))).forEach(doc => {
      const id = String(doc.name || '').split('/').pop(); if (!id || visto.indexOf(id) >= 0) return;
      visto.push(id); const tx = texto(doc.fields || {}, cfg, vez); if (tx) novos.push(tx);
    });
    CapacitorKV.set('visto', JSON.stringify(visto.slice(-300))); CapacitorKV.set('vez', JSON.stringify(vez));
    const L = novos.slice(0, 5); if (novos.length > 5) L.push(`E mais ${novos.length - 5} avisos. Abra o app para ver.`);
    if (L.length) CapacitorNotifications.schedule(L.map(b => ({ id: 1 + Math.floor(Math.random() * 2e9), title: 'Almas Impuras · Ficha', body: b, smallIcon: 'ic_stat_ficha', autoCancel: true })));
    resolve();
  } catch (e) { resolve(); }
});
