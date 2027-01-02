/* Casais do capítulo de Raças, vivos na criação de personagem (0.53.0). Mesmo motor da abertura (vivo.js): o cenário fica parado, as figuras são uma malha
   presa a ossos (respiração, cabeça, braços, cabelo, pano e asas) e cada rosto pisca no seu tempo. Os pontos do corpo vêm de racas-arte.js (GERADO).
   Racas.um('Meio-Elfo') = mesmo formato de Herois.um. */
window.Racas = (() => {
const ID = { 'Anão': 'anao', 'Demônio': 'demonio', 'Elfo': 'elfo', 'Halfling': 'halfling', 'Humano': 'humano', 'Meio-Demônio': 'meio-demonio', 'Meio-Elfo': 'meio-elfo', 'Meio-Orc': 'meio-orc', 'Orc': 'orc' };
/* ar de cada lugar: brasa, folha, poeira, chuva de luz */
const L = {
  anao: `c+=vec3(1.,.55,.2)*neve(p-cam*1.2,.02,vec2(.8,2.4),4.,.07)*.8*smoothstep(.45,.75,vn(p*.0075+vec2(z*.2,-z*.15)))*(1.-ch*.75);c+=vec3(1.,.5,.15)*.05*(1.-ch)*S(5.,0.)*smoothstep(900.,200.,p.y);`,
  demonio: `c+=vec3(1.,.36,.1)*neve(p-cam*1.3,.021,vec2(1.2,3.),3.,.08)*smoothstep(.45,.75,vn(p*.0075+vec2(z*.2,-z*.15)))*(1.-ch*.75);c+=vec3(1.,.5,.2)*neve(p-cam*1.8,.012,vec2(1.,2.),8.,.05)*.8;c+=vec3(.9,.18,.06)*(1.-ch)*.13*(.5+.5*S(3.,1.))*smoothstep(520.,180.,p.y)*smoothstep(420.,40.,abs(p.x-330.));`,
  elfo: `float fx=smoothstep(.42,.8,vn(vec2((p.x+p.y*.45)*.011,z*.22)))*smoothstep(1050.,80.,p.y);c+=vec3(.85,1.,.75)*fx*.16;c+=vec3(.9,1.,.7)*neve(p-cam*1.3,.016,vec2(.6,1.),5.,.055)*.75*smoothstep(.45,.75,vn(p*.0075+vec2(z*.2,-z*.15)))*(1.-ch*.75);`,
  halfling: `vec4 f1=folha(p-cam*1.3,.0085,vec2(3.,-2.4),4.);c=mix(c,mix(vec3(.98,.86,.5),vec3(1.,.97,.86),f1.y)*f1.z,f1.x*.8*(1.-ch*.7));c=mix(c,vec3(1.,.98,.9),(1.-ch)*.14*nevoa(p*vec2(.003,.006),vec2(-1.2,0.))*smoothstep(520.,60.,p.y));`,
  humano: `c=mix(c,vec3(1.,.88,.72),(1.-ch)*.2*nevoa(p*vec2(.0028,.006),vec2(-1.4,0.))*smoothstep(560.,40.,p.y));c+=vec3(1.,.85,.6)*neve(p-cam*1.2,.016,vec2(1.,.6),4.,.05)*.5*smoothstep(.45,.75,vn(p*.0075+vec2(z*.2,-z*.15)))*(1.-ch*.75);`,
  'meio-demonio': `c=mix(c,vec3(.55,.36,.72),smoothstep(780.,1080.,p.y)*smoothstep(.4,.9,nevoa((p-cam)*vec2(.0045,.011),vec2(-2.4,0.)))*.5);c+=vec3(.95,.4,.6)*neve(p-cam*1.3,.018,vec2(.8,1.6),6.,.05)*.7*smoothstep(.45,.75,vn(p*.0075+vec2(z*.2,-z*.15)))*(1.-ch*.75);`,
  'meio-elfo': `vec4 f1=folha(p-cam*1.4,.0078,vec2(3.4,-2.6),4.),f2=folha(p+cam*.6,.0125,vec2(3.,-3.),9.);c=mix(c,mix(vec3(.82,.55,.12),vec3(.98,.84,.35),f2.y)*f2.z,f2.x*(1.-ch));c=mix(c,mix(vec3(.86,.6,.14),vec3(1.,.88,.42),f1.y)*f1.z,f1.x*.9*(1.-ch*.8));`,
  'meio-orc': `c=mix(c,vec3(.93,.76,.54),smoothstep(560.,1080.,p.y)*smoothstep(.42,.9,nevoa((p-cam*1.3)*vec2(.0035,.01),vec2(-4.5,0.)))*.4);c+=vec3(1.,.85,.6)*neve(p-cam*1.5,.017,vec2(-5.,-.5),5.,.05)*.6*smoothstep(.45,.75,vn(p*.0075+vec2(z*.2,-z*.15)))*(1.-ch*.75);`,
  orc: `float ra=pow(abs(sin(z*1.7)*sin(z*4.3+1.)),26.);c+=vec3(.75,.9,.7)*(1.-ch)*ra*.4*smoothstep(520.,40.,p.y);c=mix(c,vec3(.72,.78,.66),smoothstep(700.,1080.,p.y)*smoothstep(.42,.9,nevoa((p-cam*1.2)*vec2(.004,.01),vec2(-3.,0.)))*.32);c+=vec3(.7,.8,.7)*step(.62,h2(vec2(floor((p.x+p.y*.14)*.16),7.)))*smoothstep(.93,1.,fract(h2(vec2(floor((p.x+p.y*.14)*.16),3.))+p.y*.0026-z*9.))*.16;`
};
const V = { demonio: .8, anao: .55, elfo: .9, halfling: 1.05, humano: .75, 'meio-demonio': .85, 'meio-elfo': 1.25, 'meio-orc': 1.1, orc: 1 };
const um = nome => {
  const id = ID[nome], A = id && RACAS_ARTE[id]; if (!A) return null; const M = Vivo.M, px = q => `${Math.round(q)}%`;
  /* a cabeça só puxa o pescoço, aos poucos: dos ombros para baixo nada gira com ela */
  const zona = f => { const [cx, cy, rx, ry] = f.c, s = M.sua, k = v => s(Math.max(0, Math.min(1, v))), b = f.n[1] - 2, a = cy + ry * .7, lg = id === 'demonio' ? 3.7 : 2.3; return (x, y) => { const d = Math.abs(x - cx) / rx, l = y < cy ? lg : lg + (1.7 - lg) * Math.min(1, (y - cy) / (a - cy)); return k((b - y) / Math.max(12, b - a)) * k((l - d) / .6); }; };
  const pousa = (f, s) => { const [cx, cy, rx, ry] = f.c, e = f.m.filter(([o]) => o === 't').map(([, l]) => l[l.length - 1][1]); if (!e.length || Math.max(...e) > f.n[1] + 90) return null; const u = v => M.sua(Math.max(0, Math.min(1, v))), a = cy + ry * .75, b = Math.min(...e) - 6; return { o: 'tro' + s, k: (x, y) => .96 * u((y - a) / Math.max(20, b - a)) * u((3.8 - Math.abs(x - cx) / rx) / .7) }; };
  const vira = (c, s) => ({ cab: 'cab' + s, c: [c[0], c[1]], r: [c[2], c[3]], zona: null, x: t => 1.9 * M.pose(t, 4.6 + s * .7, s * 4 + 2, 1), y: t => .8 * M.pose(t, 6 + s, s * 4 + 9, 1.2) });
  return { id: 'r-' + id, nome, classe: '', img: `racas/${id}.webp`, fundo: `racas/${id}-f.webp`, folha: `racas/${id}-c.webp`, palpebra: `racas/${id}-p.webp`, mini: `racas/${id}-t.webp`, atlas: A.at, olhos: A.olhos, topo: A.topo, largura: 760, foco: [432, Math.max(20, A.topo - 130)], pos: '50% ' + px(Math.max(0, (A.topo - 130) / 5)), chao: 980, vento: V[id], solto: 1.1, L: L[id],
    esq(E) {
      A.f.forEach((f, i) => {
        const s = i + 1, q = f.q, n = f.n, fase = i * 1.9, sus = t => M.sen(t * 1.45 + fase);
        f.p.forEach((p, j) => { E.osso(`pe${s}${j}`, '', p[1], p[2]); E.osso(`coxa${s}${j}`, '', p[1], p[0], t => ({ r: .35 * M.ruido(t * .26, s * 7) })); });   // pés firmes no chão
        E.osso('qua' + s, '', [q[0], q[1] + 8], [q[0], q[1] - 14], t => ({ x: 1.6 * M.ruido(t * .26, s * 7), r: .35 * M.ruido(t * .3, s * 5) }));
        E.osso('tro' + s, 'qua' + s, [q[0], q[1] - 14], n, t => ({ r: .55 * M.ruido(t * .31, s * 3), y: -1.7 * sus(t), sx: 1 + .007 * sus(t), sy: 1 + .012 * sus(t) }));
        f.b.forEach((b, j) => { const k = j ? 1 : -1; E.osso(`br${s}${j}`, 'tro' + s, b[0], b[1], t => ({ r: k * .55 * sus(t - .25) + .5 * M.ruido(t * .33, s * 11 + j) })); E.osso(`ma${s}${j}`, `br${s}${j}`, b[1], b[2], t => ({ r: .8 * M.ruido(t * .38, s * 13 + j) })); });
        E.osso('cab' + s, 'tro' + s, n, [f.c[0], f.c[1]], t => ({ r: 1.5 * M.pose(t, 4.6 + s * .7, s * 4 + 2, 1) + .5 * M.ruido(t * .5, s + 3), y: .6 * M.sen(t * 1.45 + fase - .5) }));
        /* mechas em camadas próprias (mechas.py): atrás e na frente do corpo, com o mesmo balanço */
        (f.m || []).forEach(([o, h], j) => E.corda(`${o === 'f' ? 'f' : 't'}${s}${j}x`, (o === 'T' ? 'tro' : 'cab') + s, h, { a: [2.2, 3.2, 4, 4.6][Math.min(3, h.length - 1)], s: j * 1.3 + s, v: 1.6, l: (h[h.length - 1][0] < f.c[0] ? 2 : -1.7) * (V[id] > 1 ? 1.1 : .7), d: 1.1, c0: 1 }));
        f.h.forEach((h, j) => E.corda(`h${s}${j}x`, 'cab' + s, h, { a: [3.4, 4.6, 5.6, 6.4][Math.min(3, h.length - 1)] * .9, s: j * 1.3 + s, v: 1.75, l: (h[h.length - 1][0] < f.c[0] ? 2.4 : -2) * (V[id] > 1 ? 1.2 : .7), d: 1.3 }));
        (f.w || []).forEach((h, j) => E.corda(`w${s}${j}x`, 'qua' + s, h, { a: 3.4, s: j + s, v: 1.5, l: 1.2 }));
        (f.a || []).forEach((h, j) => { const k = h[1][0] < h[0][0] ? 1 : -1, bate = t => .55 * M.sen(t * .9 + fase + j * .4) + .45 * M.pulso(t, 7, 1.6, s * 3); E.osso(`as${s}${j}`, 'tro' + s, h[0], h[1], t => ({ r: k * 2.1 * bate(t) })); E.osso(`at${s}${j}`, `as${s}${j}`, h[1], h[2], t => ({ r: k * 2.6 * bate(t - .28) })); });
      });
    },
    pecas: { par: { o: A.f.flatMap((f, i) => { const s = i + 1, c = (p, l) => (l || []).map((_, j) => `${p}${s}${j}x*`); return ['pe', 'coxa', 'br', 'ma'].flatMap(k => [k + s + 0, k + s + 1]).concat('qua' + s, 'tro' + s, c('h', f.h), c('w', f.w), (f.a || []).flatMap((_, j) => [`as${s}${j}`, `at${s}${j}`])); }), olho: 1, e: 2.4, rostos: A.f.map((f, i) => ({ ...vira(f.c, i + 1), zona: zona(f) })) }, ...Object.fromEntries(A.f.flatMap((f, i) => f.m ? ['t', 'f'].map(o => [o + 'r' + (i + 1), { o: ['cab' + (i + 1), ...f.m.flatMap(([l], j) => l.toLowerCase() === o ? [`${o}${i + 1}${j}x*`] : [])], solta: 1, pousa: o === 't' ? pousa(f, i + 1) : null, rostos: [vira(f.c, i + 1)] }]) : [])) } };
};
return { um, ID };
})();
