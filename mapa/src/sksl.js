/* Mapa próprio · traduz os efeitos da extensão (SkSL, a linguagem do Owlbear/Skia) para GLSL ES 3.00.
   O desenho não muda: só os nomes dos tipos e a entrada. Conferido efeito por efeito em teste/efeitos_mapa.mjs. */
const SKSL = (() => {
  const TIPOS = { half: 'float', float2: 'vec2', float3: 'vec3', float4: 'vec4', half2: 'vec2', half3: 'vec3', half4: 'vec4', int2: 'ivec2', int3: 'ivec3', int4: 'ivec4', float2x2: 'mat2', float3x3: 'mat3', float4x4: 'mat4', half2x2: 'mat2', half3x3: 'mat3', half4x4: 'mat4' };
  // smoothstep próprio: com as bordas em ordem decrescente o do GLSL é indefinido, o do Skia não
  const SS = ['float', 'vec2', 'vec3', 'vec4'].map(t => `${t} sk_ss(${t} a,${t} b,${t} x){${t} t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}` + (t === 'float' ? '' : `${t} sk_ss(float a,float b,${t} x){${t} t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}`)).join('\n');
  const AJUDA = SS + '\n' + ['float', 'vec2', 'vec3', 'vec4'].map(t => `${t} sk_sat(${t} x){return clamp(x,0.,1.);}`).join('\n');
  // nomes livres no SkSL e reservados no GLSL ES 3.00
  const RESERVADOS = new Set('attribute varying coherent volatile restrict readonly writeonly resource atomic_uint noperspective patch sample subroutine common partition active asm class union enum typedef template this goto inline noinline volatile public static extern external interface long short double fixed unsigned superp input output hvec2 hvec3 hvec4 dvec2 dvec3 dvec4 fvec2 fvec3 fvec4 filter image1D image2D image3D sizeof cast namespace using smooth flat centroid layout texture'.split(' '));
  function traduz(sk) {
    const s = sk.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' '), unis = [];
    let entrada = null;
    const g = s.replace(/[A-Za-z_]\w*/g, (n, em) => {
      if (s[em - 1] === '.' && /[A-Za-z_)\]\d]/.test(s[em - 2] || '')) return n;   // .xy, .rgb
      return TIPOS[n] || (n === 'smoothstep' ? 'sk_ss' : n === 'saturate' ? 'sk_sat' : RESERVADOS.has(n) ? 'ai_' + n : n);
    }).replace(/\bvec4\s+main\s*\(\s*vec2\s+(\w+)\s*\)/, (_, c) => { entrada = c; return `vec4 pinta(vec2 ${c})`; })
      .replace(/\buniform\s+(\w+)\s+([^;]+);/g, (t, tipo, nomes) => { for (const n of nomes.split(',')) unis.push({ nome: n.trim(), tipo }); return t; });
    if (!entrada) throw Error('efeito sem entrada: ' + s.slice(0, 80));
    return { codigo: AJUDA + '\n' + g, unis, tempo: unis.some(u => u.nome === 'time'), tamanho: unis.some(u => u.nome === 'size') };
  }
  /* valor do kit (número, {x,y}, {x,y,z}, lista) -> lista de números */
  const valor = v => typeof v === 'number' ? [v] : typeof v === 'boolean' ? [+v] : Array.isArray(v) ? v : Object.values(v);
  return { traduz, valor };
})();
