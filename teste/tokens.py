"""Conferir no Chromium o enquadramento dos tokens estáticos e animados."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

src = (Path(__file__).resolve().parents[1]/'src/token.js').read_text()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page()
    page.add_script_tag(content=src.replace('window.Token = {','window.Token = { familias, CLASSES,'))
    print(page.evaluate("""() => {
      const cv=document.createElement('canvas'), x=cv.getContext('2d',{willReadFrequently:true});
      const erros=[];
      const {classe,pal}=Token.familias;
      for(const nome of Token.CLASSES)if(!classe[nome])throw Error('Classe sem moldura: '+nome);
      for(const nome of ['Aqua','Ignis','Tharion','Thenebris','Tonitrus','Tyfã','Gaia','Deus da Luz'])
        if(!pal[nome]?.arma)throw Error('Divindade sem emblema: '+nome);
      let total=0;
      for(const [fam,lista] of Object.entries(Token.familias)){
        for(const est of Object.keys(lista)){
          for(const N of [512,1024]){
            const o={fam,est,brilho:true,selo:N===1024,classe:fam==='pal'?'Paladino':fam==='classe'?est:'Guerreiro',vida:N===1024?{a:5,m:8}:null,faixa:N===1024?'Exemplo de personagem':''};
            const teste=t=>{
              const d=x.getImageData(0,0,N,N).data, a=(i,j)=>d[4*(i+j*N)+3];
              for(let i=0;i<N;i++){
                if(Math.max(a(i,0),a(i,N-1),a(0,i),a(N-1,i))>60){erros.push([est,N,t,'borda']);break}
              }
              for(let i=Math.ceil(N*.115);i<N*.885;i++){
                if(a(i,N/2)<245||a(N/2,i)<245){erros.push([est,N,t,'aro']);break}
              }
              total++;
            };
            Token.desenha(cv,N,o); teste('png');
            const quadro=Token._prep(N,o);
            for(const t of [0,.125,.25,.375,.5,.625,.75,.875,1]){quadro(x,t); teste(t)}
          }
        }
      }
      if(erros.length)throw Error(JSON.stringify(erros.slice(0,18)));
      return total+' quadros OK';
    }"""))
    browser.close()
