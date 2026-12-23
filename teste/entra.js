/* Testes: passa pela abertura (toca em "Continuar a aventura") e abre a ficha completa. */
if(!localStorage.getItem('ficha:modo'))localStorage.setItem('ficha:modo','editar');
addEventListener('DOMContentLoaded',()=>{
  const t=setInterval(()=>{const b=document.querySelector('[data-abx=continuar]');if(!b)return;clearInterval(t);b.click();aba(0)},60);
});
