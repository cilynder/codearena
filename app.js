const grid=document.querySelector("#gameGrid"),search=document.querySelector("#searchInput"),empty=document.querySelector("#emptyState");
let category="전체";
function render(){const q=search.value.trim().toLowerCase();const games=window.PLAYHUB_GAMES.filter(g=>(category==="전체"||g.category===category)&&(`${g.title} ${g.description} ${g.category}`).toLowerCase().includes(q));
grid.innerHTML=games.map(g=>`<article class="game-card" tabindex="0" role="button" data-id="${g.id}" aria-label="${g.title} 상세 보기"><div class="cover" style="background:linear-gradient(135deg,${g.colors[0]},${g.colors[1]})"><span class="cover-tag">${g.rating}</span><span class="cover-icon">${g.icon}</span></div><div class="game-info"><h3>${g.title}</h3><p>${g.description}</p><div class="game-meta"><b>${g.category}</b><span>${g.players}　·　▶ 플레이</span></div></div></article>`).join("");
empty.classList.toggle("hidden",games.length!==0);
}
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelector(".filter.active").classList.remove("active");b.classList.add("active");category=b.dataset.category;render()}));
search.addEventListener("input",render);
function openGame(id){const g=window.PLAYHUB_GAMES.find(x=>x.id===id);if(!g)return;if(g.gameUrl){location.href=g.gameUrl;return;}const toast=document.querySelector("#toast");toast.textContent=`'${g.title}' 게임은 아직 준비 중입니다. 나중에 실제 게임을 연결할 수 있어요.`;toast.classList.remove("hidden");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>toast.classList.add("hidden"),3000)}
grid.addEventListener("click",e=>{const card=e.target.closest(".game-card");if(card)openGame(card.dataset.id)});
grid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("game-card")){e.preventDefault();openGame(e.target.dataset.id)}});
["loginBtn","signupBtn"].forEach(id=>document.getElementById(id).addEventListener("click",()=>{const t=document.querySelector("#toast");t.textContent="로그인 기능은 추후 계정 시스템을 연결할 수 있도록 비워 두었습니다.";t.classList.remove("hidden");setTimeout(()=>t.classList.add("hidden"),2800)}));
render();