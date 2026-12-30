/* Usar um talento, uma Artimanha ou uma ação de combate (0.50.0, pedido do dono: ícone e animação no uso dos talentos).
   Textos, contas e desenhos vêm de tecnicas.js, GERADO da extensão: a animação é a mesma do mapa. Nada rola sozinho.
   Uso.tem(n)          a ficha sabe usar esse nome
   Uso.palco(n)        o quadro com o token, o botão Usar e o lembrete já com as contas ('' se não é dos nossos)
   Uso.liga(raiz)      põe o token e os toques em cada quadro de `raiz`
   Uso.abrir(n)        janela com o quadro e o texto do livro
   Uso.lista()         as Artimanhas escolhidas pelo personagem */
window.Uso = (function () {
  /* na extensão o talento Disparo Preciso leva "(talento)" no nome, porque o Foco de Caça é igual */
  const chave = (n, foco) => n === 'Disparo Preciso' ? foco ? '' : Tecnicas.TALENTO_PRECISO : n, tem = n => !!Tecnicas.tecnica(chave(n));
  const cls = () => S.cls.filter(c => c && c.n && nu(c.l) > 0).map(c => c.n + ' ' + Math.floor(nu(c.l))).join(' / ');
  const ctx = () => Tecnicas.contexto({ app: { cls: cls(), dados: { bba: bs('bc', 0) } } }, em('int'));
  const texto = n => { const t = Tecnicas.tecnica(chave(n)); return t ? t.d(ctx()) : ''; };
  const dura = n => { const t = Tecnicas.tecnica(chave(n)); return t && t.dur ? t.dur(ctx()) : 0; };
  const lista = () => { const g = window.Usos && Usos.aprendidas().find(g => g.id === 'artimanhas'); return g ? [...g.ativos] : []; };
  const soVe = () => typeof VER !== 'undefined' && VER && !VER.ed;

  function palco(n) {
    if (!tem(n)) return '';
    const r = dura(n), at = n === 'Ataque Total';
    return `<div class="us-q" data-usarn="${esc(n)}"><div class="us-p"><canvas class="us-t" width="320" height="320"></canvas><canvas class="us-v"></canvas></div>
      <p class="us-l">${esc(texto(n))}</p>
      <button type="button" class="btn main lg" data-usar>${at ? 'Montar o Ataque Total' : soVe() ? 'Ver a animação' : r ? `Usar · ${r} rodada${r > 1 ? 's' : ''}` : 'Usar'}</button></div>`;
  }

  /* um programa por técnica no mesmo quadro; o contexto some junto com a janela */
  function pintor(cv) {
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false }); if (!gl) return null;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    let vez = 0;
    return function toca(n) {
      const [ms, cor, corpo] = Tecnicas.vfx.corpos[chave(n)], pg = gl.createProgram();
      const sh = (t, f) => { const x = gl.createShader(t); gl.shaderSource(x, f); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(n + ': ' + gl.getShaderInfoLog(x)); gl.attachShader(pg, x); };
      sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
      sh(gl.FRAGMENT_SHADER, 'precision highp float;\nfloat saturate(float x){return clamp(x,0.,1.);}\nvec3 saturate(vec3 x){return clamp(x,0.,1.);}\nfloat ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\n'
        + Tecnicas.vfx.molde.replace('@T', () => (ms / 1000).toFixed(3)).replace('@C', () => corpo) + '\nvoid main(){gl_FragColor=pinta(vec2(gl_FragCoord.x,lado-gl_FragCoord.y));}');
      gl.linkProgram(pg); gl.useProgram(pg);
      const N = Math.round(Math.min(640, cv.clientWidth * Math.min(2, devicePixelRatio || 1))) || 320; if (cv.width !== N) cv.width = cv.height = N; gl.viewport(0, 0, N, N);
      const u = k => gl.getUniformLocation(pg, k), pig = cor || (window.EFC_VFX && (EFC_VFX.cores[S.f.mana] || EFC_VFX.cores.Neutro) || [[1, .8, .4]])[0];
      gl.uniform1f(u('lado'), N); gl.uniform1f(u('budget'), 8); gl.uniform3f(u('pigmento'), pig[0], pig[1], pig[2]);
      const eu = ++vez, t0 = performance.now(), parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
      const quadro = p => { gl.uniform1f(u('prog'), p); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      if (parado) { quadro(.5); return; }
      const passo = t => { if (eu !== vez || !cv.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / ms)); quadro(p); if (p < 1) requestAnimationFrame(passo); else gl.deleteProgram(pg); };
      requestAnimationFrame(passo);
    };
  }

  function usa(q, n) {
    if (q._toca) try { q._toca(n); } catch (e) { console.warn(e); }
    if (soVe()) return;
    const r = dura(n); if (!r) return;
    const s = S.ss || (S.ss = {}), nome = n; s.mag = (s.mag || []).filter(m => m.n !== nome); s.mag.push({ n: nome, r });
    save(); upd(); if (window.Sessao && Sessao.aberto()) Sessao.render(); tt(`${n}: marcado por ${r} rodada${r > 1 ? 's' : ''}.`);
  }
  function liga(raiz) {
    raiz.querySelectorAll('.us-q').forEach(q => {
      const n = q.dataset.usarn, v = q.querySelector('.us-v'), t = q.querySelector('.us-t');
      q._toca = pintor(v);
      Token.imagem(320).then(im => { if (t.isConnected) t.getContext('2d').drawImage(im, 0, 0, 320, 320); }).catch(() => { });
      q.addEventListener('click', e => {
        if (e.target.closest('[data-usar]')) { if (n === 'Ataque Total' && !soVe()) { usa(q, n); setTimeout(() => { if (q.isConnected) AtaqueTotal.abrir(); }, 900); } else usa(q, n); }
        else if (e.target.closest('.us-p') && q._toca) q._toca(n);   // tocar no token só repete a animação
      });
    });
  }
  function abrir(n) {
    if (!tem(n)) return;
    const c = Tecnicas.tecnica(chave(n)).c, tx = Usos.explica(n);
    const m = modal(`<div class="mg-cab us-cab">${HabIco.um(n)}<h2 class="titulo">${esc(n)}</h2></div><p class="nt c">${esc({ Assassino: 'Artimanha · Assassino', Combate: 'Ação de combate' }[c] || c)}</p>${palco(n)}${tx ? `<div class="us-x">${esc(tx)}</div>` : ''}<button class="btn o lg" data-fecha>Fechar</button>`);
    liga(m);
  }
  /* cartões de Artimanhas e de ações de combate para a ficha de jogo */
  const botoes = L => `<div class="us-ls">${L.map(n => `<button type="button" data-usoab="${esc(n)}">${HabIco.um(n)}<span>${esc(n)}</span></button>`).join('')}</div>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-usoab]'); if (b) abrir(b.dataset.usoab); });
  lt();   // a lista de talentos do Sistema foi montada antes dos ícones
  return { tem, palco, liga, abrir, lista, botoes, texto, dura };
})();
