(() => {
  const params=new URLSearchParams(location.search), id=params.get('game'), game=(window.GAMES||[]).find(g=>g.id===id);
  const title=document.querySelector('#title'), desc=document.querySelector('#desc'), frame=document.querySelector('#frame'), best=document.querySelector('#best');
  if(!game){title.textContent='게임을 찾을 수 없습니다';desc.textContent='목록으로 돌아가 다른 게임을 선택해 주세요.';frame.remove();return;}
  document.title=game.title+' | CodeArena';title.textContent=game.title;desc.textContent=game.description;frame.src=game.path;
  const key='codearena-best-'+game.id;best.textContent=localStorage.getItem(key)||'0';
  document.querySelector('#restart').addEventListener('click',()=>{frame.src=game.path});
  document.querySelector('#fullscreen').addEventListener('click',()=>{if(frame.requestFullscreen)frame.requestFullscreen();});
  window.addEventListener('message',e=>{
    if(e.source!==frame.contentWindow||!e.data||e.data.type!=='CODEARENA_SCORE')return;
    const score=Number(e.data.score);if(!Number.isFinite(score)||score<0)return;
    const old=Number(localStorage.getItem(key)||0);
    if(score>old){localStorage.setItem(key,String(score));best.textContent=String(score);}
  });
})();
