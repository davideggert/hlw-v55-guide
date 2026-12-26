// Hero Line Wars RoC v5.5 – App Logic
"use strict";

const ROLE_META = {
  Tank:    { emoji: "🛡️", title: "Frontline & Tank", short: "Tank" },
  AoE:     { emoji: "💥", title: "AoE-Waveclear", short: "AoE" },
  DPS:     { emoji: "🎯", title: "Einzelziel- & Lategame-DPS", short: "DPS" },
  Support: { emoji: "✨", title: "Support & Kontrolle", short: "Support" }
};

const TAVERN_META = {
  tl: { name: "Taverne oben links", short: "Oben links" },
  tr: { name: "Taverne oben rechts", short: "Oben rechts" },
  bl: { name: "Taverne unten links", short: "Unten links" },
  br: { name: "Taverne unten rechts", short: "Unten rechts" }
};

const SHOP_META = {
  top:    { name: "Magical Artifacts", pos: "Oben", emoji: "🔮" },
  middle: { name: "Armory", pos: "Mitte", emoji: "⚔️" },
  bottom: { name: "Potion Shop", pos: "Unten", emoji: "🧪" }
};

const PHASE_META = {
  early:   { label: "Early Game", short: "Early" },
  mid:     { label: "Mid Game", short: "Mid" },
  endgame: { label: "Endgame", short: "Endgame" },
  potion:  { label: "Notfall-Tränke", short: "Trank" }
};

const DIFF_LABELS = { 1: "Einfach", 2: "Mittel", 3: "Schwer", 4: "Experte" };
const SORT_LABELS = { diff: "Schwierigkeit", role: "Rolle", tavern: "Taverne" };
const ATTR_NAMES = { STR: "Stärke", AGI: "Beweglichkeit", INT: "Intelligenz" };

const TIPS = {
  Tank: {
    title: "🛡️ Tank (Frontline)",
    body: "Steht ganz vorne, hält den Schaden der Creeps aus und blockt die Welle, damit Fernkämpfer sicher schießen können."
  },
  AoE: {
    title: "💥 AoE (Flächenschaden)",
    body: "Trifft viele Creeps gleichzeitig mit Zaubern, Splash oder Multishot – räumt große Gegnermassen schnell ab."
  },
  DPS: {
    title: "🎯 DPS (Schaden / Carry)",
    body: "Hoher anhaltender Angriffsschaden – besonders wichtig im Lategame gegen zähe Bosse und starke Finisher."
  },
  Support: {
    title: "✨ Support (Auren & Heilung)",
    body: "Stärkt das ganze Team passiv über Auren (Schaden, Rüstung, Mana), Heilung oder Kontrolle (Stun/Hex)."
  },
  tavern: {
    title: "Taverne (2×2-Position)",
    body: "Unten in deiner Basis stehen 4 Tavernen im 2×2-Quadrat. Das goldene Feld zeigt genau, in welcher Taverne du diesen Helden am Spielstart kaufst."
  },
  melee: {
    title: "🗡️ Nahkampf",
    body: "Kämpft direkt an der Front (100 Reichweite). Hält meist mehr aus, bekommt aber mehr Schaden ab – früh auf Rüstung/Lebensraub achten."
  },
  ranged: {
    title: "🏹 Fernkampf",
    body: "Greift aus sicherer Distanz (500–900 Reichweite) hinter dem Tank an. Sehr sicher, aber empfindlich wenn Creeps durchbrechen."
  },
  sort: {
    title: "Sortierung",
    body: "Gruppiert die Helden nach Schwierigkeit, Rolle oder nach den 4 Tavernen (die 4 Gebäude unten in deiner Basis, in denen du deinen Helden kaufst)."
  }
};

const state = {
  activeTab: "heroes",
  // Heroes tab (Option M2)
  groupBy: "diff",
  search: "",
  diffs: new Set(),
  roles: new Set(),
  selectedId: "blood-mage",
  detailTab: "skills",
  // Teams tab (Option T1-C)
  teamsSubTab: "builder",
  teamSize: 4,
  allowedDiffs: new Set([1, 2, 3, 4]),
  balanced: true,
  rolledSlots: [], // [{heroId, locked}]
  activeSlot: 0,
  poolOpen: false,
  poolDiffs: new Set(),
  poolRoles: new Set(),
  poolSort: "diff",
  comboSizeFilter: "4",
  comboDiffFilter: "ALL",
  // Items tab (M2 style: Phase & Role multi-select + Sortierung)
  itemGroupBy: "phase",
  itemSearch: "",
  itemPhases: new Set(),
  itemRoles: new Set()
};

const ITEM_SORT_LABELS = { phase: "Phase", role: "Rolle", cost: "Preis" };

const heroById = new Map(HEROES.map(h => [h.id, h]));
const itemById = new Map(ITEMS.map(it => [it.id, it]));

// DOM refs
const tabBtns = document.querySelectorAll(".nav-tab");
const tabPanels = {
  heroes: document.getElementById("tab-heroes"),
  teams: document.getElementById("tab-teams"),
  items: document.getElementById("tab-items"),
  rules: document.getElementById("tab-rules")
};
const searchInput = document.getElementById("hero-search");
const searchClear = document.getElementById("search-clear");
const heroDiffBtns = document.querySelectorAll("[data-hero-diff]");
const roleToggleBtns = document.querySelectorAll("[data-role-toggle]");
const heroSortBtns = document.querySelectorAll("[data-hero-sort]");
const ddTriggers = document.querySelectorAll("[data-dd-trigger]");
const ddMenus = document.querySelectorAll("[data-dd-menu]");
const ddLabelHeroSort = document.getElementById("dd-label-hero-sort");
const heroResetBtn = document.getElementById("hero-reset-btn");
const resultCount = document.getElementById("result-count");
const heroListCol = document.getElementById("hero-list-col");
const heroDetailCol = document.getElementById("hero-detail-col");
const detailModal = document.getElementById("detail-modal");
const modalDetailBody = document.getElementById("modal-detail-body");
const modalCloseBtn = document.getElementById("modal-close-btn");
const toastEl = document.getElementById("toast-notice");

// Teams tab refs (Option T1-C)
const teamSubtabBtns = document.querySelectorAll("[data-team-subtab]");
const teamSubPanels = {
  builder: document.getElementById("teams-sub-builder"),
  combos: document.getElementById("teams-sub-combos")
};
const tsizeBtns = document.querySelectorAll("[data-tsize]");
const tdiffBtns = document.querySelectorAll("[data-tdiff]");
const genClearBtn = document.getElementById("gen-clear-btn");
const genRollBtn = document.getElementById("gen-roll-btn");
const rolledGrid = document.getElementById("rolled-grid");
const genEvalEl = document.getElementById("gen-eval");
const teamPoolDrawer = document.getElementById("team-pool-drawer");
const teamPoolToggleBtn = document.getElementById("team-pool-toggle-btn");
const teamPoolToggleLbl = document.getElementById("team-pool-toggle-lbl");
const teamPoolCloseBtn = document.getElementById("team-pool-close-btn");
const teamPoolTargetEl = document.getElementById("team-pool-target");
const teamPoolCountEl = document.getElementById("team-pool-count");
const poolDiffBtns = document.querySelectorAll("[data-pool-diff]");
const poolRoleBtns = document.querySelectorAll("[data-pool-role]");
const poolSortBtns = document.querySelectorAll("[data-pool-sort]");
const ddLabelPoolSort = document.getElementById("dd-label-pool-sort");
const teamPoolGrid = document.getElementById("team-pool-grid");
const comboSizeBtns = document.querySelectorAll("[data-csize]");
const comboDiffBtns = document.querySelectorAll("[data-cdiff]");
const combosCountEl = document.getElementById("combos-count");
const combosGrid = document.getElementById("combos-grid");

// Items tab refs (M2 style)
const itemSearchInput = document.getElementById("item-search");
const itemSearchClear = document.getElementById("item-search-clear");
const itemResetBtn = document.getElementById("item-reset-btn");
const itemPhaseBtns = document.querySelectorAll("[data-item-phase]");
const itemRoleBtns = document.querySelectorAll("[data-item-role]");
const itemSortBtns = document.querySelectorAll("[data-item-sort]");
const ddLabelItemSort = document.getElementById("dd-label-item-sort");
const itemCountEl = document.getElementById("item-count");
const itemsListContainer = document.getElementById("items-list-container");

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getInitials(name) {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderIconInner(obj) {
  const initials = escapeHtml(getInitials(obj.name));
  if (obj.icon) {
    return `<img src="${obj.icon}" alt="${escapeHtml(obj.name)}" width="64" height="64" loading="lazy" onerror="this.outerHTML='<span class=\\'icon-fallback\\'>${initials}</span>'">`;
  }
  return `<span class="icon-fallback">${initials}</span>`;
}

function renderTavernSvg(tavKey, size = 14) {
  const t = TAVERN_META[tavKey];
  const cells = [
    { k: "tl", x: 1, y: 1 },
    { k: "tr", x: 9, y: 1 },
    { k: "bl", x: 1, y: 9 },
    { k: "br", x: 9, y: 9 }
  ];
  return `<svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-label="${escapeHtml(t.name)}" style="display:block;flex-shrink:0;">
    ${cells.map(c => `<rect x="${c.x}" y="${c.y}" width="6" height="6" rx="1.2" fill="${c.k === tavKey ? "#d6b25e" : "#332b20"}"/>`).join("")}
    <circle cx="8" cy="8" r="1.35" fill="#0b0b0e"/>
  </svg>`;
}

function renderShopSvg(shopKey, size = 14) {
  const s = SHOP_META[shopKey];
  const rows = [{ k: "top", y: 1 }, { k: "middle", y: 6 }, { k: "bottom", y: 11 }];
  return `<svg width="${size}" height="${size}" viewBox="0 0 14 16" aria-label="${escapeHtml(s.name)} (${s.pos})" style="display:block;flex-shrink:0;">
    ${rows.map(r => `<rect x="1" y="${r.y}" width="12" height="4" rx="1" fill="${r.k === shopKey ? "#d6b25e" : "#332b20"}"/>`).join("")}
  </svg>`;
}

function renderDiffDots(level) {
  const label = DIFF_LABELS[level] || "";
  let dots = "";
  for (let i = 1; i <= 4; i++) {
    dots += `<span class="diff-dot${i <= level ? " on d" + level : ""}"></span>`;
  }
  return `<span class="diff-dots" title="Schwierigkeit: ${label}" aria-label="Schwierigkeit: ${label}">${dots}</span>`;
}

function renderStatBar(emoji, label, val) {
  const rounded = Math.max(1, Math.min(5, Math.round(val)));
  let segs = "";
  for (let i = 1; i <= 5; i++) {
    segs += `<span class="pbar-seg${i <= rounded ? " on" : ""}"></span>`;
  }
  const valText = Number.isInteger(val) ? `${val}/5` : `${val.toFixed(1).replace(".", ",")}/5`;
  return `
    <div class="pbar-item">
      <div class="pbar-head">
        <span class="pbar-lbl"><span>${emoji}</span>${label}</span>
        <span class="pbar-val">${valText}</span>
      </div>
      <div class="pbar-segs">${segs}</div>
    </div>
  `;
}

function setTab(tab) {
  state.activeTab = tab;
  tabBtns.forEach(btn => btn.classList.toggle("active", btn.dataset.tab === tab));
  Object.entries(tabPanels).forEach(([k, el]) => el.classList.toggle("active", k === tab));
  if (tab !== "heroes") closeModal();
}

function openHeroFromAnywhere(heroId) {
  if (!heroById.has(heroId)) return;
  state.selectedId = heroId;
  state.search = "";
  state.diffs.clear();
  state.roles.clear();
  searchInput.value = "";
  searchClear.classList.remove("visible");
  closeAllDropdowns();
  syncHeroFilterUI();
  renderHeroList();
  renderDetail();
  setTab("heroes");
  if (window.innerWidth <= 900) {
    openModalIfMobile();
  } else {
    requestAnimationFrame(() => {
      const tile = heroListCol.querySelector(`[data-hero-id="${heroId}"]`);
      if (tile) tile.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }
}

/* ---------------- TAB 1: HEROES ---------------- */
function matchesHeroFilter(hero) {
  if (state.diffs.size > 0 && !state.diffs.has(hero.difficulty)) return false;
  if (state.roles.size > 0 && !hero.roles.some(r => state.roles.has(r))) return false;
  if (state.search) {
    const q = state.search.toLowerCase();
    const hay = [
      hero.name, hero.title, hero.tag, hero.summary, hero.rangeLabel,
      TAVERN_META[hero.tavPos].name, DIFF_LABELS[hero.difficulty] || "",
      ...hero.roles, ...hero.tips,
      ...hero.abilities.flatMap(a => [a.name, a.kind, a.de])
    ].join(" ").toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function renderHeroList() {
  const filtered = HEROES.filter(matchesHeroFilter);
  const hasHeroFilter = state.search.length > 0 || state.diffs.size > 0 || state.roles.size > 0;
  resultCount.textContent = hasHeroFilter ? `${filtered.length} / ${HEROES.length} Helden` : `${HEROES.length} Helden`;

  if (filtered.length === 0) {
    heroListCol.innerHTML = `<div class="empty-state">Keine Helden für die aktuelle Filterauswahl gefunden.</div>`;
    return;
  }

  let groups = [];
  if (state.groupBy === "diff") {
    groups = [1, 2, 3, 4].map(d => ({
      icon: `<span class="diff-pip d${d}" style="width:9px;height:9px;"></span>`,
      title: DIFF_LABELS[d],
      heroes: filtered.filter(h => h.difficulty === d).sort((a, b) => a.name.localeCompare(b.name))
    })).filter(g => g.heroes.length > 0);
  } else if (state.groupBy === "role") {
    groups = ["Tank", "AoE", "DPS", "Support"].map(r => ({
      icon: `<span>${ROLE_META[r].emoji}</span>`,
      title: ROLE_META[r].title,
      heroes: filtered.filter(h => h.primaryRole === r).sort((a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name))
    })).filter(g => g.heroes.length > 0);
  } else {
    groups = ["tl", "tr", "bl", "br"].map(k => ({
      icon: renderTavernSvg(k, 15),
      title: TAVERN_META[k].name,
      heroes: filtered.filter(h => h.tavPos === k).sort((a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name))
    })).filter(g => g.heroes.length > 0);
  }

  heroListCol.innerHTML = groups.map(group => `
    <section class="group-section">
      <div class="group-header">
        <div class="group-title-wrap">
          ${group.icon}
          <h2 class="group-title">${escapeHtml(group.title)}</h2>
        </div>
        <span class="group-count">${group.heroes.length}</span>
      </div>
      <div class="hero-grid">
        ${group.heroes.map(h => {
          const isSelected = h.id === state.selectedId;
          const rMeta = ROLE_META[h.primaryRole];
          const rngEmoji = h.isMelee ? "🗡️" : "🏹";
          const rngTip = h.isMelee ? "Nahkampf" : "Fernkampf";
          const tavName = TAVERN_META[h.tavPos].name;
          return `
            <button type="button" class="hero-tile${isSelected ? " selected" : ""}" data-hero-id="${h.id}" aria-pressed="${isSelected}">
              <span class="tile-icon">${renderIconInner(h)}</span>
              <span class="tile-info">
                <span class="tile-name">${escapeHtml(h.name)}</span>
                <span class="tile-tag">${escapeHtml(h.tag)}</span>
                <span class="tile-meta-row">
                  <span class="tile-icons-inline">
                    <span title="${escapeHtml(rMeta.title)}">${rMeta.emoji}</span>
                    <span title="${rngTip}">${rngEmoji}</span>
                  </span>
                  ${renderDiffDots(h.difficulty)}
                </span>
              </span>
              <span class="tile-corner" title="${escapeHtml(tavName)}">
                ${renderTavernSvg(h.tavPos, 13)}
              </span>
            </button>
          `;
        }).join("")}
      </div>
    </section>
  `).join("");
}

const SHOP_SHORT = {
  top: "🔮 Magical Artifacts",
  middle: "⚔️ Armory",
  bottom: "🧪 Potion Shop"
};

function formatCostShort(it) {
  if (it.cost === 300000) return "100k + 2🪵";
  if (it.cost === 200000) return "100k + 1🪵";
  if (it.cost >= 10000) return `${Math.round(it.cost / 1000)}k G`;
  if (it.cost === 4000) return "4k G";
  if (it.cost === 6000) return "6k G";
  if (it.cost === 2000) return "2k G";
  if (it.cost === 1000) return "1k G";
  return it.costLabel;
}

function renderBuildColumn(phaseKey, title, sub, itemIds, noteText) {
  return `
    <div class="build-col">
      <div class="build-col-head ${phaseKey}">
        <span class="build-col-phase">${title}</span>
        <span class="build-col-sub">${sub}</span>
      </div>
      <div class="build-col-list">
        ${itemIds.map(id => {
          const it = itemById.get(id);
          if (!it) return "";
          const shop = SHOP_META[it.shop];
          const tip = `${it.name} (${it.costLabel}, 1 Holz = 100.000 G) · ${shop.name} (${shop.pos}) – ${it.effect}`;
          return `
            <button type="button" class="build-item-card" data-jump-item="${it.id}" title="${escapeHtml(tip)}">
              <span class="build-item-top">
                ${it.icon ? `<img src="${it.icon}" alt="" width="24" height="24">` : ""}
                <span class="build-item-cost">${escapeHtml(formatCostShort(it))}</span>
              </span>
              <span class="build-item-name">${escapeHtml(it.name)}</span>
              <span class="build-item-shop">${renderShopSvg(it.shop, 9)}<span>${escapeHtml(SHOP_SHORT[it.shop])}</span></span>
            </button>
          `;
        }).join("")}
      </div>
      ${noteText ? `<div class="build-col-note">${escapeHtml(noteText)}</div>` : ""}
    </div>
  `;
}

function buildDetailHtml(hero) {
  const diffLabel = DIFF_LABELS[hero.difficulty] || "";
  const tav = TAVERN_META[hero.tavPos];
  const rngEmoji = hero.isMelee ? "🗡️" : "🏹";
  const cmd = "-" + hero.attr.toLowerCase();
  const isItemsTab = state.detailTab === "items";

  return `
    <div class="detail-card">
      <div class="detail-top">
        <div class="detail-id-wrap">
          <div class="detail-icon">${renderIconInner(hero)}</div>
          <div class="detail-heading">
            <h2 class="detail-name">${escapeHtml(hero.name)}</h2>
            <div class="detail-subtitle">${escapeHtml(hero.title)}</div>
            <div class="detail-meta">
              <span class="meta-tag highlight" data-tip="${hero.isMelee ? "melee" : "ranged"}">${rngEmoji} ${escapeHtml(hero.rangeLabel)}</span>
              <span class="meta-tag highlight">${renderDiffDots(hero.difficulty)} ${escapeHtml(diffLabel)}</span>
              ${hero.roles.map(r => `<span class="meta-tag" data-tip="${r}">${ROLE_META[r].emoji} ${escapeHtml(ROLE_META[r].short)}</span>`).join("")}
            </div>
          </div>
        </div>
        <div class="tavern-box" data-tip="tavern" title="${escapeHtml(tav.name)} (Ingame-Position)">
          ${renderTavernSvg(hero.tavPos, 24)}
          <span class="tavern-box-lbl">${escapeHtml(tav.short)}</span>
        </div>
      </div>

      <p class="detail-summary">${escapeHtml(hero.summary)}</p>

      <div class="profile-bars" aria-label="Stärkenprofil">
        ${renderStatBar("💥", "Waveclear (AoE)", hero.stats.aoe)}
        ${renderStatBar("🛡️", "Überleben (Tank)", hero.stats.tank)}
        ${renderStatBar("🎯", "Einzelziel-DPS", hero.stats.dps)}
        ${renderStatBar("✨", "Support & CC", hero.stats.sup)}
      </div>

      <div class="ingame-strip">
        <span>Fundort: <strong>${escapeHtml(tav.name)}</strong></span>
        <span>Stat-Kauf: <code>${cmd}</code> (Hauptattribut: ${ATTR_NAMES[hero.attr]})</span>
      </div>

      <div class="detail-tabs" role="tablist" aria-label="Heldendetails umschalten">
        <button type="button" class="detail-tab-btn${!isItemsTab ? " active" : ""}" data-detail-tab="skills" role="tab" aria-selected="${!isItemsTab}">
          Fähigkeiten &amp; Tipps (${hero.abilities.length})
        </button>
        <button type="button" class="detail-tab-btn${isItemsTab ? " active" : ""}" data-detail-tab="items" role="tab" aria-selected="${isItemsTab}">
          Empfohlene Items (6 Slots)
        </button>
      </div>

      ${isItemsTab ? `
        <div class="build-section">
          <div class="build-section-head">
            <span class="section-eyebrow" style="margin:0;">Kaufplan (1🪵 = 100.000 Gold)</span>
            <span class="build-section-hint">Klick öffnet Shop-Infos</span>
          </div>
          <div class="build-cols-grid">
            ${renderBuildColumn("early", "Early", "Start · 4 Slots", hero.builds.early, "2 Slots frei für Tränke")}
            ${renderBuildColumn("mid", "Mid", "Midgame · 4 Slots", hero.builds.mid, "Ersetzt Early-Items")}
            ${renderBuildColumn("endgame", "Endgame", "Volles 6-Slot-Build", hero.builds.endgame, "")}
          </div>
        </div>
      ` : `
        <div class="tips-section">
          <div class="section-eyebrow">Wichtig zu wissen</div>
          <ul class="tips-list">
            ${hero.tips.map(t => `<li>${escapeHtml(t)}</li>`).join("")}
          </ul>
          <div class="synergy-line"><strong>Passt gut zu:</strong> ${escapeHtml(hero.synergy)}</div>
        </div>

        <div class="abilities-head">Fähigkeiten (${hero.abilities.length})</div>

        <ul class="ability-list">
          ${hero.abilities.map(ab => `
            <li class="ability-item">
              <div class="ability-header-row">
                <div class="ability-name-wrap">
                  <span class="ability-name">${escapeHtml(ab.name)}</span>
                  <span class="kind-badge ${ab.kind}">${escapeHtml(ab.kind)}</span>
                  ${ab.channel ? '<span class="kind-badge Channel">Kanalisiert</span>' : ""}
                </div>
                ${ab.meta ? `<span class="ability-stats">${escapeHtml(ab.meta)}</span>` : ""}
              </div>
              <div class="ability-de">${escapeHtml(ab.de)}</div>
            </li>
          `).join("")}
        </ul>
      `}
    </div>
  `;
}

function renderDetail() {
  const hero = heroById.get(state.selectedId) || HEROES[0];
  const html = buildDetailHtml(hero);
  heroDetailCol.innerHTML = html;
  if (detailModal.classList.contains("open")) modalDetailBody.innerHTML = html;
}

function closeAllDropdowns() {
  ddMenus.forEach(m => m.classList.remove("open"));
  ddTriggers.forEach(t => { t.classList.remove("open"); t.setAttribute("aria-expanded", "false"); });
}

function syncHeroFilterUI() {
  heroDiffBtns.forEach(b => b.classList.toggle("active", state.diffs.has(Number(b.dataset.heroDiff))));
  roleToggleBtns.forEach(b => b.classList.toggle("active", state.roles.has(b.dataset.roleToggle)));
  heroSortBtns.forEach(b => b.classList.toggle("active", b.dataset.heroSort === state.groupBy));
  if (ddLabelHeroSort) ddLabelHeroSort.textContent = SORT_LABELS[state.groupBy] || "Schwierigkeit";

  const hasFilter = state.search.length > 0 || state.diffs.size > 0 || state.roles.size > 0;
  if (heroResetBtn) heroResetBtn.classList.toggle("visible", hasFilter);
}

/* ---------------- TAB 2: TEAMS GENERATOR & COMBOS ---------------- */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickBestCandidate(pool, usedIds, desiredRole, preferRanged) {
  const avail = pool.filter(h => !usedIds.has(h.id));
  if (avail.length === 0) return null;

  let candidates = avail;
  if (desiredRole) {
    const primaryMatch = avail.filter(h => h.primaryRole === desiredRole);
    const roleMatch = avail.filter(h => h.roles.includes(desiredRole));
    if (primaryMatch.length > 0) candidates = primaryMatch;
    else if (roleMatch.length > 0) candidates = roleMatch;
  }

  if (preferRanged !== null) {
    const rangeMatch = candidates.filter(h => preferRanged ? !h.isMelee : h.isMelee);
    if (rangeMatch.length > 0) candidates = rangeMatch;
  }

  return candidates[Math.floor(Math.random() * candidates.length)];
}

function desiredRoleOrder(size) {
  if (size === 1) return ["AoE"];
  if (size === 2) return ["Tank", "AoE"];
  if (size === 3) return ["Tank", "AoE", "DPS"];
  if (size === 4) return ["Tank", "AoE", "DPS", "Support"];
  return ["Tank", "AoE", "DPS", "Support", Math.random() < 0.5 ? "AoE" : "DPS"];
}

function rollTeam(singleIndex = -1) {
  const pool = HEROES.filter(h => state.allowedDiffs.has(h.difficulty));
  const fallbackPool = pool.length >= state.teamSize ? pool : HEROES;

  // Resize slots array while preserving locked slots
  const prev = state.rolledSlots.slice(0, state.teamSize);
  while (prev.length < state.teamSize) prev.push({ heroId: null, locked: false });

  const usedIds = new Set();
  prev.forEach((s, idx) => {
    const keep = (singleIndex >= 0) ? (idx !== singleIndex && s.heroId) : (s.locked && s.heroId);
    if (keep) usedIds.add(s.heroId);
  });

  const targetRoles = state.balanced ? shuffle(desiredRoleOrder(state.teamSize)) : [];
  // Remove already covered roles from locked/kept slots
  const coveredRoles = new Set();
  usedIds.forEach(id => {
    const h = heroById.get(id);
    if (h) coveredRoles.add(h.primaryRole);
  });
  const remainingRoles = targetRoles.filter(r => !coveredRoles.has(r));

  const countMelee = () => Array.from(usedIds).filter(id => heroById.get(id)?.isMelee).length;
  const countRanged = () => Array.from(usedIds).filter(id => !heroById.get(id)?.isMelee).length;

  for (let i = 0; i < state.teamSize; i++) {
    if (singleIndex >= 0 && i !== singleIndex) continue;
    if (singleIndex < 0 && prev[i].locked && prev[i].heroId) continue;

    let wantRole = null;
    if (state.balanced) {
      if (state.teamSize === 1) {
        // For 1 player, pick strong self-sufficient allrounder
        const soloPool = fallbackPool.filter(h => !usedIds.has(h.id) && h.stats.aoe >= 3 && h.stats.tank >= 2);
        if (soloPool.length > 0) {
          const chosen = soloPool[Math.floor(Math.random() * soloPool.length)];
          prev[i] = { heroId: chosen.id, locked: false };
          usedIds.add(chosen.id);
          continue;
        }
      }
      wantRole = remainingRoles.shift() || null;
    }

    let preferRanged = null;
    if (state.balanced && state.teamSize >= 2) {
      const m = countMelee(), r = countRanged();
      if (m > r + 1) preferRanged = true;
      else if (r > m + 1) preferRanged = false;
    }

    const pick = pickBestCandidate(fallbackPool, usedIds, wantRole, preferRanged)
      || pickBestCandidate(HEROES, usedIds, wantRole, null);
    if (pick) {
      prev[i] = { heroId: pick.id, locked: false };
      usedIds.add(pick.id);
    }
  }

  state.rolledSlots = prev;
  renderTeamsTab();
}

function setTeamsSubTab(sub) {
  state.teamsSubTab = sub;
  teamSubtabBtns.forEach(b => {
    const active = b.dataset.teamSubtab === sub;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", active ? "true" : "false");
  });
  Object.entries(teamSubPanels).forEach(([k, el]) => {
    if (el) el.classList.toggle("active", k === sub);
  });
}

function renderTeamPool() {
  poolDiffBtns.forEach(b => b.classList.toggle("active", state.poolDiffs.has(Number(b.dataset.poolDiff))));
  poolRoleBtns.forEach(b => b.classList.toggle("active", state.poolRoles.has(b.dataset.poolRole)));
  poolSortBtns.forEach(b => b.classList.toggle("active", b.dataset.poolSort === state.poolSort));
  if (ddLabelPoolSort) ddLabelPoolSort.textContent = SORT_LABELS[state.poolSort] || "Schwierigkeit";

  if (state.activeSlot >= state.teamSize) state.activeSlot = 0;
  const targetLbl = state.teamSize === 1 ? "Spieler 1" : `Spieler ${state.activeSlot + 1}`;
  if (teamPoolTargetEl) teamPoolTargetEl.textContent = `Klicke einen Helden für: ${targetLbl}`;

  const inTeamIds = new Set(state.rolledSlots.slice(0, state.teamSize).map(s => s.heroId).filter(Boolean));
  const roleOrder = { Tank: 1, AoE: 2, DPS: 3, Support: 4 };
  const tavOrder = { tl: 1, tr: 2, bl: 3, br: 4 };

  let list = HEROES.filter(h => {
    if (state.poolDiffs.size > 0 && !state.poolDiffs.has(h.difficulty)) return false;
    if (state.poolRoles.size > 0 && !h.roles.some(r => state.poolRoles.has(r))) return false;
    return true;
  });

  if (state.poolSort === "diff") {
    list.sort((a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name));
  } else if (state.poolSort === "role") {
    list.sort((a, b) => (roleOrder[a.primaryRole] || 9) - (roleOrder[b.primaryRole] || 9) || a.difficulty - b.difficulty || a.name.localeCompare(b.name));
  } else {
    list.sort((a, b) => (tavOrder[a.tavPos] || 9) - (tavOrder[b.tavPos] || 9) || a.difficulty - b.difficulty || a.name.localeCompare(b.name));
  }

  if (teamPoolCountEl) {
    const hasFilter = state.poolDiffs.size > 0 || state.poolRoles.size > 0;
    teamPoolCountEl.textContent = hasFilter ? `${list.length} / ${HEROES.length} Helden` : `${HEROES.length} Helden`;
  }

  if (list.length === 0) {
    teamPoolGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;padding:16px;">Keine Helden für diese Filterauswahl.</div>`;
    return;
  }

  teamPoolGrid.innerHTML = list.map(h => {
    const rMeta = ROLE_META[h.primaryRole];
    const rngEmoji = h.isMelee ? "🗡️" : "🏹";
    const rngTip = h.isMelee ? "Nahkampf" : "Fernkampf";
    const inTeam = inTeamIds.has(h.id);
    return `
      <button type="button" class="team-pool-tile${inTeam ? " in-team" : ""}" data-pool-pick="${h.id}" title="${escapeHtml(h.name)} für ${targetLbl} auswählen">
        <span class="team-pool-icon">${renderIconInner(h)}</span>
        <span class="team-pool-info">
          <span class="team-pool-name">${escapeHtml(h.name)}</span>
          <span class="team-pool-meta">
            <span class="tile-icons-inline">
              <span title="${escapeHtml(rMeta.title)}">${rMeta.emoji}</span>
              <span title="${rngTip}">${rngEmoji}</span>
            </span>
            ${renderDiffDots(h.difficulty)}
          </span>
        </span>
      </button>
    `;
  }).join("");
}

let toastTimer = null;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

function setTeamPoolOpen(open) {
  state.poolOpen = !!open;
  if (teamPoolDrawer) teamPoolDrawer.classList.toggle("open", state.poolOpen);
  if (teamPoolToggleBtn) teamPoolToggleBtn.setAttribute("aria-expanded", state.poolOpen ? "true" : "false");
  if (teamPoolToggleLbl) {
    teamPoolToggleLbl.textContent = state.poolOpen ? "Helden-Auswahl schließen ▴" : "Manuell aus 40 Helden wählen ▾";
  }
  renderTeamsTab();
}

function renderTeamsTab() {
  tsizeBtns.forEach(b => b.classList.toggle("active", Number(b.dataset.tsize) === state.teamSize));
  tdiffBtns.forEach(b => b.classList.toggle("active", state.allowedDiffs.has(Number(b.dataset.tdiff))));
  if (teamPoolDrawer) teamPoolDrawer.classList.toggle("open", state.poolOpen);

  while (state.rolledSlots.length < state.teamSize) {
    state.rolledSlots.push({ heroId: null, locked: false });
  }
  if (state.rolledSlots.length > state.teamSize) {
    state.rolledSlots = state.rolledSlots.slice(0, state.teamSize);
  }
  if (state.activeSlot >= state.teamSize) state.activeSlot = 0;

  const activeHeroes = state.rolledSlots.map(s => heroById.get(s.heroId)).filter(Boolean);

  rolledGrid.innerHTML = state.rolledSlots.map((slot, idx) => {
    const h = heroById.get(slot.heroId);
    const isTarget = state.poolOpen && idx === state.activeSlot;
    const slotLbl = `Spieler ${idx + 1}`;
    const rerollTip = `Nur Spieler ${idx + 1} neu würfeln`;
    if (!h) {
      return `
        <div class="slot-card${isTarget ? " active-target" : ""}" data-select-slot="${idx}">
          <div class="slot-card-top">
            <span class="slot-player-lbl">${slotLbl}${isTarget ? ' <span class="slot-target-pill">aktiv</span>' : ""}</span>
            <div class="slot-actions">
              <button type="button" class="slot-icon-btn" data-reroll-slot="${idx}" title="${rerollTip}">🔄</button>
            </div>
          </div>
          <div class="slot-empty-state" data-pick-slot="${idx}">+ Held auswählen</div>
          <button type="button" class="slot-change-btn" data-pick-slot="${idx}">+ Held wählen</button>
        </div>
      `;
    }
    const rMeta = ROLE_META[h.primaryRole];
    const tav = TAVERN_META[h.tavPos];
    const rngEmoji = h.isMelee ? "🗡️" : "🏹";
    return `
      <div class="slot-card${slot.locked ? " locked" : ""}${isTarget ? " active-target" : ""}" data-select-slot="${idx}">
        <div class="slot-card-top">
          <span class="slot-player-lbl">${slotLbl}${isTarget ? ' <span class="slot-target-pill">aktiv</span>' : ""}</span>
          <div class="slot-actions">
            <button type="button" class="slot-icon-btn${slot.locked ? " locked" : ""}" data-lock-slot="${idx}" title="${slot.locked ? "Fixierung lösen" : "Helden behalten"}">${slot.locked ? "🔒" : "🔓"}</button>
            <button type="button" class="slot-icon-btn" data-reroll-slot="${idx}" title="${rerollTip}">🔄</button>
            <button type="button" class="slot-icon-btn" data-clear-slot="${idx}" title="Platz leeren">&times;</button>
          </div>
        </div>
        <button type="button" class="slot-hero-btn" data-open-hero="${h.id}" title="Details zu ${escapeHtml(h.name)} öffnen">
          <span class="slot-hero-img">${renderIconInner(h)}</span>
          <span class="slot-hero-info">
            <span class="slot-hero-name">${escapeHtml(h.name)}</span>
            <span class="slot-hero-tag">${escapeHtml(h.tag)}</span>
            <span class="tile-meta-row" style="margin-top:3px;">
              <span>${rMeta.emoji} ${rMeta.short}</span>
              <span>${rngEmoji} ${h.isMelee ? "Nah" : "Fern"}</span>
            </span>
          </span>
        </button>
        <div class="slot-card-foot">
          <span style="display:inline-flex;align-items:center;gap:5px;">${renderDiffDots(h.difficulty)} ${DIFF_LABELS[h.difficulty]}</span>
          <span style="display:inline-flex;align-items:center;gap:5px;" data-tip="tavern" title="${escapeHtml(tav.name)}">${renderTavernSvg(h.tavPos, 13)} ${escapeHtml(tav.short)}</span>
        </div>
        <button type="button" class="slot-change-btn" data-pick-slot="${idx}">Held wechseln</button>
      </div>
    `;
  }).join("");

  // Slim 1-line Team evaluation
  const meleeCnt = activeHeroes.filter(h => h.isMelee).length;
  const rangedCnt = activeHeroes.length - meleeCnt;
  const roleChecks = ["Tank", "AoE", "DPS", "Support"].map(r => ({
    role: r,
    ok: activeHeroes.some(h => h.roles.includes(r))
  }));

  const missingRoles = roleChecks.filter(c => !c.ok).map(c => ROLE_META[c.role].short);
  let hintText = "Sehr rundes Team – alle 4 Rollen abgedeckt.";
  if (activeHeroes.length === 0) {
    hintText = "Klicke unten Helden an oder würfle ein Team.";
  } else if (activeHeroes.length < state.teamSize) {
    hintText = `${activeHeroes.length} von ${state.teamSize} Plätzen belegt.`;
  } else if (state.teamSize === 1) {
    hintText = "Solo-Pick: Achte auf Waveclear oder Sustain (Rest über Items ausgleichen).";
  } else if (state.teamSize < 4 && missingRoles.length > 0) {
    hintText = `Bei ${state.teamSize} Spielern normal – ${missingRoles.join(" / ")} über Items ausgleichbar.`;
  } else if (missingRoles.length > 0) {
    hintText = `Es fehlt noch: ${missingRoles.join(", ")}.`;
  }

  genEvalEl.innerHTML = `
    <div class="gen-eval-row">
      <span data-tip="melee">🗡️ Nah: <strong>${meleeCnt}</strong></span>
      <span data-tip="ranged">🏹 Fern: <strong>${rangedCnt}</strong></span>
    </div>
    <div class="gen-eval-row">
      ${roleChecks.map(c => c.ok
        ? `<span class="role-chip-ok" data-tip="${c.role}">&#10003; ${ROLE_META[c.role].emoji} ${ROLE_META[c.role].short}</span>`
        : `<span class="role-chip-miss" data-tip="${c.role}">${ROLE_META[c.role].emoji} ${ROLE_META[c.role].short}</span>`
      ).join("")}
    </div>
    <span class="gen-hint">${escapeHtml(hintText)}</span>
  `;

  renderTeamPool();
  renderCombos();
}

function renderCombos() {
  comboSizeBtns.forEach(b => b.classList.toggle("active", b.dataset.csize === state.comboSizeFilter));
  comboDiffBtns.forEach(b => b.classList.toggle("active", b.dataset.cdiff === state.comboDiffFilter));
  const list = TEAM_COMBOS.filter(c => {
    if (state.comboSizeFilter !== "ALL" && String(c.size) !== state.comboSizeFilter) return false;
    if (state.comboDiffFilter !== "ALL" && String(c.difficulty) !== state.comboDiffFilter) return false;
    return true;
  });
  if (combosCountEl) {
    combosCountEl.textContent = `${list.length} ${list.length === 1 ? "Vorschlag" : "Vorschläge"}`;
  }

  combosGrid.innerHTML = list.map(c => `
    <article class="combo-card">
      <div class="combo-top">
        <div>
          <h3 class="combo-title">${escapeHtml(c.name)}</h3>
          <div class="combo-badges">
            <span class="meta-tag highlight">👥 ${c.size} Spieler</span>
            <span class="meta-tag" style="display:inline-flex;align-items:center;gap:5px;"><span class="diff-pip d${c.difficulty}"></span>${escapeHtml(c.diffLabel)}</span>
          </div>
        </div>
        <button type="button" class="combo-load-btn" data-load-combo="${c.id}">In Planer laden</button>
      </div>
      <div class="combo-heroes">
        ${c.heroes.map(hid => {
          const h = heroById.get(hid);
          if (!h) return "";
          return `
            <button type="button" class="combo-hero-pill" data-open-hero="${h.id}" title="Details zu ${escapeHtml(h.name)} öffnen">
              ${h.icon ? `<img src="${h.icon}" alt="" width="26" height="26">` : ""}
              <span>${ROLE_META[h.primaryRole].emoji} ${escapeHtml(h.name)}</span>
            </button>
          `;
        }).join("")}
      </div>
      <p class="combo-why">${escapeHtml(c.why)}</p>
    </article>
  `).join("");
}

/* ---------------- TAB 3: ITEMS ---------------- */
function matchesItemFilter(item) {
  if (state.itemPhases.size > 0 && !state.itemPhases.has(item.phase)) return false;
  if (state.itemRoles.size > 0 && !(item.roles || []).some(r => state.itemRoles.has(r))) return false;
  if (state.itemSearch) {
    const q = state.itemSearch.toLowerCase();
    const hay = [
      item.name, item.costLabel, item.effect, item.forWhom,
      SHOP_META[item.shop].name, PHASE_META[item.phase].label,
      ...(item.roles || [])
    ].join(" ").toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function renderItemsList() {
  const filtered = ITEMS.filter(matchesItemFilter);
  const hasFilter = state.itemSearch.length > 0 || state.itemPhases.size > 0 || state.itemRoles.size > 0;
  itemCountEl.textContent = hasFilter ? `${filtered.length} / ${ITEMS.length} Items` : `${ITEMS.length} Items`;

  if (filtered.length === 0) {
    itemsListContainer.innerHTML = `<div class="empty-state">Keine Items für die aktuelle Filterauswahl gefunden.</div>`;
    return;
  }

  let groups = [];
  if (state.itemGroupBy === "phase") {
    groups = [
      { key: "early", icon: "", title: "Early Game" },
      { key: "mid", icon: "", title: "Mid Game" },
      { key: "endgame", icon: "", title: "Endgame" },
      { key: "potion", icon: "<span>🧪</span>", title: "Notfall-Tränke" }
    ].map(g => ({
      icon: g.icon,
      title: g.title,
      items: filtered.filter(it => it.phase === g.key).sort((a, b) => a.cost - b.cost)
    })).filter(g => g.items.length > 0);
  } else if (state.itemGroupBy === "role") {
    const activeRoles = state.itemRoles.size > 0 ? ["Tank", "AoE", "DPS", "Support"].filter(r => state.itemRoles.has(r)) : ["Tank", "AoE", "DPS", "Support"];
    groups = activeRoles.map(r => ({
      icon: `<span>${ROLE_META[r].emoji}</span>`,
      title: ROLE_META[r].title,
      items: filtered.filter(it => (it.roles || []).includes(r)).sort((a, b) => a.cost - b.cost)
    })).filter(g => g.items.length > 0);
  } else {
    groups = [{
      icon: "",
      title: "Alle Items nach Preis",
      items: filtered.slice().sort((a, b) => a.cost - b.cost)
    }];
  }

  itemsListContainer.innerHTML = groups.map(g => `
    <section class="group-section">
      <div class="group-header">
        <div class="group-title-wrap">
          ${g.icon}
          <h2 class="group-title">${escapeHtml(g.title)}</h2>
        </div>
        <span class="group-count">${g.items.length}</span>
      </div>
      <div class="items-grid">
        ${g.items.map(it => {
          const s = SHOP_META[it.shop];
          const p = PHASE_META[it.phase];
          const roleIcons = (it.roles || []).map(r => `<span data-tip="${r}" title="${escapeHtml(ROLE_META[r].title)}">${ROLE_META[r].emoji}</span>`).join(" ");
          return `
            <article id="item-card-${it.id}" class="item-card">
              <div class="item-card-icon">${renderIconInner(it)}</div>
              <div class="item-card-body">
                <div class="item-card-top">
                  <span class="item-card-name">${escapeHtml(it.name)}</span>
                  <span class="item-card-cost">${escapeHtml(it.costLabel)}</span>
                </div>
                <div class="item-card-meta">
                  <span class="shop-pill" title="Shop-Position rechts vom Portal: ${s.pos}">
                    ${renderShopSvg(it.shop, 11)}
                    <span>${s.emoji} ${escapeHtml(s.name)} (${s.pos})</span>
                  </span>
                  <span class="shop-pill">${escapeHtml(p.short)}</span>
                </div>
                <div class="item-card-effect">${escapeHtml(it.effect)}</div>
                <div class="item-card-foot">
                  <div class="item-card-for">${escapeHtml(it.forWhom)}</div>
                  <div class="item-role-row">${roleIcons}</div>
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `).join("");
}

function syncItemFilterUI() {
  itemPhaseBtns.forEach(b => b.classList.toggle("active", state.itemPhases.has(b.dataset.itemPhase)));
  itemRoleBtns.forEach(b => b.classList.toggle("active", state.itemRoles.has(b.dataset.itemRole)));
  itemSortBtns.forEach(b => b.classList.toggle("active", b.dataset.itemSort === state.itemGroupBy));
  if (ddLabelItemSort) ddLabelItemSort.textContent = ITEM_SORT_LABELS[state.itemGroupBy] || "Phase";
  const hasFilter = state.itemSearch.length > 0 || state.itemPhases.size > 0 || state.itemRoles.size > 0;
  if (itemResetBtn) itemResetBtn.classList.toggle("visible", hasFilter);
}

function jumpToItem(itemId) {
  closeModal();
  state.itemSearch = "";
  state.itemPhases.clear();
  state.itemRoles.clear();
  itemSearchInput.value = "";
  itemSearchClear.classList.remove("visible");
  closeAllDropdowns();
  syncItemFilterUI();
  renderItemsList();
  setTab("items");
  requestAnimationFrame(() => {
    const el = document.getElementById("item-card-" + itemId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("flash-highlight");
      setTimeout(() => el.classList.remove("flash-highlight"), 2200);
    }
  });
}

/* ---------------- MODAL ---------------- */
function openModalIfMobile() {
  if (window.innerWidth <= 900) {
    const hero = heroById.get(state.selectedId) || HEROES[0];
    modalDetailBody.innerHTML = buildDetailHtml(hero);
    detailModal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
}

function closeModal() {
  detailModal.classList.remove("open");
  document.body.style.overflow = "";
}

/* ---------------- FLOATING TOOLTIPS ---------------- */
const floatingTipEl = document.getElementById("floating-tip");
const ftTitleEl = document.getElementById("ft-title");
const ftBodyEl = document.getElementById("ft-body");
function showTooltip(target, key) {
  const info = TIPS[key];
  if (!info || !floatingTipEl) return;
  ftTitleEl.textContent = info.title;
  ftBodyEl.textContent = info.body;
  floatingTipEl.classList.add("show");
  floatingTipEl.setAttribute("aria-hidden", "false");
  const r = target.getBoundingClientRect();
  const tw = floatingTipEl.offsetWidth || 260;
  const th = floatingTipEl.offsetHeight || 72;
  let left = r.left + r.width / 2 - tw / 2;
  left = Math.max(10, Math.min(window.innerWidth - tw - 10, left));
  let top = r.bottom + 8;
  if (top + th > window.innerHeight - 10) top = r.top - th - 8;
  floatingTipEl.style.left = left + "px";
  floatingTipEl.style.top = Math.max(10, top) + "px";
}
function hideTooltip() {
  if (!floatingTipEl) return;
  floatingTipEl.classList.remove("show");
  floatingTipEl.setAttribute("aria-hidden", "true");
}
document.addEventListener("mouseover", e => {
  const t = e.target.closest("[data-tip]");
  if (t) showTooltip(t, t.dataset.tip);
});
document.addEventListener("mouseout", e => {
  if (e.target.closest("[data-tip]")) hideTooltip();
});
document.addEventListener("focusin", e => {
  const t = e.target.closest("[data-tip]");
  if (t) showTooltip(t, t.dataset.tip);
});
document.addEventListener("focusout", e => {
  if (e.target.closest("[data-tip]")) hideTooltip();
});
window.addEventListener("scroll", hideTooltip, true);

/* ---------------- EVENTS ---------------- */
tabBtns.forEach(btn => btn.addEventListener("click", () => { hideTooltip(); setTab(btn.dataset.tab); window.scrollTo(0, 0); }));

searchInput.addEventListener("input", () => {
  state.search = searchInput.value.trim();
  searchClear.classList.toggle("visible", state.search.length > 0);
  syncHeroFilterUI();
  renderHeroList();
});
searchClear.addEventListener("click", () => {
  searchInput.value = ""; state.search = ""; searchClear.classList.remove("visible");
  syncHeroFilterUI();
  renderHeroList(); searchInput.focus();
});

heroDiffBtns.forEach(b => b.addEventListener("click", () => {
  const d = Number(b.dataset.heroDiff);
  if (state.diffs.has(d)) state.diffs.delete(d); else state.diffs.add(d);
  syncHeroFilterUI();
  renderHeroList();
}));

roleToggleBtns.forEach(b => b.addEventListener("click", () => {
  const r = b.dataset.roleToggle;
  if (state.roles.has(r)) state.roles.delete(r); else state.roles.add(r);
  syncHeroFilterUI();
  renderHeroList();
}));

ddTriggers.forEach(trig => {
  trig.addEventListener("click", e => {
    e.stopPropagation();
    hideTooltip();
    const key = trig.dataset.ddTrigger;
    const menu = document.querySelector(`[data-dd-menu="${key}"]`);
    const isOpen = menu.classList.contains("open");
    closeAllDropdowns();
    if (!isOpen) {
      menu.classList.add("open");
      trig.classList.add("open");
      trig.setAttribute("aria-expanded", "true");
    }
  });
});

heroSortBtns.forEach(b => b.addEventListener("click", () => {
  state.groupBy = b.dataset.heroSort;
  closeAllDropdowns();
  syncHeroFilterUI();
  renderHeroList();
}));

if (heroResetBtn) {
  heroResetBtn.addEventListener("click", () => {
    state.search = "";
    state.diffs.clear();
    state.roles.clear();
    searchInput.value = "";
    searchClear.classList.remove("visible");
    closeAllDropdowns();
    syncHeroFilterUI();
    renderHeroList();
  });
}

document.addEventListener("click", e => {
  if (!e.target.closest(".dd-wrap")) closeAllDropdowns();
});

heroListCol.addEventListener("click", e => {
  const tile = e.target.closest("[data-hero-id]");
  if (!tile) return;
  state.selectedId = tile.dataset.heroId;
  renderHeroList();
  renderDetail();
  openModalIfMobile();
});

function handleDetailClick(e) {
  const tabBtn = e.target.closest("[data-detail-tab]");
  if (tabBtn) {
    state.detailTab = tabBtn.dataset.detailTab;
    renderDetail();
    return;
  }
  const itemBtn = e.target.closest("[data-jump-item]");
  if (itemBtn) jumpToItem(itemBtn.dataset.jumpItem);
}
heroDetailCol.addEventListener("click", handleDetailClick);
modalDetailBody.addEventListener("click", handleDetailClick);

// Teams tab events (Option T1-C with collapsible drawer)
teamSubtabBtns.forEach(b => b.addEventListener("click", () => {
  hideTooltip();
  setTeamsSubTab(b.dataset.teamSubtab);
}));

if (teamPoolToggleBtn) {
  teamPoolToggleBtn.addEventListener("click", () => setTeamPoolOpen(!state.poolOpen));
}
if (teamPoolCloseBtn) {
  teamPoolCloseBtn.addEventListener("click", () => setTeamPoolOpen(false));
}

tsizeBtns.forEach(b => b.addEventListener("click", () => {
  state.teamSize = Number(b.dataset.tsize);
  if (state.activeSlot >= state.teamSize) state.activeSlot = 0;
  rollTeam();
}));

tdiffBtns.forEach(b => b.addEventListener("click", () => {
  const d = Number(b.dataset.tdiff);
  if (state.allowedDiffs.has(d)) {
    if (state.allowedDiffs.size === 1) return;
    state.allowedDiffs.delete(d);
  } else {
    state.allowedDiffs.add(d);
  }
  rollTeam();
}));

if (genClearBtn) {
  genClearBtn.addEventListener("click", () => {
    state.rolledSlots = Array.from({ length: state.teamSize }, () => ({ heroId: null, locked: false }));
    state.activeSlot = 0;
    setTeamPoolOpen(true);
  });
}

genRollBtn.addEventListener("click", () => rollTeam());

rolledGrid.addEventListener("click", e => {
  const lockBtn = e.target.closest("[data-lock-slot]");
  if (lockBtn) {
    e.stopPropagation();
    const idx = Number(lockBtn.dataset.lockSlot);
    state.rolledSlots[idx].locked = !state.rolledSlots[idx].locked;
    renderTeamsTab();
    return;
  }
  const rerollBtn = e.target.closest("[data-reroll-slot]");
  if (rerollBtn) {
    e.stopPropagation();
    rollTeam(Number(rerollBtn.dataset.rerollSlot));
    return;
  }
  const clearBtn = e.target.closest("[data-clear-slot]");
  if (clearBtn) {
    e.stopPropagation();
    const idx = Number(clearBtn.dataset.clearSlot);
    state.rolledSlots[idx] = { heroId: null, locked: false };
    state.activeSlot = idx;
    setTeamPoolOpen(true);
    return;
  }
  const pickBtn = e.target.closest("[data-pick-slot]");
  if (pickBtn) {
    e.stopPropagation();
    state.activeSlot = Number(pickBtn.dataset.pickSlot);
    setTeamPoolOpen(true);
    if (teamPoolDrawer) teamPoolDrawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }
  const openBtn = e.target.closest("[data-open-hero]");
  if (openBtn) {
    e.stopPropagation();
    openHeroFromAnywhere(openBtn.dataset.openHero);
    return;
  }
  const slotCard = e.target.closest("[data-select-slot]");
  if (slotCard) {
    state.activeSlot = Number(slotCard.dataset.selectSlot);
    if (state.poolOpen) renderTeamsTab();
  }
});

poolDiffBtns.forEach(b => b.addEventListener("click", () => {
  const d = Number(b.dataset.poolDiff);
  if (state.poolDiffs.has(d)) state.poolDiffs.delete(d); else state.poolDiffs.add(d);
  renderTeamPool();
}));

poolRoleBtns.forEach(b => b.addEventListener("click", () => {
  const r = b.dataset.poolRole;
  if (state.poolRoles.has(r)) state.poolRoles.delete(r); else state.poolRoles.add(r);
  renderTeamPool();
}));

poolSortBtns.forEach(b => b.addEventListener("click", () => {
  state.poolSort = b.dataset.poolSort;
  closeAllDropdowns();
  renderTeamPool();
}));

if (teamPoolGrid) {
  teamPoolGrid.addEventListener("click", e => {
    const btn = e.target.closest("[data-pool-pick]");
    if (!btn) return;
    const heroId = btn.dataset.poolPick;
    const h = heroById.get(heroId);
    const idx = state.activeSlot;
    const existingIdx = state.rolledSlots.slice(0, state.teamSize).findIndex(s => s.heroId === heroId);
    if (existingIdx !== -1 && existingIdx !== idx) {
      const prev = state.rolledSlots[idx];
      state.rolledSlots[idx] = { heroId, locked: true };
      state.rolledSlots[existingIdx] = prev && prev.heroId ? { heroId: prev.heroId, locked: prev.locked } : { heroId: null, locked: false };
    } else {
      state.rolledSlots[idx] = { heroId, locked: true };
    }
    if (h) showToast(`${h.name} → Spieler ${idx + 1}`);
    const nextEmpty = state.rolledSlots.slice(0, state.teamSize).findIndex(s => !s.heroId);
    if (nextEmpty !== -1) state.activeSlot = nextEmpty;
    else state.activeSlot = (idx + 1) % state.teamSize;
    renderTeamsTab();
  });
}

comboSizeBtns.forEach(b => b.addEventListener("click", () => {
  state.comboSizeFilter = b.dataset.csize;
  renderCombos();
}));

comboDiffBtns.forEach(b => b.addEventListener("click", () => {
  state.comboDiffFilter = b.dataset.cdiff;
  renderCombos();
}));

combosGrid.addEventListener("click", e => {
  const loadBtn = e.target.closest("[data-load-combo]");
  if (loadBtn) {
    const combo = TEAM_COMBOS.find(c => c.id === loadBtn.dataset.loadCombo);
    if (combo) {
      state.teamSize = combo.size;
      state.allowedDiffs = new Set([combo.difficulty]);
      state.rolledSlots = combo.heroes.map(hid => ({ heroId: hid, locked: false }));
      state.activeSlot = 0;
      setTeamsSubTab("builder");
      renderTeamsTab();
      document.getElementById("tab-teams").scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return;
  }
  const openBtn = e.target.closest("[data-open-hero]");
  if (openBtn) openHeroFromAnywhere(openBtn.dataset.openHero);
});

// Items tab events (M2 style)
itemSearchInput.addEventListener("input", () => {
  state.itemSearch = itemSearchInput.value.trim();
  itemSearchClear.classList.toggle("visible", state.itemSearch.length > 0);
  syncItemFilterUI();
  renderItemsList();
});
itemSearchClear.addEventListener("click", () => {
  itemSearchInput.value = ""; state.itemSearch = ""; itemSearchClear.classList.remove("visible");
  syncItemFilterUI();
  renderItemsList(); itemSearchInput.focus();
});
itemPhaseBtns.forEach(b => b.addEventListener("click", () => {
  const p = b.dataset.itemPhase;
  if (state.itemPhases.has(p)) state.itemPhases.delete(p); else state.itemPhases.add(p);
  syncItemFilterUI();
  renderItemsList();
}));
itemRoleBtns.forEach(b => b.addEventListener("click", () => {
  const r = b.dataset.itemRole;
  if (state.itemRoles.has(r)) state.itemRoles.delete(r); else state.itemRoles.add(r);
  syncItemFilterUI();
  renderItemsList();
}));
itemSortBtns.forEach(b => b.addEventListener("click", () => {
  state.itemGroupBy = b.dataset.itemSort;
  closeAllDropdowns();
  syncItemFilterUI();
  renderItemsList();
}));
if (itemResetBtn) {
  itemResetBtn.addEventListener("click", () => {
    state.itemSearch = "";
    state.itemPhases.clear();
    state.itemRoles.clear();
    itemSearchInput.value = "";
    itemSearchClear.classList.remove("visible");
    closeAllDropdowns();
    syncItemFilterUI();
    renderItemsList();
  });
}

modalCloseBtn.addEventListener("click", closeModal);
detailModal.addEventListener("click", e => { if (e.target === detailModal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeAllDropdowns(); hideTooltip(); if (detailModal.classList.contains("open")) closeModal(); } });

// Initial render
syncHeroFilterUI();
syncItemFilterUI();
renderHeroList();
renderDetail();
state.rolledSlots = ["tauren-soldier", "blood-mage", "priestress-of-the-moon", "chevalier"].map(id => ({ heroId: id, locked: false }));
renderTeamsTab();
renderItemsList();
