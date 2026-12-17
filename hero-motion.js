/* Hero architectural motion: subtle pointer parallax with reduced-motion support. */
(() => {
 const hero=document.querySelector("#hero-motion"); if(!hero)return;
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
 if(reduce.matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;
 let frame=0;
 hero.addEventListener("pointermove",event=>{
  const rect=hero.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{hero.style.setProperty("--motion-x",(x*12).toFixed(1)+"px");hero.style.setProperty("--motion-y",(y*10).toFixed(1)+"px");});
 });
 hero.addEventListener("pointerleave",()=>{cancelAnimationFrame(frame);hero.style.setProperty("--motion-x","0px");hero.style.setProperty("--motion-y","0px");});
})();
