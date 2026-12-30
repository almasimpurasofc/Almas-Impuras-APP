/* Socorro (0.50.0.1): roda num <script> à parte, depois do app. Se um erro parou o app antes da abertura, ninguém fica preso em
   "Abrindo o grimório": mostra o que fazer e oferece a versão nova. Não pode usar nada do resto do código nem mexer nas fichas. */
(function () {
  if (window.Abertura) return;
  var tela = document.getElementById('abertura'), REL = 'https://github.com/almasimpurasofc/Almas-Impuras-APP/releases/latest/download/', pc = window.almasApp, cap = window.Capacitor;
  var nativo = pc || cap && cap.isNativePlatform && cap.isNativePlatform();
  if (!tela) return;
  tela.classList.add('pronta', 'socorro');
  tela.querySelector('.ab-status').textContent = 'O app encontrou um erro ao abrir';
  tela.querySelector('.ab-botoes').innerHTML = (nativo ? '<button type="button" class="btn main" id="socbaixa">Baixar a versão mais nova</button>' : '') + '<button type="button" class="btn ' + (nativo ? 'o' : 'main') + '" id="socdenovo">Tentar de novo</button><small>Suas fichas continuam salvas neste aparelho. ' + (nativo ? 'Instale o novo por cima, sem desinstalar o app.' : 'Não limpe os dados do navegador.') + '</small>';
  var b = document.getElementById('socbaixa'); if (b) b.onclick = function () { if (pc) pc.abrir(REL + 'Almas-Impuras-Ficha-Setup.exe'); else location.href = REL + 'Almas-Impuras-Ficha.apk'; };
  document.getElementById('socdenovo').onclick = function () {
    var vai = function () { location.reload(); }; setTimeout(vai, 3000);
    if (!nativo && window.caches) caches.keys().then(function (k) { return Promise.all(k.map(function (x) { return caches.delete(x); })); }).then(vai, vai); else vai();
  };
  /* no site, a página quebrada pode ser só a guardada: se já há outra publicada, recarrega uma vez */
  if (!nativo && window.fetch) fetch('versao.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (v) {
    var meu = ''; try { meu = BUILD; } catch (e) { /* nem o começo do app rodou */ }
    if (v && v.build && v.build !== meu && sessionStorage.getItem('ficha:socorro') !== v.build) { sessionStorage.setItem('ficha:socorro', v.build); location.reload(); }
  }).catch(function () {});
})();
