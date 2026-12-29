(() => {
  const games = Array.isArray(window.PLAYHUB_GAMES) ? window.PLAYHUB_GAMES : [];
  const grid = document.querySelector("#gameGrid");
  const search = document.querySelector("#searchInput");
  const categoryList = document.querySelector("#categoryList");
  const count = document.querySelector("#gameCount");
  const empty = document.querySelector("#emptyState");
  const reset = document.querySelector("#resetButton");
  let activeCategory = "전체";

  const categories = ["전체", ...new Set(games.map(game => game.category).filter(Boolean))];

  function makeCategoryButtons() {
    categoryList.innerHTML = "";
    categories.forEach(category => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `category-chip${category === activeCategory ? " selected" : ""}`;
      button.dataset.category = category;
      button.textContent = category;
      categoryList.append(button);
    });
  }

  function createCard(game) {
    const card = document.createElement("article");
    card.className = "game-card";

    const link = document.createElement("a");
    link.href = game.gameUrl || "#";
    link.setAttribute("aria-label", `${game.title} 플레이`);

    const cover = document.createElement("div");
    cover.className = "game-cover";
    cover.style.setProperty("--cover", game.color || "#303b36");

    if (game.previewImage) {
      const preview = document.createElement("img");
      preview.className = "game-preview-image";
      preview.src = game.previewImage;
      preview.alt = `${game.title || "게임"} 플레이 화면 미리보기`;
      preview.loading = "lazy";
      preview.decoding = "async";
      preview.addEventListener("error", () => {
        preview.remove();
        cover.classList.remove("has-preview");
      }, { once: true });
      cover.classList.add("has-preview");
      cover.append(preview);
    }

    const icon = document.createElement("span");
    icon.className = "cover-icon";
    icon.textContent = game.icon || "🎮";

    const label = document.createElement("span");
    label.className = "cover-label";
    label.textContent = game.coverLabel || "PLAYHUB GAME";
    cover.append(icon, label);

    const info = document.createElement("div");
    info.className = "game-info";

    const meta = document.createElement("div");
    meta.className = "game-meta";
    const category = document.createElement("span");
    category.className = "game-category";
    category.textContent = game.category || "기타";
    const badge = document.createElement("span");
    badge.className = "game-badge";
    badge.textContent = game.badge || "GAME";
    meta.append(category, badge);

    const title = document.createElement("h3");
    title.className = "game-title";
    title.textContent = game.title || "이름 없는 게임";

    const description = document.createElement("p");
    description.className = "game-description";
    description.textContent = game.description || "게임 설명이 아직 등록되지 않았어.";

    const bottom = document.createElement("div");
    bottom.className = "game-bottom";
    const players = document.createElement("span");
    players.className = "game-players";
    players.textContent = game.players || "플레이 방식 미정";
    const play = document.createElement("span");
    play.className = "play-link";
    play.textContent = "플레이";
    const arrow = document.createElement("span");
    arrow.textContent = "↗";
    play.append(arrow);
    bottom.append(players, play);

    info.append(meta, title, description, bottom);
    link.append(cover, info);
    card.append(link);
    return card;
  }

  function render() {
    const keyword = search.value.trim().toLocaleLowerCase();
    const filtered = games.filter(game => {
      const matchesCategory = activeCategory === "전체" || game.category === activeCategory;
      const searchable = `${game.title || ""} ${game.description || ""} ${game.category || ""}`.toLocaleLowerCase();
      return matchesCategory && searchable.includes(keyword);
    });

    grid.innerHTML = "";
    filtered.forEach(game => grid.append(createCard(game)));
    count.textContent = String(filtered.length).padStart(2, "0");
    empty.hidden = filtered.length !== 0;
    grid.hidden = filtered.length === 0;
  }

  categoryList.addEventListener("click", event => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    makeCategoryButtons();
    render();
  });

  search.addEventListener("input", render);
  reset.addEventListener("click", () => {
    activeCategory = "전체";
    search.value = "";
    makeCategoryButtons();
    render();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "/" && document.activeElement !== search && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      search.focus();
    }
    if (event.key === "Escape" && document.activeElement === search) {
      search.value = "";
      search.blur();
      render();
    }
  });

  document.querySelector("#year").textContent = new Date().getFullYear();
  makeCategoryButtons();
  render();
})();
