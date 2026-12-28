(() => {
  const list=document.querySelector('#list'), search=document.querySelector('#search'), tags=document.querySelector('#tags'), empty=document.querySelector('#empty');
  const games=window.GAMES||[]; let active='전체', query='';
  const categories=['전체',...new Set(games.map(g=>g.category||'기타'))];
  tags.innerHTML=categories.map(t=>'<button class="chip '+(t==='전체'?'active':'')+'" data-tag="'+t+'">'+t+'</button>').join('');
  tags.addEventListener('click',e=>{const b=e.target.closest('[data-tag]');if(!b)return;active=b.dataset.tag;tags.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x===b));render()});
  search.addEventListener('input',()=>{query=search.value.trim().toLocaleLowerCase();render()});
  function render(){
    const filtered=games.filter(g=>(active==='전체'||g.category===active)&&[g.title,g.description,g.category,...(g.tags||[])].join(' ').toLocaleLowerCase().includes(query));
    list.innerHTML=filtered.map(g=>'<li class="game-card"><a href="play.html?game='+encodeURIComponent(g.id)+'"><div class="game-art">'+(g.icon||'🎮')+'</div><div class="game-info"><h3>'+g.title+'</h3><p>'+g.description+'</p><div class="meta"><span class="tag">'+g.category+'</span><span class="tag">'+(g.difficulty||'일반')+'</span></div><div class="card-foot"><span class="play-link">PLAY NOW →</span><span>★ '+(g.rating||'NEW')+'</span></div></div></a></li>').join('');
    empty.hidden=filtered.length>0;document.querySelector('#game-count').textContent=games.length;
  }
  render();
})();
