import{ax as L,ay as O,az as j,I as B,H as V,am as K,af as k,y as w,k as U,n as m,t as J,aA as _,i as $}from"./comum-BrDjmT1s.js";import{A as M,h as H}from"./aura-CbwfGstg.js";const X=[{id:"dv-aqua",n:"Cura Acelerada",k:0,sk:"divina",d:"Gotas e ondas de água que sobem e fecham as feridas."},{id:"dv-ignis",n:"Arma Flamejante",k:1,sk:"divina",d:"Chamas sagradas lambendo a borda e brasas subindo."},{id:"dv-tharion",n:"Escudo Rochoso",k:2,sk:"divina",d:"Placas de pedra girando em volta, com poeira."},{id:"dv-thenebris",n:"Inferioridade",k:3,sk:"divina",d:"Fumaça escura que envolve a mente e escorre para baixo."},{id:"dv-tonitrus",n:"Precisão Elétrica",k:4,sk:"divina",d:"Raios estalando ao redor do personagem."},{id:"dv-tyfa",n:"Passos do Vento",k:5,sk:"divina",d:"Correntes de vento girando nos pés."}],ga=`
uniform float time;
uniform vec2 size;
uniform float k;
uniform vec3 ca;
uniform vec3 cb;
uniform float prog;
uniform float rin;
uniform float opac;

float h11(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * ruido(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }
float linha(vec2 p, vec2 a, vec2 b, float w) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return smoothstep(w, 0.0, length(pa - ba * h)); }

half4 main(float2 coord) {
  vec2 p = coord / size * 2.0 - 1.0;
  float r = length(p), a = atan(p.y, p.x);
  if (r > 1.0) return half4(0);
  bool cont = prog < 0.0;
  float t = cont ? time : prog * 2.0;
  float env = cont ? 1.0 : smoothstep(0.0, 0.12, prog) * smoothstep(1.0, 0.7, prog);
  float u = (r - rin) / max(0.001, 1.0 - rin);     // 0 na borda do token, 1 na borda do efeito
  vec2 dir = p / max(r, 0.001);
  float A = 0.0, m = 0.0;

  if (k < 0.5) {
    /* Aqua: anel de água ondulando, gotas subindo e ondas que se abrem */
    float on = 0.5 + 0.5 * sin(a * 7.0 + t * 2.0) * sin(a * 3.0 - t * 1.3);
    float anel = smoothstep(0.16, 0.0, abs(u - 0.12 - 0.05 * on));
    float caus = pow(ruido(p * 6.0 + vec2(t * 0.6, -t * 0.4)), 3.0) * 2.5 * smoothstep(0.45, 0.0, u);
    float gotas = 0.0;
    for (int i = 0; i < 10; i++) {
      float fi = float(i), vida = fract(t * 0.35 + h11(fi));
      float an = h11(fi + 3.1) * 6.2831853;
      vec2 c0 = vec2(cos(an), sin(an)) * mix(rin, 0.9, h11(fi + 7.0));
      vec2 c = c0 + vec2(0.0, -vida * 0.45);
      vec2 q = (p - c) * vec2(1.0, 0.75);
      gotas += smoothstep(0.035, 0.012, length(q)) * sin(vida * 3.14159);
    }
    float fr = fract(t * 0.4);
    float onda = smoothstep(0.03, 0.0, abs(u - fr)) * (1.0 - fr) * 0.8;
    A = anel * 0.75 + caus * 0.5 + gotas + onda; m = gotas + caus * 0.6 + onda;
  } else if (k < 1.5) {
    /* Ignis: línguas de fogo subindo da borda, brasas */
    float n = fbm(p * 3.2 + vec2(0.0, t * 1.6)) * 0.7 + fbm(dir * 2.0 + vec2(t * 0.3, 0.0)) * 0.3;
    float alto = 0.6 + 0.6 * smoothstep(0.5, -0.9, p.y);            // mais alto em cima
    float lim = (n - 0.12) * 1.5 * alto;
    float chama = step(-0.03, u) * smoothstep(lim, lim - 0.18, u);
    float nucleo = step(-0.03, u) * smoothstep(lim * 0.55, lim * 0.55 - 0.12, u);
    float br = 0.0;
    for (int i = 0; i < 12; i++) {
      float fi = float(i), vida = fract(t * (0.45 + 0.3 * h11(fi)) + h11(fi + 2.0));
      float an = h11(fi + 5.0) * 6.2831853;
      vec2 c = vec2(cos(an), sin(an)) * (rin + 0.05) + vec2(sin(vida * 9.0 + fi) * 0.04, -vida * 0.6);
      br += smoothstep(0.022, 0.0, length(p - c)) * (1.0 - vida);
    }
    A = chama * 0.95 + br; m = nucleo * 0.85 + br;
  } else if (k < 2.5) {
    /* Tharion: placas de pedra girando em volta, com rachaduras e poeira */
    float rot = a + t * 0.35;
    float seg = 7.0;
    float id = floor(rot / 6.2831853 * seg);
    float fa = fract(rot / 6.2831853 * seg);
    float r0 = rin + 0.08 + 0.04 * h11(id);
    float larg = 0.1 + 0.03 * h11(id + 4.0);
    float placa = smoothstep(0.08, 0.14, fa) * smoothstep(0.92, 0.86, fa) * smoothstep(larg, larg - 0.025, abs(r - r0));
    float tex = fbm(vec2(fa * 6.0, r * 14.0) + id * 3.0);
    float racha = smoothstep(0.03, 0.0, abs(tex - 0.5)) * placa;
    float poe = fbm(p * 5.0 + vec2(t * 0.3, t * 0.2)) * smoothstep(0.55, 0.0, u) * 0.35;
    float brilho = smoothstep(0.02, 0.0, abs(r - r0 - larg + 0.015)) * placa;
    A = placa * (0.75 + 0.25 * tex) + poe + brilho * 0.4; m = placa * (1.0 - racha) * (tex - 0.2) * 0.9 + brilho * 0.8;
  } else if (k < 3.5) {
    /* Thenebris: fumaça escura sobre a cabeça e escorrendo para baixo */
    vec2 q = vec2(p.x * 2.4, p.y * 2.0 + t * 0.5);
    float fum = fbm(q + fbm(q + t * 0.2));
    float topo = smoothstep(0.4, -0.6, p.y);                       // mais em cima (a mente)
    float borda = smoothstep(0.55, 0.0, u) * step(-0.05, u);
    float ve = smoothstep(0.25, 0.7, fum) * (borda + topo * smoothstep(1.0, 0.5, r) * 0.8);
    float fio = 0.0;
    for (int i = 0; i < 5; i++) {
      float fi = float(i), x0 = -0.6 + fi * 0.3 + 0.08 * sin(t * 0.7 + fi);
      float y = p.y + 1.0;
      fio += smoothstep(0.035, 0.0, abs(p.x - x0 - 0.06 * sin(y * 6.0 + t * 1.5 + fi))) * smoothstep(rin * 1.05, rin * 1.25, r) * smoothstep(-0.6, 0.6, p.y);
    }
    float olho = 0.0;
    vec2 e1 = vec2(-0.16, -rin - 0.12), e2 = vec2(0.16, -rin - 0.12);
    float pis = step(0.12, fract(t * 0.23));
    olho = (smoothstep(0.03, 0.0, length((p - e1) * vec2(1.0, 2.2))) + smoothstep(0.03, 0.0, length((p - e2) * vec2(1.0, 2.2)))) * pis;
    A = ve * 1.1 + fio * 0.7 + olho; m = olho + smoothstep(0.4, 0.8, fum) * 0.7;
    if (olho > 0.1) m = 0.0;
  } else if (k < 4.5) {
    /* Tonitrus: raios saltando ao redor; cada clarão dura pouco */
    float L = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float tq = floor(t * 7.0 + fi * 0.37);
      float vivo = step(0.45, h11(tq + fi * 11.0));
      float a0 = h11(tq * 1.3 + fi) * 6.2831853, a1 = a0 + 0.6 + h11(tq + fi * 5.0) * 1.2;
      vec2 prev = vec2(cos(a0), sin(a0)) * (rin + 0.04);
      for (int j = 1; j <= 6; j++) {
        float fj = float(j) / 6.0;
        float aj = mix(a0, a1, fj);
        float rj = rin + 0.04 + (h21(vec2(tq + fj * 9.0, fi)) - 0.3) * 0.22 * sin(fj * 3.14159);
        vec2 cur = vec2(cos(aj), sin(aj)) * rj;
        L += (linha(p, prev, cur, 0.016) + linha(p, prev, cur, 0.05) * 0.35) * vivo;
        prev = cur;
      }
    }
    float halo = smoothstep(0.3, 0.0, u) * (0.25 + 0.35 * step(0.6, h11(floor(t * 9.0)))) * step(-0.02, u);
    float fa = step(0.985, h21(floor(p * 40.0) + floor(t * 12.0))) * smoothstep(0.4, 0.0, u);
    A = L + halo + fa; m = L + fa;
  } else {
    /* Tyfã: correntes de vento girando em espiral, mais fortes nos pés, com folhas */
    float sw = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float ph = fract(a / 6.2831853 + t * (0.45 + fi * 0.12) + fi * 0.31 + u * 0.4);
      float rr = rin + 0.08 + fi * 0.09 + 0.03 * sin(a * 2.0 + t + fi);
      sw += smoothstep(0.025, 0.0, abs(r - rr)) * smoothstep(0.0, 0.3, ph) * smoothstep(0.65, 0.3, ph);
    }
    float pes = 0.55 + 0.45 * smoothstep(-0.3, 0.7, p.y);
    float fol = 0.0;
    for (int i = 0; i < 5; i++) {
      float fi = float(i), an = t * (1.4 + 0.3 * fi) + h11(fi) * 6.28;
      vec2 c = vec2(cos(an), sin(an) * 0.85) * (rin + 0.14 + 0.08 * h11(fi + 2.0));
      vec2 q = p - c; float ca2 = cos(an * 2.0), sa = sin(an * 2.0);
      q = vec2(q.x * ca2 - q.y * sa, q.x * sa + q.y * ca2);
      fol += smoothstep(0.03, 0.022, length(q * vec2(1.0, 2.4)));
    }
    float bruma = fbm(dir * 2.5 + vec2(-t * 1.5, u * 3.0)) * smoothstep(0.5, 0.0, u) * 0.3;
    A = (sw * 0.85 + bruma) * pes + fol; m = sw * 0.6 + fol;
  }
  A = clamp(A * env * opac * step(rin * 0.9, r) * smoothstep(1.0, 0.86, r), 0.0, 1.0);
  vec3 col = mix(ca, cb, clamp(m, 0.0, 1.0));
  return half4(col * A, A);
}
`,W=[{id:"projetil",n:"Projétil",d:"Uma esfera voa até o alvo e estoura."},{id:"raio",n:"Raio / feixe",d:"Um feixe reto liga você ao alvo.",cont:"Feixes em volta"},{id:"relampago",n:"Relâmpago",d:"Uma descarga em ziguezague.",cont:"Descargas elétricas"},{id:"explosao",n:"Explosão",d:"Bola que cresce e se desfaz."},{id:"chamas",n:"Chamas",d:"Labaredas que sobem.",cont:"Labaredas"},{id:"cristal",n:"Cristais",d:"Cristal que cresce e prende.",cont:"Cristais"},{id:"nevoa",n:"Névoa",d:"Nuvem que se espalha.",cont:"Névoa"},{id:"chuva",n:"Chuva",d:"Gotas que caem do alto.",cont:"Chuva"},{id:"coluna",n:"Coluna de luz",d:"Um pilar desce do alto.",cont:"Coluna de luz"},{id:"espinhos",n:"Espinhos",d:"Pontas que brotam em volta.",cont:"Espinhos"},{id:"correntes",n:"Correntes",d:"Correntes que prendem.",cont:"Correntes"},{id:"garras",n:"Garras",d:"Três rasgos na diagonal."},{id:"laminas",n:"Lâminas",d:"Adagas girando em volta.",cont:"Lâminas girando"},{id:"orbes",n:"Orbes",d:"Esferas em órbita.",cont:"Orbes em órbita"},{id:"mente",n:"Mente / ilusão",d:"Um olho e ondas hipnóticas.",cont:"Ondas hipnóticas"},{id:"petalas",n:"Folhas e pétalas",d:"Pétalas no vento.",cont:"Pétalas no vento"}].map(a=>({...a,k:0,sk:"cr-"+a.id})),ha=B+"/efx",D=[{id:"cura",n:"Cura",k:0,d:"Brilho que sobe e fecha as feridas."},{id:"escudo",n:"Escudo / barreira",k:1,d:"Cúpula de placas em volta do personagem."},{id:"forca",n:"Fortalecimento",k:2,d:"Símbolos subindo."},{id:"fraco",n:"Enfraquecimento",k:3,d:"Símbolos descendo, sombra."},{id:"tele",n:"Teletransporte / portal",k:4,d:"Redemoinho que puxa para dentro."},{id:"invoca",n:"Invocação",k:5,d:"Círculo de runas no chão."},{id:"transf",n:"Transformação",k:6,d:"Anel de garras girando."},{id:"impacto",n:"Impacto / ataque mágico",k:7,d:"Onda de choque e faíscas."},{id:"arma",n:"Arma encantada",k:8,d:"Arco de energia girando em volta."}],P=a=>D.find(o=>o.id===a)||X.find(o=>o.id===a)||W.find(o=>o.id===a)||D[7],q=a=>P(a).sk||"efx",e=(a,o,r,t,i)=>({n:a,k:o,el:r,cont:!!t,c:i}),Q=["Ataque Poderoso","Arma Consagrada","Lâmina Arcana"],Y=[{...e("Absorção Sanguínea","cura","Água",0,"Magia"),pm:7,r:0,d:"Instantânea"},{...e("Ajudante de Terra","invoca","Terra",1,"Magia"),pm:5,r:100,d:"10 minutos"},{...e("Aprimorar Carisma","forca","Trevas",1,"Magia"),pm:6,r:600,d:"1 hora"},{...e("Aprimorar Constituição","forca","Trevas",1,"Magia"),pm:6,r:600,d:"1 hora"},{...e("Aprimorar Destreza","forca","Trevas",1,"Magia"),pm:6,r:600,d:"1 hora"},{...e("Aprimorar Força","forca","Trevas",1,"Magia"),pm:6,r:600,d:"1 hora"},{...e("Aprimorar Inteligência","forca","Trevas",1,"Magia"),pm:6,r:600,d:"1 hora"},{...e("Aprimorar Sabedoria","forca","Trevas",1,"Magia"),pm:6,r:600,d:"1 hora"},{...e("Armadura de Terra","escudo","Terra",1,"Magia"),pm:7,r:600,d:"1 hora"},{...e("Arremessar Rocha","impacto","Terra",0,"Magia"),pm:7,r:0,d:"Instantânea"},{...e("Ataque Guiado","forca","Trevas",1,"Magia"),pm:6,r:1,d:"1 rodada"},{...e("Bênção de Aqua","cura","Água",0,"Magia"),pm:6,r:0,d:"Instantânea"},{...e("Cacos de Gelo","impacto","Água",0,"Magia"),pm:5,r:0,d:"Instantânea"},{...e("Casca Rochosa","escudo","Terra",1,"Magia"),pm:5,r:600,d:"1 hora"},{...e("Chão Escorregadio","fraco","Água",1,"Magia"),pm:7,r:10,d:"Concentração, 1 minuto"},{...e("Confundir Mente","fraco","Trevas",1,"Magia"),pm:6,r:3,d:"Concentração, 3 rodadas"},{...e("Dança das Lâminas","arma","Terra",1,"Magia"),pm:7,r:10,d:"Concentração, até 1 minuto"},{...e("Deteriorar Ferimento","fraco","Água",1,"Magia"),pm:7,r:1,d:"1 rodada"},{...e("Espírito da Sorte","forca","Luz",1,"Magia"),pm:6,r:10,d:"Concentração, 1 minuto"},{...e("Duplicatas de Sombra","invoca","Trevas",1,"Magia"),pm:6,r:10,d:"1 minuto"},{...e("Envolver Elemento I","arma","",1,"Magia"),pm:5,r:600,d:"1 hora"},{...e("Envolver Elemento II","arma","",1,"Magia"),pm:8,r:600,d:"1 hora"},{...e("Equinócio","invoca","Luz",1,"Magia"),pm:7,r:10,d:"Concentração, 1 minuto"},{...e("Escudo Pétreo","escudo","Terra",1,"Magia"),pm:6,r:1,d:"1 rodada"},{...e("Espelho Negro","tele","Trevas",0,"Magia"),pm:6,r:0,d:"Instantânea"},{...e("Estouro Flamejante","impacto","Fogo",0,"Magia"),pm:7,r:0,d:"Instantânea"},{...e("Estouro Gélido","impacto","Água",1,"Magia"),pm:8,r:10,d:"Concentração, 1 minuto"},{...e("Explosão Distorcida","impacto","Trevas",1,"Magia"),pm:6,r:10,d:"Concentração, 1 minuto"},{...e("Explosão Ígnea","impacto","Fogo",0,"Magia"),pm:7,r:0,d:"Instantânea"},{...e("Fado","forca","Luz",1,"Magia"),pm:8,r:10,d:"1 minuto"},{...e("Fissura I","impacto","Terra",1,"Magia"),pm:6,r:1,d:"1 rodada"},{...e("Fissura II","impacto","Terra",1,"Magia"),pm:9,r:1,d:"1 rodada"},{...e("Flecha de Sangue","impacto","Água",0,"Magia"),pm:6,r:0,d:"instantânea"},{...e("Flecha Gélida","impacto","Água",0,"Magia"),pm:5,r:0,d:"Instantânea"},{...e("Fissura no Ar","impacto","Ar",0,"Magia"),pm:5,r:0,d:"Instantânea"},{...e("Golpe Elétrico","impacto","Eletricidade",0,"Magia"),pm:7,r:0,d:"Instantânea"},{...e("Golpe Veloz","arma","Eletricidade",1,"Magia"),pm:5,r:3,d:"3 rodadas ou até atingir uma criatura com um ataque bem-sucedido"},{...e("Invocar Espírito da Natureza I","invoca","",1,"Magia"),pm:10,r:600,d:"Concentração, até 1 hora"},{...e("Lanças de Terra","impacto","Terra",0,"Magia"),pm:6,r:0,d:"Instantânea"},{...e("Lufada de Vento","impacto","Ar",1,"Magia"),pm:8,r:10,d:"Concentração, 1 minuto"},{...e("Lâmina de Fogo","arma","Fogo",1,"Magia"),pm:8,r:5,d:"5 rodadas"},{...e("Mãos Flamejantes","impacto","Fogo",0,"Magia"),pm:8,r:0,d:"Instantânea"},{...e("Névoa Congelante","impacto","Água",0,"Magia"),pm:6,r:0,d:"Instantânea"},{...e("Nuvem de Neblina","invoca","Água",1,"Magia"),pm:8,r:10,d:"Concentração, até 1 minuto"},{...e("Palma de Thenebris I","impacto","Trevas",0,"Magia"),pm:8,r:0,d:"Instantânea"},{...e("Palma de Thenebris II","impacto","Trevas",0,"Magia"),pm:12,r:0,d:"Instantânea"},{...e("Passo Nebuloso","tele","Trevas",0,"Magia"),pm:5,r:0,d:"Instantânea"},{...e("Passos Leves","forca","Ar",1,"Magia"),pm:5,r:600,d:"1 hora"},{...e("Portal","tele","Trevas",1,"Magia"),pm:8,r:1,d:"1 rodada"},{...e("Portal do Destino","tele","Trevas",0,"Magia"),pm:5,r:0,d:"Instantânea"},{...e("Redirecionar Ataque I","tele","Trevas",0,"Magia"),pm:8,r:0,d:"Instantânea"},{...e("Redirecionar Ataque II","tele","Trevas",0,"Magia"),pm:12,r:0,d:"Instantânea"},{...e("Prancha Telúrica","invoca","Terra",1,"Magia"),pm:12,r:600,d:"1 hora"},{...e("Retorno","impacto","Ar",0,"Magia"),pm:5,r:0,d:"Instantânea"},{...e("Sede Carmesim","cura","Água",0,"Magia"),pm:5,r:0,d:"Instantânea"},{...e("Sombra Guia","forca","Trevas",1,"Magia"),pm:6,r:5,d:"Especial (5 rodadas)"},{...e("Taqat Thenebris I","impacto","Trevas",0,"Magia"),pm:5,r:0,d:"Instantânea"},{...e("Taqat Thenebris II","impacto","Trevas",0,"Magia"),pm:8,r:0,d:"Instantânea"},{...e("Thenebris Hudur","impacto","Trevas",0,"Magia"),pm:7,r:0,d:"Instantânea"},{...e("Transmutação Bestial I","transf","Trevas",1,"Magia"),pm:8,r:10,d:"1 minuto"},{...e("Transmutação Bestial II","transf","Trevas",1,"Magia"),pm:12,r:100,d:"10 minutos"},{...e("Troca de Portais","tele","Trevas",0,"Magia"),pm:5,r:0,d:"Instantânea"},{...e("Volí Tyfónas","impacto","Ar",0,"Magia"),pm:5,r:0,d:"Instantânea"},e("Presa Jurada","fraco","Terra",1,"Caçador"),e("Guardião do Refúgio","escudo","Terra",0,"Caçador"),e("Munições Rúnicas","impacto","",0,"Caçador"),e("Armadilha de Caça","fraco","Terra",0,"Caçador"),e("Isca Elemental","impacto","",0,"Caçador"),e("Armadilha de Graxa Alquímica","fraco","",0,"Caçador"),e("Armadilha de Explosão de Vento","impacto","Ar",0,"Caçador"),e("Dobrador de Essência","invoca","",0,"Elementar"),...L.map(a=>e(a,"invoca","",0,"Elementar")),...O.map(a=>e(a,"impacto","Ar",0,"Caçador")),e("Segredo Espinhoso","impacto","Terra",0,"Discípulo de Gaia"),e("Segredo Perfumado","fraco","Terra",0,"Discípulo de Gaia"),e("Segredo Frondoso","escudo","Terra",0,"Discípulo de Gaia"),e("Segredo Frutífero","cura","Terra",0,"Discípulo de Gaia"),e("Estrategista","tele","Ar",0,"Guerreiro"),e("Resposta Tática","arma","Neutro",0,"Guerreiro"),e("Especialização Marcial","impacto","Neutro",0,"Guerreiro"),e("Surto Elemental","forca","",1,"Elementar"),e("Mente Paciente","forca","Luz",0,"Monge"),e("Resiliência","escudo","Terra",0,"Escudeiro"),e("Ataque Furtivo","impacto","Neutro",0,"Assassino"),e("Estudar Alvo","fraco","Neutro",1,"Assassino"),e("Fúria Incontrolável","transf","Fúria",1,"Berserker"),e("Foco de Caça","fraco","Neutro",0,"Caçador"),e("Ataque com Escudo","impacto","Neutro",0,"Escudeiro"),e("Postura Defensiva","escudo","Neutro",1,"Escudeiro"),{...e("Grito de Guerra","forca","Neutro",1,"Guerreiro"),r:1},e("Guarda Fechada","escudo","Neutro",1,"Guerreiro"),e("Impulso Decisivo","forca","Neutro",0,"Guerreiro"),e("Arma Abençoada","arma","Luz",1,"Paladino"),e("Indulgência e Julgamento","impacto","",0,"Paladino"),e("Cura Acelerada","dv-aqua","Água",1,"Paladino"),e("Arma Flamejante","dv-ignis","Fogo",1,"Paladino"),e("Escudo Rochoso","dv-tharion","Terra",1,"Paladino"),e("Inferioridade","dv-thenebris","Trevas",1,"Paladino"),e("Precisão Elétrica","dv-tonitrus","Eletricidade",1,"Paladino"),e("Passos do Vento","dv-tyfa","Ar",1,"Paladino"),e("Kettō","impacto","Neutro",1,"Samurai"),e("Kiai","impacto","Neutro",0,"Samurai"),e("Sentō no Kata","transf","Neutro",1,"Samurai"),...Object.entries(j).map(([a,o])=>({...e(a,o.k,o.el,o.dur||Q.includes(a),o.c),...o.dur?{r:1}:{}}))],Z=a=>(a=V(a),Y.find(o=>o.n===a)||null),C={Neutro:["#d8b25a","#fff1c4"],Fúria:["#c8283a","#ff9a6a"]};function aa(a,o){const r=a||o&&o[0]||"Neutro";return M[r]?[M[r][1],M[r][2]]:C[r]||C.Neutro}const I=a=>{const[o,r,t]=H(a);return{x:o,y:r,z:t}},oa=(a,o,r,t,i)=>[["k",P(a).k],["ca",I(o[0])],["cb",I(o[1])],["prog",r],["rin",t],["opac",i]].map(([n,u])=>({name:n,value:u})),ba=1700,Aa=`
uniform float time;
uniform vec2 size;
uniform float k;
uniform vec3 ca;
uniform vec3 cb;
uniform float prog;
uniform float rin;
uniform float opac;

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float chevron(vec2 q, float w) { q.x = abs(q.x); return smoothstep(w, 0.0, abs(q.y + q.x * 0.9)) * step(q.x, 0.5); }

half4 main(float2 coord) {
  vec2 p = coord / size * 2.0 - 1.0;
  float r = length(p), a = atan(p.y, p.x), s = a / 6.2831853 + 0.5;
  if (r > 1.0) return half4(0);
  bool cont = prog < 0.0;
  float t = cont ? time : prog * 1.7;
  float env = cont ? 1.0 : smoothstep(0.0, 0.12, prog) * smoothstep(1.0, 0.7, prog);  // entra e sai
  float u = (r - rin) / max(0.001, 1.0 - rin);           // 0 na borda do token
  float A = 0.0, m = 0.0;
  if (k < 0.5) {            // cura: faíscas subindo e brilho que pulsa
    vec2 q = vec2(p.x * 9.0, p.y * 6.0 + t * 4.0);
    float sp = step(0.93, h21(floor(q))) * smoothstep(0.5, 0.1, length(fract(q) - 0.5));
    float gl = smoothstep(0.35, 0.0, abs(u - 0.15)) * (0.6 + 0.4 * sin(t * 5.0));
    A = (sp * step(r, 0.95) + gl) ; m = sp;
  } else if (k < 1.5) {     // escudo: cúpula de hexágonos
    vec2 q = p * 7.0; q.y *= 1.1547; q.x += mod(floor(q.y), 2.0) * 0.5;
    vec2 f = fract(q) - 0.5; float hx = max(abs(f.x) * 1.5 + abs(f.y), abs(f.y) * 2.0);
    float bord = smoothstep(0.08, 0.0, abs(hx - 0.9));
    float casca = smoothstep(0.25, 0.0, abs(u - 0.35)) ;
    float onda = 0.5 + 0.5 * sin(r * 14.0 - t * 4.0);
    A = (bord * 0.8 + 0.25) * smoothstep(0.65, 0.2, u) * step(rin * 0.92, r) + casca * 0.6; m = onda * bord;
  } else if (k < 2.5 || k < 3.5) {   // fortalecimento (sobe) e enfraquecimento (desce)
    float dir = k < 2.5 ? 1.0 : -1.0;
    vec2 q = vec2(p.x * 3.0, p.y * 3.0 + dir * t * 1.6);
    float c = chevron(vec2(fract(q.x) - 0.5, (fract(q.y) - 0.5) * dir), 0.09) * step(0.55, h21(vec2(floor(q.x), 3.0)));
    float gl = smoothstep(0.4, 0.0, u) * (k < 2.5 ? 0.45 : 0.6);
    A = c * smoothstep(1.0, 0.6, r) + gl; m = c;
    if (k > 2.5) m = 0.0;
  } else if (k < 4.5) {     // teletransporte: redemoinho que puxa para dentro
    float sw = sin((s * 5.0 + r * 3.0 + t * 1.5) * 6.2831853);
    float vort = smoothstep(0.3, 1.0, sw) * smoothstep(1.0, 0.3, r);
    float nev = ruido(vec2(s * 12.0, r * 4.0 - t * 2.0)) * smoothstep(1.0, 0.4, r) * 0.6;
    A = vort + nev; m = vort;
  } else if (k < 5.5) {     // invocação: círculo de runas no chão
    float anel1 = smoothstep(0.03, 0.0, abs(r - 0.86)), anel2 = smoothstep(0.025, 0.0, abs(r - 0.7));
    float runa = step(0.5, fract((s + t * 0.06) * 18.0)) * smoothstep(0.06, 0.0, abs(r - 0.78));
    float est = smoothstep(0.03, 0.0, abs(sin((a + t * 0.2) * 3.0) * 0.7 - r * sin(1.0)));
    A = (anel1 + anel2 + runa + est * step(r, 0.7) * 0.7) * (cont ? 1.0 : smoothstep(0.0, 0.4, prog) + 0.2); m = runa;
  } else if (k < 6.5) {     // transformação: garras girando e tremor
    float g = pow(abs(sin((s * 8.0 - t * 0.5) * 3.14159)), 18.0) * smoothstep(0.7, 0.05, u);
    float tr = ruido(vec2(s * 30.0, t * 6.0)) * smoothstep(0.3, 0.0, u) * 0.6;
    A = g + tr; m = g;
  } else if (k < 7.5) {     // impacto: onda de choque e faíscas saindo
    float fr = cont ? fract(t * 0.6) : prog;
    float onda = smoothstep(0.08, 0.0, abs(r - mix(rin, 1.0, fr))) * (1.0 - fr);
    float fa = step(0.8, ruido(vec2(s * 40.0, 1.0))) * smoothstep(0.1, 0.0, abs(r - mix(rin, 0.95, fr * 1.1))) * (1.0 - fr);
    float fl = smoothstep(0.5, 0.0, u) * (1.0 - fr) * 0.8;
    A = onda + fa + fl; m = fa + onda * 0.5;
  } else {                  // arma encantada: arco girando
    float d = fract(s - t * 0.35);
    float arco = smoothstep(0.08, 0.0, abs(u - 0.18)) * smoothstep(0.0, 0.35, d) * step(d, 0.5);
    float rastro = smoothstep(0.2, 0.0, abs(u - 0.18)) * 0.25;
    A = arco + rastro; m = arco;
  }
  float rune = abs(fract(s * 12.0 + t * 0.32) - 0.5);
  float signo = smoothstep(0.043,0.0,abs(abs(u-0.32)+rune*0.48-0.105));
  A += signo*0.45; m += signo*0.65;
  A = clamp(A * env * opac * step(rin * 0.88, r) * smoothstep(1.0, 0.85, r), 0.0, 1.0);
  vec3 col = mix(ca, cb, clamp(m, 0.0, 1.0));
  return half4(col * A, A);
}
`,ea=1.22,ra=1.95;function xa(a,o,r,t,i,n=0,u=""){i.efxv===!1||!(r.efx&&r.efx.length)||r.efx.forEach((c,d)=>{const x=c.criado&&!q(c.k).startsWith("cr-")?ea:1,h=t.r*((c.criado?ra:1.46)+.12*((d+n)%5));a.push({tok:o.id,x:t.cx-h,y:t.cy-h,id:u||`${o.id}:fx:${c.id}`,tipo:"aura",w:2*h,z:.5+d*.1,sksl:q(c.k),uni:oa(c.k,aa(c.el,r.mana),i.qual==="desempenho"?.5:-1,x*t.r/h,Math.max(.42,.88/Math.sqrt(r.efx.length+n)))})})}const l=a=>String(a??"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim(),p=a=>Math.max(0,a),v=[["Aqua","Cura Acelerada","Água","dv-aqua"],["Ignis","Arma Flamejante","Fogo","dv-ignis"],["Tharion","Escudo Rochoso","Terra","dv-tharion"],["Thenebris","Inferioridade","Trevas","dv-thenebris"],["Tonitrus","Precisão Elétrica","Eletricidade","dv-tonitrus"],["Tyfã","Passos do Vento","Ar","dv-tyfa"]],E=[["Tartaruga",a=>`RD ${a}/Físico e RD ${a}/Mágico`],["Falcão",a=>`+${a} nas jogadas de ataque`],["Tigre",a=>`+${2*a} no dano com armas`]],ta={Água:0,Fogo:1,Terra:2,Trevas:3,Eletricidade:4,Ar:5},sa=a=>a.app&&a.app.dv&&a.app.dv.d||[],ia=a=>{const o=v.filter(r=>sa(a).some(t=>l(t)===l(r[0])));return o.length?o:v},F=a=>{const o=a.habCfg&&a.habCfg.dv,r=ia(a),t=o!=null&&o!==""&&v[+o];return t&&r.includes(t)&&t||(r.length<v.length?r[0]:v[ta[(a.mana||[])[0]]??0])},b=a=>a.app&&a.app.dv&&a.app.dv.g||"",na=a=>E[m(a.habCfg&&a.habCfg.kata,0)]||E[0],s=a=>({min:1,rec:"longo",el:"Neutro",dur:()=>0,...a}),g=[s({id:"presa",n:"Presa Jurada",b:"Presa",c:"Caçador",max:a=>1+(a>=4)+(a>=7)+(a>=10),k:"fraco",el:"Terra",cor:"#ecb359",d:"Marque uma criatura. Retire em Efeitos ou na ficha do caçador. Cada nova presa substitui a anterior."}),s({id:"flechas-runicas",n:"Munições Rúnicas",b:"Munições",c:"Caçador",min:3,max:(a,o)=>p(o.sab+Math.floor(a/2)),k:"impacto",el:"",cor:"#95e2bc",d:"Munições com runas da sua mana primordial ou da de um aliado que as toque. Sabedoria (mod.) + metade do nível por Descanso."}),s({id:"armadilhas",n:"Armadilheiro",b:"Armadilhas",c:"Caçador",min:1,max:a=>2+(a>=4)+(a>=7)+(a>=10),k:"fraco",el:"Terra",cor:"#b89157",d:"Armadilhas fabricadas por dia (1 hora cada). CD 10 + mod. de Sabedoria + nível; Dado de Armadilha 1d8 (1d10 no 4º, 2d6 no 7º, 2d8 no 10º)."}),s({id:"julgamento",n:"Indulgência e Julgamento",b:"Julgamento",c:"Paladino",min:4,max:()=>1,k:"impacto",el:"dv",cor:"#ffd77a",d:"Ação Padrão contra criatura a até 1,5 m com metade ou menos dos PV: Vontade CD 10 + mod. de Carisma + metade do nível; falha 1d6 por nível de paladino (metade no sucesso)."}),s({id:"dobras",n:"Dobrador de Essência",b:"Dobras",c:"Elementar",min:4,max:a=>2+(a>=6)+(a>=8)+(a>=10),k:"invoca",el:"",cor:"#ab94ed",d:"Um dado por dobra. D4 para magia comum, um passo acima a cada categoria."}),s({id:"asas-demoniacas",n:"Asas Demoníacas",b:"Asas Demoníacas",c:"Raça",max:()=>1,dur:()=>10,rec:"curto",k:"transf",el:"Trevas",cor:"#ac88ed",d:"Ação Bônus. Voo de 9 m por 1 minuto (10 rodadas), uma vez por Descanso. A raça recebe +2 em Voo. Ajuste a altura em Voo e altitude."}),s({id:"foco-caca",n:"Foco de Caça",b:"Foco",c:"Caçador",max:a=>[2,2,2,3,3,3,4,4,4,5][Math.min(10,a)-1],k:"forca",cor:"#8fcf6a",d:"1 ponto por habilidade de foco (Preparo gasta 2)."}),s({id:"gaia-invoca",n:"Invocação grátis",b:"Invocar",c:"Discípulo de Gaia",max:()=>1,rec:"curto",k:"invoca",el:"",cor:"#6fd08c",d:"Ligação Primordial: Invocar Espírito da Natureza na maior categoria sem PM, 1 vez por Descanso (rodada completa)."}),s({id:"gaia-espinho",n:"Segredo Espinhoso",b:"Espinhos",c:"Discípulo de Gaia",opc:1,max:(a,o)=>p(3+o.sab),k:"impacto",el:"Terra",cor:"#9bbd4a",d:"Chicote de Espinhos sem PM, 3 + mod. de Sabedoria vezes por dia."}),s({id:"gaia-perfume",n:"Segredo Perfumado",b:"Perfumado",c:"Discípulo de Gaia",opc:1,max:(a,o,r)=>1+K(r),k:"forca",el:"Criação",cor:"#e59ad8",d:"2d20 (fica o maior) num teste de perícia de Carisma, 2 vezes ao dia (+1 por escolha adicional)."}),s({id:"gaia-fruto",n:"Segredo Frutífero",b:"Frutos",c:"Discípulo de Gaia",opc:1,max:()=>1,rec:"curto",k:"cura",el:"Criação",cor:"#f0a05a",d:"Cria frutos (metade do nível de Gaia), 1 vez por Descanso."}),s({id:"surto",n:"Surto Elemental",b:"Surto",c:"Elementar",dur:(a,o)=>Math.max(1,3+o.int),max:()=>1,rec:"curto",k:"forca",el:"",cor:"#b98cff",d:"Ação Padrão: 3 + mod. de Inteligência rodadas e recupera mod. de Inteligência + metade do nível em PM. 1 vez por Descanso."}),s({id:"resil",n:"Resiliência",cu:"Resil.",b:"Resiliência",c:"Escudeiro",max:(a,o)=>p(5+a+o.con),rec:"meio",k:"escudo",cor:"#c9a35a",d:"Reduz o dano (até 2, +2 nos níveis 4, 7 e 10) gastando o mesmo tanto; atingido por ataque recupera 2 (+2 nos mesmos níveis). O Descanso devolve até a metade."}),s({id:"postura",n:"Postura Defensiva",cu:"Postura",c:"Escudeiro",min:2,tog:1,k:"escudo",dur:(a,o)=>Math.max(1,o.con),d:"Ação Padrão: −2 no ataque e metade do deslocamento; dura mod. de Constituição rodadas. Desfaz com Ação Livre."}),s({id:"mente",n:"Mente Paciente",b:"Mente",c:"Monge",min:2,max:a=>2+(a>=4)+(a>=7)+(a>=10),k:"forca",el:"Luz",cor:"#f2e2a0",d:"Soma 1d4 (1d6 no 5º nível) a uma salvaguarda."}),s({id:"pal-divina",n:"Habilidade Divina",b:"Divina",c:"Paladino",max:()=>1,k:"dv",cor:"#ffd77a",dur:(a,o)=>Math.max(1,3+o.car),d:"A habilidade da sua divindade, 3 + mod. de Carisma rodadas, 1 vez por Descanso."}),s({id:"pal-magia",n:"Magia Divina",b:"Magia div.",c:"Paladino",min:2,max:()=>1,k:"impacto",el:"dv",cor:"#ffe9a8",d:"Magia da divindade sem PM (Comum; Incomum no 4º, Sagrada no 7º, Lendária no 10º), 1 vez por Descanso."}),s({id:"pal-arma",n:"Arma Abençoada",cu:"Arma aben.",c:"Paladino",tog:1,k:"arma",el:"dv",d:"Empunhar a arma da divindade (+1 no 3º nível, +2 no 5º, +3 no 7º, +4 no 9º)."}),s({id:"kiai",n:"Kiai",b:"Kiai",c:"Samurai",max:(a,o)=>p(o.sab),rec:"curto",k:"impacto",cor:"#ff8a5a",d:"Errou o ataque: Ação Bônus, +1d4 na jogada. Mod. de Sabedoria vezes por Descanso."}),s({id:"ketto",n:"Kettō",b:"Kettō",c:"Samurai",min:3,max:a=>1+(a>=6)+(a>=9),rec:"curto",k:"impacto",cor:"#ed7272",d:"Ação Livre. Desafie uma criatura que possa ver: PV temporários iguais ao nível de Samurai + Sabedoria, +1 nas salvaguardas contra magias e habilidades dela, +1 na Defesa de Manobra contra ela e −2 na CA contra os demais. Pode ativar um Kata de graça, só contra ela. Termina se um dos dois ficar inconsciente ou morrer, ou no fim do combate."}),s({id:"kamae",n:"Kamae no Waza",b:"Kamae",c:"Samurai",min:4,max:(a,o)=>Math.max(1,o.sab),rec:"curto",k:"transf",cor:"#88d9e6",dur:()=>10,d:"Ação Bônus. Trocar de postura mantém o tempo e não gasta uso. Termina ao cair, ficar incapacitado ou contido."}),s({id:"sento",n:"Sentō no Kata",b:"Kata",c:"Samurai",min:2,max:()=>2,rec:"curto",k:"transf",cor:"#e0607a",dur:(a,o)=>Math.max(1,3+o.sab),d:"Kata da Tartaruga (RD 1/Físico e 1/Mágico), do Falcão (+1 no ataque) ou do Tigre (+2 no dano com armas); a RD e o ataque sobem 1, e o dano 2, no 6º e no 10º nível. 3 + mod. de Sabedoria rodadas, 2 vezes por Descanso."}),s({id:"furia",n:"Fúria Incontrolável",b:"Fúria",c:"Berserker",max:()=>2,rec:"curto",k:"transf",el:"Fúria",cor:"#e0323f",dur:(a,o,r)=>Math.max(1,3+(S(r,"Fúria Prolongada")?2:1)*Math.min(o.con,r.app?.conBase??o.con)),d:"Ação Bônus: +4 FOR e CON, +1 Von., −2 CA; 3 + mod. de Constituição rodadas (o dobro do mod. com Fúria Prolongada). Ao terminar, 1 nível de exaustão. 2 vezes, volta no Descanso."}),s({id:"estrategista",n:"Estrategista",b:"Estrategista",c:"Guerreiro",min:2,max:()=>1,k:"tele",cor:"#7ab8e8",d:"Ao rolar iniciativa, você e aliados a 9 m movem até 3 m. 1 vez por Descanso."}),s({id:"grito",n:"Grito de Guerra",b:"Grito",c:"Guerreiro",min:7,max:()=>2,k:"forca",cor:"#f0b04a",d:"Ação Bônus: aliados a 9 m +1 no ataque até o seu próximo turno. 2 vezes por Descanso."}),s({id:"impulso",n:"Impulso Decisivo",b:"Impulso",c:"Guerreiro",min:10,max:()=>1,rec:"combate",k:"forca",cor:"#f07a4a",d:"Uma Ação Padrão a mais neste turno, 1 vez por combate."}),s({id:"espec-marcial",n:"Especialização Marcial",b:"Espec.",c:"Guerreiro",min:5,max:a=>Math.floor(a/2),k:"impacto",cor:"#f0c050",d:"Ação Bônus ao realizar a ação Atacar: mais um ataque com a mesma arma, sem a Força no dano."}),s({id:"resposta",n:"Resposta Tática",b:"Resposta",c:"Guerreiro",min:8,max:()=>3,k:"arma",cor:"#6fb8f0",d:"Use a sua Reação para dar uma Reação a mais a um aliado a até 9 m. 3 vezes por Descanso."}),s({id:"t-fort",n:"Grande Fortitude Aprimorada",cu:"Fort. de novo",b:"Fort.",c:"Talento",max:()=>1,k:"escudo",cor:"#7fd89a",d:"Role de novo uma salvaguarda de Fort. Decida antes de saber se passou e use o segundo resultado. 1 vez por Descanso."}),s({id:"t-ref",n:"Reflexos Rápidos Aprimorados",cu:"Ref. de novo",b:"Ref.",c:"Talento",max:()=>1,k:"escudo",cor:"#8fe8d8",d:"Role de novo uma salvaguarda de Ref. Decida antes de saber se passou e use o segundo resultado. 1 vez por Descanso."}),s({id:"t-von",n:"Vontade de Ferro Aprimorada",cu:"Von. de novo",b:"Von.",c:"Talento",max:()=>1,k:"escudo",cor:"#a8b4ff",d:"Role de novo uma salvaguarda de Von. Decida antes de saber se passou e use o segundo resultado. 1 vez por Descanso."}),s({id:"t-foco-exp",n:"Foco Expandido",b:"Foco exp.",c:"Talento",max:()=>1,k:"arma",el:"",cor:"#a98cff",d:"Guarda uma magia no Foco Elemental e solta com Ação Bônus, 1 vez por Descanso."}),s({id:"o-mistura",n:"Mistura Rápida",b:"Mistura",c:"Origem",o:"Alquimista",max:()=>1,k:"cura",el:"Água",cor:"#7fd89a",d:"Ação Padrão e Ação de Movimento: Poção de Cura Menor ou de Mana Menor, que restaura a mais o seu nível de personagem. 1 vez por Descanso."}),s({id:"o-casca",n:"Casca Grossa",cu:"Casca",b:"Casca",c:"Origem",o:"Escravo",max:()=>1,k:"escudo",el:"Terra",cor:"#b89157",d:"Reduzido a 0 PV sem morrer, continua de pé até o fim do seu próximo turno, só com uma Ação Padrão ou de Movimento e Ações Livres. Dano sofrido conta como falha. 1 vez por Descanso."}),s({id:"o-bencao",n:"Bênção",b:"Bênção",c:"Origem",o:"Filho do Templo",max:()=>1,k:"forca",el:"Luz",cor:"#ffe08a",d:"+1d4 num teste de atributo, de perícia ou salvaguarda, depois de rolar e antes de saber o resultado. 1 vez por Descanso."}),s({id:"o-privilegiado",n:"Privilegiado",b:"Nome",c:"Origem",o:"Nobre",max:()=>1,k:"forca",el:"Luz",cor:"#e8c65a",d:"Role de novo Blefar, Diplomacia ou Intimidação contra quem entende o seu idioma e fique com o melhor. 1 vez por Descanso."}),s({id:"o-comida",n:"Comida de Verdade",cu:"Refeição",b:"Refeição",c:"Origem",o:"Cozinheiro de Estrada",max:()=>1,k:"cura",el:"Fogo",cor:"#f0a05a",d:"Ofícios (culinária) CD 15, com rações e utensílios: até 4 criaturas recebem PM temporários (1; 2 no 6º nível; 3 no 10º). 1 vez por Descanso."}),s({id:"o-li",n:"Já Li Sobre Isso",cu:"Já li",b:"Já Li",c:"Origem",o:"Estudioso",max:a=>1+(a>=6)+(a>=10),k:"forca",el:"Luz",cor:"#a8b4ff",d:"Role de novo um teste de Conhecimento e fique com o melhor. Mais um uso no 6º e no 10º nível."}),s({id:"o-desconfiado",n:"Passo Desconfiado",cu:"Desconfiado",b:"Desconfiado",c:"Origem",o:"Explorador de Ruínas",max:()=>1,k:"escudo",el:"Terra",cor:"#c9b27a",d:"Reação, quando você ou um aliado a até 9 m aciona uma armadilha: +4 na Salvaguarda ou na CA contra ela. 1 vez por Descanso."}),s({id:"o-arrancada",n:"Arrancada",b:"Arrancada",c:"Origem",o:"Mensageiro",max:a=>1+(a>=6)+(a>=10),k:"tele",el:"Ar",cor:"#8fe8d8",d:"Ação Bônus: +3 m de deslocamento até o fim do turno, uma vez por turno. Soma com os +3 m da primeira rodada. Mais um uso no 6º e no 10º nível."}),s({id:"t-ataque-pod",n:"Ataque Poderoso",cu:"At. poderoso",c:"Talento",tog:1,k:"forca",dur:()=>1,d:"−1 nos ataques corpo a corpo e +2 no dano (+3 com duas mãos, +1 na mão inábil), e de novo a cada 4 de BBA. Até o início do seu próximo turno."}),s({id:"t-arma-cons",n:"Arma Consagrada",cu:"Consagrada",c:"Talento",tog:1,k:"arma",el:"Luz",d:"Empunhando a Arma Abençoada: +1 em todas as salvaguardas."})],A=a=>g.find(o=>o.id===a)||null;function f(a){const o=a.app&&a.app.cls||"",r={};for(const t of String(o).split("/")){const i=t.trim().match(/^(.*?)\s*(\d+)?$/);i&&i[1]&&(r[l(i[1])]=(r[l(i[1])]||0)+(+i[2]||1))}return r}const z={for:0,des:0,con:0,int:0,sab:0,car:0},R=a=>J(a).md;function Ma(a,o){const r=a.tot||{},t={...r.md};for(const i of Object.keys(z)){const n=[a.f?.[i+"_t"],a.f?.[i]].find(u=>u!=null&&u!==""&&Number.isFinite(+u));n!=null&&(t[i]==null||t[i]==="")&&(t[i]=Math.floor((+n-10)/2))}return Object.keys(t).length?{...r,md:t}:a.tot||o||null}const S=(a,o)=>(a.app&&a.app.tal||[]).some(r=>l(r)===l(o)),da=a=>/^(demonios?|demoniac[oa]s?|raca demoniaca)$/.test(l(a.app?.raca)),T=(a,o)=>o.id==="asas-demoniacas"?Number(da(a)):o.c==="Origem"?[a.app?.orig,a.app?.orig2].some(r=>r&&l(r)===l(o.o))?Math.max(1,Object.values(f(a)).reduce((r,t)=>r+t,0)):0:o.c==="Talento"?S(a,o.n)?1:0:f(a)[l(o.c)]||0;function ca(a){const o=a.habOn||[];return g.filter(r=>T(a,r)>=r.min&&(!r.opc||(k(a)?w(a,r.n):o.includes(r.id))))}const ka=a=>k(a)?[]:g.filter(o=>o.opc&&(f(a)[l(o.c)]||0)>=o.min&&!(a.habOn||[]).includes(o.id));function G(a){const o={};for(const r of Object.keys(z)){const t=a.app?.dados?.atr?.[r]??a.baseManual?.[r];o[r]=t!=null?Math.floor((t-10)/2):m(a.mdM?.[r]??a.app?.tot?.md?.[r])}return o}const N=(a,o)=>Math.max(0,Math.round(o.max(T(a,o),G(a),a)||0)),ma=(a,o)=>Math.max(0,Math.round(o.dur(T(a,o),o.id==="furia"?G(a):R(a),a)||0)),y=(a,o)=>Math.max(0,Math.round(m(o.id==="surto"?a.surtoR:a.habDur?.[o.id]))),ua=(a,o)=>o.id==="asas-demoniacas"?10:y(a,o)||ma(a,o),la=a=>_(a,R(a).int);function Ta(a,o){if(m(a.efxR)>0)return m(a.efxR);const r=$(o.n);if(r?.dur&&!g.some(i=>i.n===o.n))return Math.max(1,r.dur(la(a)));const t=/^dv-/.test(o.k)?A("pal-divina"):g.find(i=>i.n===o.n);return t&&(a.app||y(a,t))?ua(a,t):0}function pa(a,o){const r=N(a,A(o.hab)),t=o.m==null||o.m===""?r:m(o.m),i=o.v==null||o.v===""?r:m(o.v)+p(r-t);return{...o,m:r,v:Math.min(r,p(i)),mAuto:!0,mf:0}}function Da(a,o){const r=F(a),t=o.id==="pal-magia"&&b(a)&&Z(b(a));return t?{k:t.k,el:t.el||r[2]}:{k:o.k==="dv"?r[3]:o.k,el:o.el==="dv"?r[2]:o.el}}function qa(a,o){return o.id==="pal-divina"?F(a)[1]:o.id==="pal-magia"&&b(a)?b(a):o.id==="sento"?"Kata "+na(a)[0]:o.n}function Ca(a){const o=new Set,r=[...a.rec||[]];let t=!1;for(const n of ca(a)){if(n.tog)continue;o.add(n.id);const u=N(a,n),c=r.findIndex(x=>x.hab===n.id);if(c<0){r.push({id:U(),hab:n.id,n:n.b||n.n,v:u,m:u,cor:n.cor||"#d8b25a",lado:"dir"}),t=!0;continue}let d=r[c];n.id==="kiai"&&d.n===n.n.toUpperCase()&&(r[c]=d={...d,n:n.n},t=!0),n.id==="flechas-runicas"&&d.n==="Flechas"&&(d=r[c]={...d,n:n.b},t=!0),d.m==null||d.m===""||d.mAuto!==!1&&!d.mf&&m(d.m)!==u?(r[c]=pa(a,d),t=!0):(d.v==null||d.v==="")&&(r[c]={...d,v:m(d.m)},t=!0)}const i=r.filter(n=>!n.hab||o.has(n.hab)||n.mAuto===!1&&!(k(a)&&A(n.hab)?.opc));return i.length!==r.length&&(t=!0),t?i:null}const Ia=a=>2*(1+(f(a).escudeiro>=4)+(f(a).escudeiro>=7)+(f(a).escudeiro>=10));function Ea(a){return(a.rec||[]).map(o=>{const r=A(o.hab);return r?{...o,v:r.rec==="meio"?Math.max(m(o.v),Math.floor(m(o.m)/2)):m(o.m)}:o})}export{y as A,Y as B,N as C,ga as D,Aa as E,ia as F,sa as G,b as H,Ea as I,Ma as J,E as K,da as L,W as T,D as a,ha as b,aa as c,la as d,Z as e,ca as f,ua as g,A as h,ba as i,qa as j,Ia as k,Ca as l,R as m,T as n,F as o,xa as p,pa as q,Ta as r,q as s,v as t,oa as u,Da as v,P as w,f as x,ka as y,ma as z};
