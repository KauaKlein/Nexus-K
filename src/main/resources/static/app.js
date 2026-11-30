/**
 * NEXUS K — Front-end (Layout Dark Graphite)
 * Consome /api/jogos (GET, POST, PUT, DELETE)
 */

const API_URL = "/api/jogos";
const API_FINANCAS = "/api/financas";
const API_AUTH = "/api/auth";
const API_MERCADO_NOTICIAS = "/api/mercado/noticias";
const API_ROTINAS = "/api/rotinas";
const API_COMPARADOR = "/api/comparador";
const API_ADMIN = "/api/admin";

const state = {
  usuario: null,
  googleEnabled: false,
  authMode: "login", // login | register
  mercadoInicializado: false,
  chartSymbol: "FX_IDC:USDBRL",
  acoes: [],
  acaoAtivaSymbol: null,
  stockPickerCat: "todas",
  stockPickerBusca: "",
  rotinas: [],
  comparador: [],
  compFiltroStatus: "todos",
  compSort: "recentes",
  adminUsuarios: [],
  itens: [],
  financas: [],
  busca: "",
  filtroTab: "todos", // todos | estoque | vendidos
  finFiltroTipo: "todos", // todos | ENTRADA | SAIDA
  finFiltroCategoria: "todas",
  finCatMode: "SAIDA", // SAIDA | ENTRADA
  viewMode: "grid",   // grid | table
  activeNav: "dashboard",
};

const els = {
  authScreen: document.getElementById("auth-screen"),
  appLayout: document.getElementById("app-layout"),
  tabAuthLogin: document.getElementById("tab-auth-login"),
  tabAuthRegister: document.getElementById("tab-auth-register"),
  authNomeGroup: document.getElementById("auth-nome-group"),
  authNome: document.getElementById("auth-nome"),
  authEmail: document.getElementById("auth-email"),
  authSenha: document.getElementById("auth-senha"),
  authError: document.getElementById("auth-error"),
  btnAuthSubmit: document.getElementById("btn-auth-submit"),
  btnGoogleLogin: document.getElementById("btn-google-login"),
  formAuth: document.getElementById("form-auth"),
  profileAvatar: document.getElementById("profile-avatar"),
  profileName: document.getElementById("profile-name"),
  btnLogout: document.getElementById("btn-logout"),
  btnLogoutMobile: document.getElementById("btn-logout-mobile"),
  statusApi: document.getElementById("status-api"),
  inputBusca: document.getElementById("input-busca"),
  navCountAll: document.getElementById("nav-count-all"),
  navCountFinancas: document.getElementById("nav-count-financas"),
  navCountAcoes: document.getElementById("nav-count-acoes"),
  navCountRotinas: document.getElementById("nav-count-rotinas"),
  navCountComparador: document.getElementById("nav-count-comparador"),
  navCountUsuarios: document.getElementById("nav-count-usuarios"),
  navItemAdmin: document.getElementById("nav-item-admin"),
  mobileNavAdmin: document.getElementById("mobile-nav-admin"),
  sidebarTopProfits: document.getElementById("sidebar-top-profits"),
  marketView: document.getElementById("dashboard-market-view"),
  tvMiniDolar: document.getElementById("tv-mini-dolar"),
  tvMiniIbov: document.getElementById("tv-mini-ibov"),
  tvMiniBtc: document.getElementById("tv-mini-btc"),
  tvMainChart: document.getElementById("tv-main-chart"),
  marketNewsList: document.getElementById("market-news-list"),
  btnReloadNews: document.getElementById("btn-reload-news"),
  homeRotinasSection: document.getElementById("home-rotinas-section"),
  homeRotinasGrid: document.getElementById("home-rotinas-grid"),
  btnHomeReloadRotinas: document.getElementById("btn-home-reload-rotinas"),
  acoesView: document.getElementById("acoes-view"),
  btnAdicionarAcao: document.getElementById("btn-adicionar-acao"),
  acoesEmptyState: document.getElementById("acoes-empty-state"),
  acoesEmptySuggestions: document.getElementById("acoes-empty-suggestions"),
  acoesMiniGrid: document.getElementById("acoes-mini-grid"),
  acoesMainPanel: document.getElementById("acoes-main-panel"),
  acoesAssetTabs: document.getElementById("acoes-asset-tabs"),
  tvAcoesMainChart: document.getElementById("tv-acoes-main-chart"),
  modalAcao: document.getElementById("modal-acao"),
  acaoBusca: document.getElementById("acao-busca"),
  stockPickerList: document.getElementById("stock-picker-list"),
  formAcaoCustom: document.getElementById("form-acao-custom"),
  acaoCustomTicker: document.getElementById("acao-custom-ticker"),
  acaoCustomExchange: document.getElementById("acao-custom-exchange"),
  rotinasView: document.getElementById("rotinas-view"),
  btnNovaRotina: document.getElementById("btn-nova-rotina"),
  rotinasEmptyState: document.getElementById("rotinas-empty-state"),
  rotinasList: document.getElementById("rotinas-list"),
  rotinaResultadoPanel: document.getElementById("rotina-resultado-panel"),
  rotinaResultadoTitulo: document.getElementById("rotina-resultado-titulo"),
  rotinaResultadoMeta: document.getElementById("rotina-resultado-meta"),
  btnRotinaMailto: document.getElementById("btn-rotina-mailto"),
  btnFecharResultadoRotina: document.getElementById("btn-fechar-resultado-rotina"),
  rotinaResultadoEmailStatus: document.getElementById("rotina-resultado-email-status"),
  rotinaResultadoChartWrap: document.getElementById("rotina-resultado-chart-wrap"),
  rotinaResultadoChart: document.getElementById("rotina-resultado-chart"),
  rotinaResultadoNoticias: document.getElementById("rotina-resultado-noticias"),
  modalRotina: document.getElementById("modal-rotina"),
  modalRotinaTitle: document.getElementById("modal-rotina-title"),
  formRotina: document.getElementById("form-rotina"),
  rotinaInputId: document.getElementById("rotina-input-id"),
  rotinaInputTipo: document.getElementById("rotina-input-tipo"),
  rotinaInputTitulo: document.getElementById("rotina-input-titulo"),
  rotinaEmpresaGroup: document.getElementById("rotina-empresa-group"),
  rotinaInputEmpresaTicker: document.getElementById("rotina-input-empresa-ticker"),
  rotinaInputEmpresaNome: document.getElementById("rotina-input-empresa-nome"),
  rotinaInputFrequencia: document.getElementById("rotina-input-frequencia"),
  rotinaInputHorario: document.getElementById("rotina-input-horario"),
  rotinaInputHome: document.getElementById("rotina-input-home"),
  rotinaInputEmail: document.getElementById("rotina-input-email"),
  rotinaInputAtiva: document.getElementById("rotina-input-ativa"),
  comparadorView: document.getElementById("comparador-view"),
  btnNovoComparador: document.getElementById("btn-novo-comparador"),
  compStatTotal: document.getElementById("comp-stat-total"),
  compStatEconomia: document.getElementById("comp-stat-economia"),
  compStatComprados: document.getElementById("comp-stat-comprados"),
  compStatCompradosSub: document.getElementById("comp-stat-comprados-sub"),
  compStatVendidos: document.getElementById("comp-stat-vendidos"),
  compStatVendidosSub: document.getElementById("comp-stat-vendidos-sub"),
  compSort: document.getElementById("comp-sort"),
  compEmptyState: document.getElementById("comp-empty-state"),
  compCardsGrid: document.getElementById("comp-cards-grid"),
  modalComparador: document.getElementById("modal-comparador"),
  modalComparadorTitle: document.getElementById("modal-comparador-title"),
  formComparador: document.getElementById("form-comparador"),
  compInputId: document.getElementById("comp-input-id"),
  compInputFotoData: document.getElementById("comp-input-foto-data"),
  compPhotoPreview: document.getElementById("comp-photo-preview"),
  compInputFotoFile: document.getElementById("comp-input-foto-file"),
  compInputFotoUrl: document.getElementById("comp-input-foto-url"),
  compInputNome: document.getElementById("comp-input-nome"),
  compInputCategoria: document.getElementById("comp-input-categoria"),
  compInputPrecoRef: document.getElementById("comp-input-preco-ref"),
  compInputLojaRef: document.getElementById("comp-input-loja-ref"),
  compInputPrecoEnc: document.getElementById("comp-input-preco-enc"),
  compInputLojaEnc: document.getElementById("comp-input-loja-enc"),
  compInputStatus: document.getElementById("comp-input-status"),
  compInputPrecoVenda: document.getElementById("comp-input-preco-venda"),
  compInputLink: document.getElementById("comp-input-link"),
  compInputObs: document.getElementById("comp-input-obs"),
  adminView: document.getElementById("admin-view"),
  btnAdminRecarregar: document.getElementById("btn-admin-recarregar"),
  btnAdminNovoUsuario: document.getElementById("btn-admin-novo-usuario"),
  adminStatTotal: document.getElementById("admin-stat-total"),
  adminStatAdmins: document.getElementById("admin-stat-admins"),
  adminStatPadrao: document.getElementById("admin-stat-padrao"),
  adminUsuariosList: document.getElementById("admin-usuarios-list"),
  modalAdminUsuario: document.getElementById("modal-admin-usuario"),
  formAdminUsuario: document.getElementById("form-admin-usuario"),
  adminNewNome: document.getElementById("admin-new-nome"),
  adminNewEmail: document.getElementById("admin-new-email"),
  adminNewSenha: document.getElementById("admin-new-senha"),
  adminNewPerms: document.getElementById("admin-new-perms"),
  heroSection: document.getElementById("dashboard-hero-section"),
  catalogSection: document.getElementById("catalog-section"),
  financasView: document.getElementById("financas-view"),
  statusFinancas: document.getElementById("status-financas"),
  btnNovaFinanca: document.getElementById("btn-nova-financa"),
  finSaldo: document.getElementById("fin-saldo"),
  finSaldoSub: document.getElementById("fin-saldo-sub"),
  finEntradas: document.getElementById("fin-entradas"),
  finEntradasSub: document.getElementById("fin-entradas-sub"),
  finSaidas: document.getElementById("fin-saidas"),
  finSaidasSub: document.getElementById("fin-saidas-sub"),
  finFiltroCategoria: document.getElementById("fin-filtro-categoria"),
  finEmptyState: document.getElementById("fin-empty-state"),
  finLista: document.getElementById("fin-lista"),
  finCategoriasResumo: document.getElementById("fin-categorias-resumo"),
  modalFinanca: document.getElementById("modal-financa"),
  modalFinancaTitle: document.getElementById("modal-financa-title"),
  formFinanca: document.getElementById("form-financa"),
  finInputId: document.getElementById("fin-input-id"),
  finInputTipo: document.getElementById("fin-input-tipo"),
  btnTipoEntrada: document.getElementById("btn-tipo-entrada"),
  btnTipoSaida: document.getElementById("btn-tipo-saida"),
  finInputDescricao: document.getElementById("fin-input-descricao"),
  finInputValor: document.getElementById("fin-input-valor"),
  finInputData: document.getElementById("fin-input-data"),
  finInputCategoria: document.getElementById("fin-input-categoria"),
  recoveryFill: document.getElementById("recovery-fill"),
  statRecoveryPct: document.getElementById("stat-recovery-pct"),
  statRecoverySub: document.getElementById("stat-recovery-sub"),
  statTotalJogosSub: document.getElementById("stat-total-jogos-sub"),
  statSoldSub: document.getElementById("stat-sold-sub"),
  statFaltaSub: document.getElementById("stat-falta-sub"),
  statTotalPreco: document.getElementById("stat-total-preco"),
  statTotalVenda: document.getElementById("stat-total-venda"),
  statLucro: document.getElementById("stat-lucro"),
  catalogTitle: document.getElementById("catalog-title"),
  tableCount: document.getElementById("table-count"),
  emptyState: document.getElementById("empty-state"),
  cardsGrid: document.getElementById("cards-grid"),
  tableWrapper: document.getElementById("table-wrapper"),
  jogosBody: document.getElementById("jogos-body"),
  btnNovoJogo: document.getElementById("btn-novo-jogo"),
  btnRecarregar: document.getElementById("btn-recarregar"),
  btnApiInfo: document.getElementById("btn-api-info"),
  btnViewGrid: document.getElementById("btn-view-grid"),
  btnViewTable: document.getElementById("btn-view-table"),
  modalJogo: document.getElementById("modal-jogo"),
  modalJogoTitle: document.getElementById("modal-jogo-title"),
  modalApi: document.getElementById("modal-api"),
  formJogo: document.getElementById("form-jogo"),
  inputId: document.getElementById("input-id"),
  inputIdLote: document.getElementById("input-id-lote"),
  inputNome: document.getElementById("input-nome"),
  inputValorPago: document.getElementById("input-valor-pago"),
  inputValorVenda: document.getElementById("input-valor-venda"),
  groupValorVenda: document.getElementById("group-valor-venda"),
  inputStatus: document.getElementById("input-status"),
  labelStatusText: document.getElementById("label-status-text"),
  inputImg: document.getElementById("input-img"),
  toastContainer: document.getElementById("toast-container"),
};

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarMoeda(valor) {
  const num = Number(valor);
  return moeda.format(Number.isFinite(num) ? num : 0);
}

function getCacheKey(name) {
  const email = state.usuario && state.usuario.email ? state.usuario.email.toLowerCase() : "anon";
  return `nexus_k_cache_${email}_${name}`;
}

function lerCache(name) {
  try {
    const raw = localStorage.getItem(getCacheKey(name));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function salvarCache(name, value) {
  try {
    localStorage.setItem(getCacheKey(name), JSON.stringify(value));
  } catch {}
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type === "error" ? "toast-error" : type === "success" ? "toast-success" : ""}`;
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function setStatus(label, statusType) {
  els.statusApi.className = `status-inline status-${statusType}`;
  els.statusApi.querySelector(".status-text").textContent = label;
}

function resolverCapa(imgUrl) {
  if (!imgUrl) return null;
  const steamMatch = imgUrl.match(/\/steam\/apps\/(\d+)\//i);
  if (steamMatch) {
    const appId = steamMatch[1];
    return {
      src: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/library_600x900.jpg`,
      heroSrc: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`,
      fallback: imgUrl,
      portrait: true,
    };
  }
  return { src: imgUrl, heroSrc: imgUrl, fallback: "", portrait: false };
}

function atualizarLabelStatusModal() {
  els.labelStatusText.textContent = els.inputStatus.checked ? "Vendido" : "Em estoque";
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!response.ok) {
    if (response.status === 401 && state.usuario && !url.startsWith(API_AUTH)) {
      mostrarLogin();
      showToast("Sua sessão expirou após a atualização. Entre novamente.", "info");
    }
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

async function carregarItens() {
  try {
    const dados = await apiRequest(API_URL);
    state.itens = Array.isArray(dados) ? dados : [];
    setStatus(`Online (${state.itens.length})`, "ok");
  } catch (err) {
    state.itens = [];
    setStatus(err.status === 404 ? "Sem /api/jogos" : `Erro ${err.message}`, "error");
  }
  renderTudo();
}

function renderTudo() {
  renderMetricas();
  renderSidebarTopProfits();
  renderCatalogo();
}

function renderMetricas() {
  const totalItens = state.itens.length;
  const vendidos = state.itens.filter((i) => Boolean(i.status));
  const estoque = state.itens.filter((i) => !i.status);

  const totalPago = state.itens.reduce((acc, i) => acc + (Number(i.valorPago) || 0), 0);
  const faturamento = vendidos.reduce((acc, i) => acc + (Number(i.valorVenda) || 0), 0);
  const lucroTotal = state.itens
    .filter((i) => i.valorVenda != null && i.valorVenda !== "")
    .reduce((acc, i) => acc + ((Number(i.valorVenda) || 0) - (Number(i.valorPago) || 0)), 0);

  const faltaRecuperar = Math.max(0, totalPago - faturamento);
  const pctRecuperado = totalPago > 0 ? Math.min(100, (faturamento / totalPago) * 100) : 0;
  const margemMedia = faturamento > 0 ? (lucroTotal / faturamento) * 100 : 0;

  els.navCountAll.textContent = String(totalItens);

  els.recoveryFill.style.width = `${pctRecuperado.toFixed(1)}%`;
  els.statRecoveryPct.textContent = `${pctRecuperado.toFixed(1)}%`;
  els.statRecoverySub.textContent =
    faltaRecuperar > 0 ? `Falta recuperar ${formatarMoeda(faltaRecuperar)}` : "100% do investimento recuperado!";

  els.statTotalJogosSub.textContent = `${totalItens} itens • ${estoque.length} em estoque`;
  els.statSoldSub.textContent = `${vendidos.length} vendas concluídas`;
  els.statFaltaSub.textContent = `Margem média de ${margemMedia.toFixed(1)}%`;

  els.statTotalPreco.textContent = formatarMoeda(totalPago);
  els.statTotalVenda.textContent = formatarMoeda(faturamento);
  els.statLucro.textContent = formatarMoeda(lucroTotal);
  els.statLucro.className = `kpi-value mono ${lucroTotal >= 0 ? "positive" : "negative"}`;
}

function renderSidebarTopProfits() {
  const comLucro = state.itens
    .filter((i) => i.valorVenda != null && i.valorVenda !== "")
    .map((i) => ({ ...i, lucro: (Number(i.valorVenda) || 0) - (Number(i.valorPago) || 0) }))
    .sort((a, b) => b.lucro - a.lucro)
    .slice(0, 5);

  els.sidebarTopProfits.innerHTML = "";
  comLucro.forEach((item) => {
    const capa = resolverCapa(item.img);
    const el = document.createElement("div");
    el.className = "mini-profit-item";
    el.innerHTML = `
      ${capa ? `<img class="mini-thumb" src="${escapeHtml(capa.src)}" alt="" loading="lazy" onerror="this.style.display='none'" />` : `<div class="mini-thumb"></div>`}
      <div class="mini-info">
        <span class="mini-name">${escapeHtml(item.nome)}</span>
        <span class="mini-sub">+${formatarMoeda(item.lucro)}</span>
      </div>
    `;
    el.addEventListener("click", () => abrirEdicao(item));
    els.sidebarTopProfits.appendChild(el);
  });
}

function getItensFiltrados() {
  const termo = state.busca.trim().toLowerCase();
  let lista = state.itens.filter((item) => {
    if (state.filtroTab === "estoque" && item.status) return false;
    if (state.filtroTab === "vendidos" && !item.status) return false;
    if (!termo) return true;
    const nome = String(item.nome ?? "").toLowerCase();
    const lote = String(item.idLote ?? "").toLowerCase();
    return nome.includes(termo) || lote.includes(termo);
  });

  if (state.filtroTab === "lucro") {
    lista = [...lista].sort((a, b) => {
      const la = a.valorVenda != null ? Number(a.valorVenda) - Number(a.valorPago) : -999999;
      const lb = b.valorVenda != null ? Number(b.valorVenda) - Number(b.valorPago) : -999999;
      return lb - la;
    });
  }
  return lista;
}

function renderCatalogo() {
  const lista = getItensFiltrados();
  els.tableCount.textContent = lista.length === 1 ? "1 jogo" : `${lista.length} jogos`;

  if (lista.length === 0) {
    els.emptyState.classList.remove("hidden");
    els.cardsGrid.classList.add("hidden");
    els.tableWrapper.classList.add("hidden");
    return;
  }

  els.emptyState.classList.add("hidden");

  if (state.viewMode === "grid") {
    els.cardsGrid.classList.remove("hidden");
    els.tableWrapper.classList.add("hidden");
    renderCardsGrid(lista);
  } else {
    els.cardsGrid.classList.add("hidden");
    els.tableWrapper.classList.remove("hidden");
    renderTableView(lista);
  }
}

function renderCardsGrid(lista) {
  els.cardsGrid.innerHTML = "";
  lista.forEach((item) => {
    const valorPago = Number(item.valorPago) || 0;
    const temVenda = item.valorVenda != null && item.valorVenda !== "";
    const valorVenda = temVenda ? Number(item.valorVenda) : null;
    const lucro = temVenda ? valorVenda - valorPago : null;
    const vendido = Boolean(item.status);
    const capa = resolverCapa(item.img ? String(item.img).trim() : "");

    const imgHtml = capa
      ? `<img
           class="${capa.portrait ? "portrait-cover" : ""}"
           src="${escapeHtml(capa.src)}"
           alt="${escapeHtml(item.nome)}"
           loading="lazy"
           onerror="${capa.fallback ? `this.onerror=null;this.classList.remove('portrait-cover');this.src='${escapeHtml(capa.fallback)}'` : `this.style.display='none'`}"
         />`
      : "";

    const lucroHtml = temVenda
      ? `<span class="profit-pill mono ${lucro >= 0 ? "positive" : "negative"}">${lucro > 0 ? "+" : ""}${formatarMoeda(lucro)}</span>`
      : `<span class="mono" style="font-size:11.5px;color:var(--text-muted)">Sem venda</span>`;

    const card = document.createElement("article");
    card.className = "game-card";
    card.innerHTML = `
      <div class="game-card-cover">
        ${imgHtml}
        <span class="card-lote-tag mono">#${escapeHtml(item.idLote ?? "-")}</span>
        <label class="card-status-chip ${vendido ? "sold" : "stock"}">
          <input type="checkbox" ${vendido ? "checked" : ""} />
          <span>${vendido ? "Vendido" : "Estoque"}</span>
        </label>
      </div>
      <div class="game-card-body">
        <h4 class="game-card-title" title="${escapeHtml(item.nome)}">${escapeHtml(item.nome)}</h4>
        <div class="game-card-prices">
          <span>Pago <strong class="mono">${formatarMoeda(valorPago)}</strong></span>
          <span>Venda <strong class="mono">${temVenda ? formatarMoeda(valorVenda) : "—"}</strong></span>
        </div>
        <div class="game-card-footer">
          ${lucroHtml}
          <div class="card-actions">
            <button class="btn-mini btn-edit" type="button">Editar</button>
            <button class="btn-mini danger btn-delete" type="button">✕</button>
          </div>
        </div>
      </div>
    `;

    card.querySelector('.card-status-chip input').addEventListener("change", (e) => {
      alternarStatus(item, e.target.checked);
    });
    card.querySelector(".btn-edit").addEventListener("click", () => abrirEdicao(item));
    card.querySelector(".btn-delete").addEventListener("click", () => excluirItem(item));
    els.cardsGrid.appendChild(card);
  });
}

function renderTableView(lista) {
  els.jogosBody.innerHTML = "";
  lista.forEach((item) => {
    const valorPago = Number(item.valorPago) || 0;
    const temVenda = item.valorVenda != null && item.valorVenda !== "";
    const valorVenda = temVenda ? Number(item.valorVenda) : null;
    const lucro = temVenda ? valorVenda - valorPago : null;
    const vendido = Boolean(item.status);
    const capa = resolverCapa(item.img ? String(item.img).trim() : "");

    const thumbHtml = capa
      ? `<div class="game-case">
           <img
             class="${capa.portrait ? "portrait-cover" : ""}"
             src="${escapeHtml(capa.src)}"
             alt="${escapeHtml(item.nome)}"
             loading="lazy"
             onerror="${capa.fallback ? `this.onerror=null;this.classList.remove('portrait-cover');this.src='${escapeHtml(capa.fallback)}'` : `this.style.display='none'`}"
           />
         </div>`
      : `<div class="game-case"></div>`;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="col-lote"><span class="lote-badge mono">#${escapeHtml(item.idLote ?? "-")}</span></td>
      <td class="col-nome">
        <div class="item-cell">${thumbHtml}<span>${escapeHtml(item.nome)}</span></div>
      </td>
      <td class="col-money mono">${formatarMoeda(valorPago)}</td>
      <td class="col-money mono">${temVenda ? formatarMoeda(valorVenda) : '<span style="color:var(--text-muted)">—</span>'}</td>
      <td class="col-money">
        ${temVenda
          ? `<span class="profit-pill mono ${lucro >= 0 ? "positive" : "negative"}">${lucro > 0 ? "+" : ""}${formatarMoeda(lucro)}</span>`
          : '<span style="color:var(--text-muted)">—</span>'}
      </td>
      <td class="col-status">
        <label class="status-toggle ${vendido ? "sold" : "stock"}">
          <input type="checkbox" ${vendido ? "checked" : ""} />
          <span>${vendido ? "Vendido" : "Em estoque"}</span>
        </label>
      </td>
      <td class="col-actions">
        <div class="actions-cell">
          <button class="btn-mini btn-edit" type="button">Editar</button>
          <button class="btn-mini danger btn-delete" type="button">Excluir</button>
        </div>
      </td>
    `;

    tr.querySelector('.status-toggle input').addEventListener("change", (e) => {
      alternarStatus(item, e.target.checked);
    });
    tr.querySelector(".btn-edit").addEventListener("click", () => abrirEdicao(item));
    tr.querySelector(".btn-delete").addEventListener("click", () => excluirItem(item));
    els.jogosBody.appendChild(tr);
  });
}

// Permissões por perfil
const MODULOS_SISTEMA = [
  { key: "dashboard", label: "Dashboard" },
  { key: "acoes", label: "Ações" },
  { key: "rotinas", label: "Rotinas" },
  { key: "comparador", label: "Comparador" },
  { key: "catalogo", label: "Catálogo" },
  { key: "financas", label: "Finanças" },
];

function temPermissao(nav) {
  if (!state.usuario) return false;
  if (nav === "admin") return Boolean(state.usuario.admin);
  if (state.usuario.admin) return true;
  const perms = Array.isArray(state.usuario.permissoes) ? state.usuario.permissoes : ["dashboard"];
  return perms.includes(nav);
}

function aplicarPermissoesUI(user) {
  const isAdmin = Boolean(user && user.admin);
  const perms = isAdmin
    ? MODULOS_SISTEMA.map((m) => m.key)
    : Array.isArray(user && user.permissoes)
      ? user.permissoes
      : ["dashboard"];

  document.querySelectorAll(".nav-item[data-nav], .mobile-nav-btn[data-nav]").forEach((btn) => {
    const nav = btn.dataset.nav;
    if (nav === "admin") {
      btn.classList.toggle("hidden", !isAdmin);
    } else {
      btn.classList.toggle("hidden", !perms.includes(nav));
    }
  });

  if (els.btnNovoJogo) {
    els.btnNovoJogo.classList.toggle("hidden", !perms.includes("catalogo"));
  }
  if (els.btnApiInfo) {
    els.btnApiInfo.classList.toggle("hidden", !isAdmin);
  }
  const sidebarProfitsSection = els.sidebarTopProfits && els.sidebarTopProfits.closest(".sidebar-section");
  if (sidebarProfitsSection) {
    sidebarProfitsSection.classList.toggle("hidden", !perms.includes("catalogo"));
  }
}

// Navegação lateral e abas
function aplicarNavegacao(nav) {
  let destino = nav;
  if (state.usuario && !temPermissao(destino)) {
    const firstAllowed = MODULOS_SISTEMA.find((m) => temPermissao(m.key));
    destino = firstAllowed ? firstAllowed.key : "dashboard";
  }

  state.activeNav = destino;
  document.querySelectorAll(".nav-item, .mobile-nav-btn").forEach((b) =>
    b.classList.toggle("active", b.dataset.nav === destino)
  );

  const isDashboard = destino === "dashboard";
  const isAcoes = destino === "acoes";
  const isRotinas = destino === "rotinas";
  const isComparador = destino === "comparador";
  const isCatalogo = destino === "catalogo";
  const isFinancas = destino === "financas";
  const isAdmin = destino === "admin";

  els.marketView.classList.toggle("hidden", !isDashboard);
  els.acoesView.classList.toggle("hidden", !isAcoes);
  els.rotinasView.classList.toggle("hidden", !isRotinas);
  els.comparadorView.classList.toggle("hidden", !isComparador);
  els.heroSection.classList.toggle("hidden", !isCatalogo);
  els.catalogSection.classList.toggle("hidden", !isCatalogo);
  els.financasView.classList.toggle("hidden", !isFinancas);
  els.adminView.classList.toggle("hidden", !isAdmin);

  const placeholders = {
    dashboard: "Buscar no painel...",
    acoes: "Filtrar suas ações...",
    rotinas: "Buscar rotinas...",
    comparador: "Buscar produtos ou lojas...",
    catalogo: "Buscar jogos ou número do lote...",
    financas: "Buscar lançamentos ou categorias...",
    admin: "Buscar usuários por nome ou e-mail...",
  };
  if (els.inputBusca) {
    els.inputBusca.placeholder = placeholders[destino] || "Buscar...";
  }

  if (isDashboard) {
    initMercadoWidgets();
    carregarNoticiasMercado();
    if (temPermissao("rotinas")) carregarBriefingsHome();
  } else if (isAcoes) {
    renderAcoesView();
  } else if (isRotinas) {
    carregarRotinas();
  } else if (isComparador) {
    carregarComparador();
  } else if (isFinancas) {
    carregarFinancas();
  } else if (isAdmin) {
    carregarAdminUsuarios();
  }
}

function setFiltroTab(tab) {
  state.filtroTab = tab;
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.filter === tab));
  renderCatalogo();
}

function setViewMode(mode) {
  state.viewMode = mode;
  els.btnViewGrid.classList.toggle("active", mode === "grid");
  els.btnViewTable.classList.toggle("active", mode === "table");
  renderCatalogo();
}

// Modais e CRUD
function abrirCriacao() {
  els.modalJogoTitle.textContent = "Novo Item";
  els.inputId.value = "";
  els.inputIdLote.value = "1";
  els.inputNome.value = "";
  els.inputValorPago.value = "";
  els.inputValorVenda.value = "";
  els.inputStatus.checked = false;
  els.inputImg.value = "";
  els.groupValorVenda.classList.add("hidden");
  atualizarLabelStatusModal();
  els.modalJogo.classList.remove("hidden");
  setTimeout(() => els.inputNome.focus(), 30);
}

function abrirEdicao(item) {
  els.modalJogoTitle.textContent = "Editar Item";
  els.inputId.value = item.id ?? "";
  els.inputIdLote.value = item.idLote ?? "";
  els.inputNome.value = item.nome ?? "";
  els.inputValorPago.value = item.valorPago ?? "";
  els.inputValorVenda.value = item.valorVenda ?? "";
  els.inputStatus.checked = Boolean(item.status);
  els.inputImg.value = item.img ?? "";
  els.groupValorVenda.classList.remove("hidden");
  atualizarLabelStatusModal();
  els.modalJogo.classList.remove("hidden");
  setTimeout(() => els.inputValorVenda.focus(), 30);
}

function fecharModais() {
  els.modalJogo.classList.add("hidden");
  els.modalFinanca.classList.add("hidden");
  els.modalApi.classList.add("hidden");
  els.modalAcao.classList.add("hidden");
  els.modalRotina.classList.add("hidden");
  els.modalComparador.classList.add("hidden");
  els.modalAdminUsuario.classList.add("hidden");
}

async function salvarItem(payload, id) {
  const isEdit = Boolean(id);
  const url = isEdit ? `${API_URL}/${id}` : API_URL;
  const method = isEdit ? "PUT" : "POST";

  try {
    await apiRequest(url, { method, body: JSON.stringify(payload) });
    showToast(isEdit ? "Item atualizado!" : "Item cadastrado!", "success");
    fecharModais();
    await carregarItens();
  } catch (err) {
    showToast(`Erro ao salvar (${err.message})`, "error");
  }
}

async function alternarStatus(item, novoStatus) {
  const payload = {
    idLote: item.idLote,
    nome: item.nome,
    valorPago: item.valorPago,
    valorVenda: item.valorVenda,
    status: novoStatus,
    img: item.img ?? "",
  };
  try {
    await apiRequest(`${API_URL}/${item.id}`, { method: "PUT", body: JSON.stringify(payload) });
    showToast(novoStatus ? `"${item.nome}" marcado como vendido.` : `"${item.nome}" voltou ao estoque.`, "success");
    await carregarItens();
  } catch (err) {
    showToast(`Erro ao atualizar status (${err.message})`, "error");
    await carregarItens();
  }
}

async function excluirItem(item) {
  if (!confirm(`Deseja excluir "${item.nome}"?`)) return;
  try {
    await apiRequest(`${API_URL}/${item.id}`, { method: "DELETE" });
    showToast(`"${item.nome}" removido.`, "success");
    await carregarItens();
  } catch (err) {
    showToast(`Erro ao excluir (${err.message})`, "error");
  }
}

// Eventos
document.querySelectorAll(".nav-item, .mobile-nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => aplicarNavegacao(btn.dataset.nav));
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => setFiltroTab(btn.dataset.filter));
});

els.btnViewGrid.addEventListener("click", () => setViewMode("grid"));
els.btnViewTable.addEventListener("click", () => setViewMode("table"));
els.btnNovoJogo.addEventListener("click", abrirCriacao);
els.btnRecarregar.addEventListener("click", () => {
  carregarItens();
  carregarFinancas();
  if (temPermissao("rotinas")) {
    carregarRotinas();
    carregarBriefingsHome();
  }
  if (temPermissao("comparador")) carregarComparador();
  if (state.usuario && state.usuario.admin) carregarAdminUsuarios();
});
els.btnApiInfo.addEventListener("click", () => els.modalApi.classList.remove("hidden"));
els.inputStatus.addEventListener("change", atualizarLabelStatusModal);

els.inputBusca.addEventListener("input", (e) => {
  state.busca = e.target.value;
  if (state.activeNav === "financas") renderFinancas();
  else if (state.activeNav === "acoes") renderAcoesMiniGrid();
  else if (state.activeNav === "comparador") renderComparador();
  else if (state.activeNav === "rotinas") renderRotinas();
  else if (state.activeNav === "admin") renderAdminUsuarios();
  else renderCatalogo();
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", fecharModais);
});

[els.modalJogo, els.modalApi, els.modalAcao, els.modalRotina, els.modalComparador, els.modalAdminUsuario].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) fecharModais();
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharModais();
});

els.formJogo.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = els.inputId.value.trim();
  const rawVenda = els.inputValorVenda.value.trim();
  const valorVenda = id && rawVenda !== "" ? Number(rawVenda) : null;
  const payload = {
    idLote: Number(els.inputIdLote.value),
    nome: els.inputNome.value.trim(),
    valorPago: Number(els.inputValorPago.value),
    valorVenda,
    status: els.inputStatus.checked,
    img: els.inputImg.value.trim(),
  };
  await salvarItem(payload, id);
});

// ================= MÓDULO FINANÇAS (/api/financas) =================
function setStatusFinancas(texto, tipo) {
  els.statusFinancas.textContent = texto;
  els.statusFinancas.className = `financas-status ${tipo}`;
}

function formatarDataBr(isoDate) {
  if (!isoDate) return "—";
  const partes = String(isoDate).split("-");
  if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
  return String(isoDate);
}

async function carregarFinancas() {
  try {
    const dados = await apiRequest(API_FINANCAS);
    state.financas = Array.isArray(dados) ? dados : [];
    setStatusFinancas(`Conectado (${state.financas.length})`, "ok");
  } catch (err) {
    state.financas = [];
    setStatusFinancas(
      err.status === 404 ? "Falta criar /api/financas" : `Erro (${err.message})`,
      err.status === 404 ? "pending" : "error"
    );
  }
  renderFinancas();
}

function renderFinancas() {
  els.navCountFinancas.textContent = String(state.financas.length);

  const entradas = state.financas.filter((f) => String(f.tipo).toUpperCase() === "ENTRADA");
  const saidas = state.financas.filter((f) => String(f.tipo).toUpperCase() === "SAIDA");

  const totalEntradas = entradas.reduce((acc, f) => acc + (Number(f.valor) || 0), 0);
  const totalSaidas = saidas.reduce((acc, f) => acc + (Number(f.valor) || 0), 0);
  const saldo = totalEntradas - totalSaidas;

  els.finSaldo.textContent = formatarMoeda(saldo);
  els.finSaldo.className = `kpi-value mono ${saldo >= 0 ? "positive" : "negative"}`;
  els.finSaldoSub.textContent = saldo >= 0 ? "Saldo positivo" : "Gastos acima dos ganhos";

  els.finEntradas.textContent = formatarMoeda(totalEntradas);
  els.finEntradasSub.textContent = `${entradas.length} entrada(s) registrada(s)`;

  els.finSaidas.textContent = formatarMoeda(totalSaidas);
  els.finSaidasSub.textContent = `${saidas.length} gasto(s) registrado(s)`;

  // Atualiza select de categorias
  const categoriasUnicas = [...new Set(state.financas.map((f) => f.categoria).filter(Boolean))].sort();
  const prevCat = state.finFiltroCategoria;
  els.finFiltroCategoria.innerHTML = `<option value="todas">Todas as categorias</option>`;
  categoriasUnicas.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    els.finFiltroCategoria.appendChild(opt);
  });
  els.finFiltroCategoria.value = categoriasUnicas.includes(prevCat) ? prevCat : "todas";
  state.finFiltroCategoria = els.finFiltroCategoria.value;

  // Filtra lançamentos
  const termo = state.busca.trim().toLowerCase();
  const filtrados = state.financas
    .filter((f) => {
      if (state.finFiltroTipo !== "todos" && String(f.tipo).toUpperCase() !== state.finFiltroTipo) return false;
      if (state.finFiltroCategoria !== "todas" && f.categoria !== state.finFiltroCategoria) return false;
      if (!termo) return true;
      return (
        String(f.descricao ?? "").toLowerCase().includes(termo) ||
        String(f.categoria ?? "").toLowerCase().includes(termo)
      );
    })
    .sort((a, b) => String(b.data ?? "").localeCompare(String(a.data ?? "")));

  els.finLista.innerHTML = "";
  if (filtrados.length === 0) {
    els.finEmptyState.classList.remove("hidden");
  } else {
    els.finEmptyState.classList.add("hidden");
    filtrados.forEach((item) => {
      const isEntrada = String(item.tipo).toUpperCase() === "ENTRADA";
      const row = document.createElement("div");
      row.className = "fin-row";
      row.innerHTML = `
        <div class="fin-dir-icon ${isEntrada ? "entrada" : "saida"}">${isEntrada ? "↑" : "↓"}</div>
        <div class="fin-row-info">
          <span class="fin-row-desc">${escapeHtml(item.descricao)}</span>
          <div class="fin-row-meta">
            <span class="fin-cat-chip">${escapeHtml(item.categoria || "Sem categoria")}</span>
            <span>${formatarDataBr(item.data)}</span>
          </div>
        </div>
        <strong class="fin-row-value mono ${isEntrada ? "positive" : "negative"}">
          ${isEntrada ? "+" : "-"}${formatarMoeda(item.valor)}
        </strong>
        <div class="card-actions">
          <button class="btn-mini btn-edit" type="button">Editar</button>
          <button class="btn-mini danger btn-delete" type="button">✕</button>
        </div>
      `;
      row.querySelector(".btn-edit").addEventListener("click", () => abrirEdicaoFinanca(item));
      row.querySelector(".btn-delete").addEventListener("click", () => excluirFinanca(item));
      els.finLista.appendChild(row);
    });
  }

  // Resumo por categoria
  const grupo = state.financas.filter((f) => String(f.tipo).toUpperCase() === state.finCatMode);
  const totalGrupo = grupo.reduce((acc, f) => acc + (Number(f.valor) || 0), 0);
  const mapa = new Map();
  grupo.forEach((f) => {
    const cat = f.categoria || "Outros";
    mapa.set(cat, (mapa.get(cat) || 0) + (Number(f.valor) || 0));
  });

  const ordenado = [...mapa.entries()].sort((a, b) => b[1] - a[1]);
  els.finCategoriasResumo.innerHTML = "";
  if (ordenado.length === 0) {
    els.finCategoriasResumo.innerHTML = `<div class="cat-empty">Nenhum registro de ${state.finCatMode === "SAIDA" ? "gastos" : "ganhos"} ainda.</div>`;
  } else {
    ordenado.forEach(([cat, val]) => {
      const pct = totalGrupo > 0 ? (val / totalGrupo) * 100 : 0;
      const el = document.createElement("div");
      el.className = "cat-bar-item";
      el.innerHTML = `
        <div class="cat-bar-head">
          <span class="cat-bar-name">${escapeHtml(cat)}</span>
          <span class="cat-bar-val mono">${formatarMoeda(val)} (${pct.toFixed(0)}%)</span>
        </div>
        <div class="cat-bar-track">
          <div class="cat-bar-fill ${state.finCatMode === "SAIDA" ? "saida" : "entrada"}" style="width: ${pct.toFixed(1)}%"></div>
        </div>
      `;
      els.finCategoriasResumo.appendChild(el);
    });
  }
}

function setTipoModalFinanca(tipo) {
  els.finInputTipo.value = tipo;
  els.btnTipoEntrada.className = `tipo-option ${tipo === "ENTRADA" ? "active-entrada" : ""}`;
  els.btnTipoSaida.className = `tipo-option ${tipo === "SAIDA" ? "active-saida" : ""}`;
}

function abrirCriacaoFinanca() {
  els.modalFinancaTitle.textContent = "Novo Lançamento";
  els.finInputId.value = "";
  els.finInputDescricao.value = "";
  els.finInputValor.value = "";
  els.finInputData.value = new Date().toISOString().slice(0, 10);
  els.finInputCategoria.value = "Salário";
  setTipoModalFinanca("ENTRADA");
  els.modalFinanca.classList.remove("hidden");
  setTimeout(() => els.finInputDescricao.focus(), 30);
}

function abrirEdicaoFinanca(item) {
  els.modalFinancaTitle.textContent = "Editar Lançamento";
  els.finInputId.value = item.id ?? "";
  els.finInputDescricao.value = item.descricao ?? "";
  els.finInputValor.value = item.valor ?? "";
  els.finInputData.value = item.data ?? new Date().toISOString().slice(0, 10);
  els.finInputCategoria.value = item.categoria ?? "Outros";
  setTipoModalFinanca(String(item.tipo || "ENTRADA").toUpperCase());
  els.modalFinanca.classList.remove("hidden");
  setTimeout(() => els.finInputDescricao.focus(), 30);
}

async function salvarFinanca(payload, id) {
  const isEdit = Boolean(id);
  const url = isEdit ? `${API_FINANCAS}/${id}` : API_FINANCAS;
  const method = isEdit ? "PUT" : "POST";
  try {
    await apiRequest(url, { method, body: JSON.stringify(payload) });
    showToast(isEdit ? "Lançamento atualizado!" : "Lançamento salvo!", "success");
    fecharModais();
    await carregarFinancas();
  } catch (err) {
    showToast(`Erro ao salvar (${method} ${url} → ${err.message})`, "error");
  }
}

async function excluirFinanca(item) {
  if (!confirm(`Deseja excluir "${item.descricao}"?`)) return;
  try {
    await apiRequest(`${API_FINANCAS}/${item.id}`, { method: "DELETE" });
    showToast(`"${item.descricao}" removido.`, "success");
    await carregarFinancas();
  } catch (err) {
    showToast(`Erro ao excluir (${err.message})`, "error");
  }
}

// Eventos Finanças
els.btnNovaFinanca.addEventListener("click", abrirCriacaoFinanca);
els.btnTipoEntrada.addEventListener("click", () => {
  setTipoModalFinanca("ENTRADA");
  if (["Alimentação", "Moradia", "Contas Fixas", "Transporte", "Lazer", "Saúde", "Compras"].includes(els.finInputCategoria.value)) {
    els.finInputCategoria.value = "Salário";
  }
});
els.btnTipoSaida.addEventListener("click", () => {
  setTipoModalFinanca("SAIDA");
  if (["Salário", "Renda Extra", "Vendas de Jogos"].includes(els.finInputCategoria.value)) {
    els.finInputCategoria.value = "Alimentação";
  }
});

document.querySelectorAll(".fin-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.finFiltroTipo = btn.dataset.finFilter;
    document.querySelectorAll(".fin-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderFinancas();
  });
});

document.querySelectorAll(".cat-mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.finCatMode = btn.dataset.catMode;
    document.querySelectorAll(".cat-mode-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderFinancas();
  });
});

els.finFiltroCategoria.addEventListener("change", (e) => {
  state.finFiltroCategoria = e.target.value;
  renderFinancas();
});

els.formFinanca.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = els.finInputId.value.trim();
  const payload = {
    descricao: els.finInputDescricao.value.trim(),
    valor: Number(els.finInputValor.value),
    tipo: els.finInputTipo.value,
    categoria: els.finInputCategoria.value,
    data: els.finInputData.value,
  };
  await salvarFinanca(payload, id);
});

els.modalFinanca.addEventListener("click", (e) => {
  if (e.target === els.modalFinanca) fecharModais();
});

// ================= AUTENTICAÇÃO (Login, Cadastro e Google) =================
function setAuthMode(mode) {
  state.authMode = mode;
  const isRegister = mode === "register";
  els.tabAuthLogin.classList.toggle("active", !isRegister);
  els.tabAuthRegister.classList.toggle("active", isRegister);
  els.authNomeGroup.classList.toggle("hidden", !isRegister);
  els.authNome.required = isRegister;
  els.authSenha.autocomplete = isRegister ? "new-password" : "current-password";
  els.btnAuthSubmit.textContent = isRegister ? "Criar Conta Grátis" : "Entrar na Conta";
  els.authError.classList.add("hidden");
}

function mostrarErroAuth(msg) {
  els.authError.textContent = msg;
  els.authError.classList.remove("hidden");
}

function atualizarPerfilUI(user) {
  els.profileName.textContent = user.nome || user.email;
  if (user.fotoUrl) {
    els.profileAvatar.innerHTML = `<img src="${escapeHtml(user.fotoUrl)}" alt="" />`;
  } else {
    const iniciais = (user.nome || user.email || "NK")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("");
    els.profileAvatar.textContent = iniciais || "NK";
  }
}

// ================= MERCADO EM TEMPO REAL (TradingView + Notícias) =================
function mountTradingViewWidget(container, scriptUrl, config) {
  if (!container) return;
  container.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "tradingview-widget-container";
  wrap.style.width = "100%";
  wrap.style.height = "100%";

  const inner = document.createElement("div");
  inner.className = "tradingview-widget-container__widget";
  inner.style.width = "100%";
  inner.style.height = "100%";

  const script = document.createElement("script");
  script.type = "text/javascript";
  script.src = scriptUrl;
  script.async = true;
  script.textContent = JSON.stringify(config);

  wrap.appendChild(inner);
  wrap.appendChild(script);
  container.appendChild(wrap);
}

function initMercadoWidgets() {
  if (state.mercadoInicializado) return;
  state.mercadoInicializado = true;

  const miniScript = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
  const baseMini = {
    width: "100%",
    height: "100%",
    locale: "br",
    dateRange: "1M",
    colorTheme: "dark",
    isTransparent: true,
    autosize: true,
    largeChartUrl: "",
  };

  mountTradingViewWidget(els.tvMiniDolar, miniScript, {
    ...baseMini,
    symbol: "FX_IDC:USDBRL",
    trendLineColor: "rgba(52, 211, 153, 1)",
    underLineColor: "rgba(52, 211, 153, 0.16)",
  });

  mountTradingViewWidget(els.tvMiniIbov, miniScript, {
    ...baseMini,
    symbol: "BMFBOVESPA:IBOV",
    trendLineColor: "rgba(156, 163, 175, 1)",
    underLineColor: "rgba(156, 163, 175, 0.16)",
  });

  mountTradingViewWidget(els.tvMiniBtc, miniScript, {
    ...baseMini,
    symbol: "BINANCE:BTCUSDT",
    trendLineColor: "rgba(245, 185, 66, 1)",
    underLineColor: "rgba(245, 185, 66, 0.16)",
  });

  renderMainChart(state.chartSymbol);
}

function renderMainChart(symbol) {
  state.chartSymbol = symbol;
  document.querySelectorAll("#dashboard-market-view .asset-tab").forEach((b) =>
    b.classList.toggle("active", b.dataset.symbol === symbol)
  );

  mountTradingViewWidget(
    els.tvMainChart,
    "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js",
    {
      autosize: true,
      symbol,
      interval: "60",
      timezone: "America/Sao_Paulo",
      theme: "dark",
      style: "1",
      locale: "br",
      backgroundColor: "rgba(18, 19, 22, 1)",
      gridColor: "rgba(255, 255, 255, 0.05)",
      allow_symbol_change: true,
      hide_top_toolbar: false,
      save_image: false,
      calendar: false,
      support_host: "https://www.tradingview.com",
    }
  );
}

function formatarDataNoticia(pubDate) {
  if (!pubDate) return "";
  const d = new Date(pubDate);
  if (Number.isNaN(d.getTime())) return pubDate;
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderNoticiasMercadoList(noticias) {
  if (!Array.isArray(noticias) || noticias.length === 0) {
    els.marketNewsList.innerHTML = `<div class="cat-empty">Nenhuma notícia disponível no momento.</div>`;
    return;
  }
  els.marketNewsList.innerHTML = "";
  noticias.forEach((n) => {
    const a = document.createElement("a");
    a.className = "news-card";
    a.href = n.link || "#";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.innerHTML = `
      <span class="news-title">${escapeHtml(n.titulo)}</span>
      <div class="news-meta">
        <span class="news-source">${escapeHtml(n.fonte)}</span>
        <span>${formatarDataNoticia(n.data)}</span>
      </div>
    `;
    els.marketNewsList.appendChild(a);
  });
}

async function carregarNoticiasMercado() {
  const cached = lerCache("noticias");
  if (Array.isArray(cached) && cached.length > 0) {
    renderNoticiasMercadoList(cached);
  }
  try {
    const noticias = await apiRequest(API_MERCADO_NOTICIAS);
    if (Array.isArray(noticias) && noticias.length > 0) {
      salvarCache("noticias", noticias);
      renderNoticiasMercadoList(noticias);
    } else if (!cached) {
      renderNoticiasMercadoList([]);
    }
  } catch {
    if (!cached) {
      els.marketNewsList.innerHTML = `<div class="cat-empty">Não foi possível carregar as notícias agora.</div>`;
    }
  }
}

document.querySelectorAll("#dashboard-market-view .asset-tab").forEach((btn) => {
  btn.addEventListener("click", () => renderMainChart(btn.dataset.symbol));
});

els.btnReloadNews.addEventListener("click", carregarNoticiasMercado);

// ================= MINHAS AÇÕES (Gráficos Personalizados) =================
const CATALOGO_ACOES = [
  { symbol: "BMFBOVESPA:PETR4", ticker: "PETR4", nome: "Petrobras PN", categoria: "B3" },
  { symbol: "BMFBOVESPA:VALE3", ticker: "VALE3", nome: "Vale ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:ITUB4", ticker: "ITUB4", nome: "Itaú Unibanco PN", categoria: "B3" },
  { symbol: "BMFBOVESPA:BBAS3", ticker: "BBAS3", nome: "Banco do Brasil ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:BBDC4", ticker: "BBDC4", nome: "Bradesco PN", categoria: "B3" },
  { symbol: "BMFBOVESPA:WEGE3", ticker: "WEGE3", nome: "WEG ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:ABEV3", ticker: "ABEV3", nome: "Ambev ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:B3SA3", ticker: "B3SA3", nome: "B3 ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:ITSA4", ticker: "ITSA4", nome: "Itaúsa PN", categoria: "B3" },
  { symbol: "BMFBOVESPA:RENT3", ticker: "RENT3", nome: "Localiza ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:MGLU3", ticker: "MGLU3", nome: "Magazine Luiza ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:SUZB3", ticker: "SUZB3", nome: "Suzano ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:PRIO3", ticker: "PRIO3", nome: "PRIO ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:EMBR3", ticker: "EMBR3", nome: "Embraer ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:ELET3", ticker: "ELET3", nome: "Eletrobras ON", categoria: "B3" },
  { symbol: "NASDAQ:AAPL", ticker: "AAPL", nome: "Apple Inc.", categoria: "EUA" },
  { symbol: "NASDAQ:MSFT", ticker: "MSFT", nome: "Microsoft Corp.", categoria: "EUA" },
  { symbol: "NASDAQ:NVDA", ticker: "NVDA", nome: "NVIDIA Corp.", categoria: "EUA" },
  { symbol: "NASDAQ:GOOGL", ticker: "GOOGL", nome: "Alphabet (Google)", categoria: "EUA" },
  { symbol: "NASDAQ:AMZN", ticker: "AMZN", nome: "Amazon.com Inc.", categoria: "EUA" },
  { symbol: "NASDAQ:TSLA", ticker: "TSLA", nome: "Tesla Inc.", categoria: "EUA" },
  { symbol: "NASDAQ:META", ticker: "META", nome: "Meta Platforms", categoria: "EUA" },
  { symbol: "NASDAQ:NFLX", ticker: "NFLX", nome: "Netflix Inc.", categoria: "EUA" },
  { symbol: "NYSE:KO", ticker: "KO", nome: "Coca-Cola Co.", categoria: "EUA" },
  { symbol: "BMFBOVESPA:BOVA11", ticker: "BOVA11", nome: "ETF Ibovespa (iShares)", categoria: "ETF" },
  { symbol: "BMFBOVESPA:IVVB11", ticker: "IVVB11", nome: "ETF S&P 500 (iShares)", categoria: "ETF" },
  { symbol: "BMFBOVESPA:SMAL11", ticker: "SMAL11", nome: "ETF Small Caps", categoria: "ETF" },
  { symbol: "BMFBOVESPA:MXRF11", ticker: "MXRF11", nome: "Maxi Renda FII", categoria: "ETF" },
];

const DEFAULT_ACOES = [
  CATALOGO_ACOES[0], // PETR4
  CATALOGO_ACOES[1], // VALE3
  CATALOGO_ACOES[17], // NVDA
];

const ACOES_CHART_COLORS = [
  { line: "rgba(52, 211, 153, 1)", fill: "rgba(52, 211, 153, 0.16)" },
  { line: "rgba(156, 163, 175, 1)", fill: "rgba(156, 163, 175, 0.16)" },
  { line: "rgba(56, 189, 248, 1)", fill: "rgba(56, 189, 248, 0.16)" },
  { line: "rgba(245, 185, 66, 1)", fill: "rgba(245, 185, 66, 0.16)" },
];

function getAcoesStorageKey() {
  const email = state.usuario && state.usuario.email ? state.usuario.email.toLowerCase() : "default";
  return `nexus_k_acoes_${email}`;
}

function carregarAcoesSalvas() {
  try {
    const raw = localStorage.getItem(getAcoesStorageKey());
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.acoes = parsed;
      } else {
        state.acoes = [...DEFAULT_ACOES];
      }
    } else {
      state.acoes = [...DEFAULT_ACOES];
    }
  } catch {
    state.acoes = [...DEFAULT_ACOES];
  }

  if (state.acoes.length > 0 && !state.acoes.some((a) => a.symbol === state.acaoAtivaSymbol)) {
    state.acaoAtivaSymbol = state.acoes[0].symbol;
  } else if (state.acoes.length === 0) {
    state.acaoAtivaSymbol = null;
  }
  atualizarBadgeAcoes();
}

function salvarAcoesStorage() {
  try {
    localStorage.setItem(getAcoesStorageKey(), JSON.stringify(state.acoes));
  } catch {}
  atualizarBadgeAcoes();
}

function atualizarBadgeAcoes() {
  if (els.navCountAcoes) {
    els.navCountAcoes.textContent = String(state.acoes.length);
  }
}

function adicionarAcao(stock) {
  if (!stock || !stock.symbol) return;
  const exists = state.acoes.some((a) => a.symbol.toUpperCase() === stock.symbol.toUpperCase());
  if (exists) {
    showToast(`${stock.ticker} já está na sua lista.`, "info");
    return;
  }

  state.acoes.push({
    symbol: stock.symbol.toUpperCase(),
    ticker: stock.ticker.toUpperCase(),
    nome: stock.nome || stock.ticker.toUpperCase(),
    categoria: stock.categoria || "Personalizada",
  });

  if (!state.acaoAtivaSymbol) {
    state.acaoAtivaSymbol = stock.symbol.toUpperCase();
  }

  salvarAcoesStorage();
  showToast(`${stock.ticker.toUpperCase()} adicionada aos gráficos!`, "success");
  if (state.activeNav === "acoes") {
    renderAcoesView();
  }
  renderStockPicker();
}

function removerAcao(symbol) {
  const alvo = state.acoes.find((a) => a.symbol === symbol);
  state.acoes = state.acoes.filter((a) => a.symbol !== symbol);

  if (state.acaoAtivaSymbol === symbol) {
    state.acaoAtivaSymbol = state.acoes.length > 0 ? state.acoes[0].symbol : null;
  }

  salvarAcoesStorage();
  if (alvo) {
    showToast(`${alvo.ticker} removida dos gráficos.`, "info");
  }
  if (state.activeNav === "acoes") {
    renderAcoesView();
  }
  renderStockPicker();
}

function renderAcoesView() {
  atualizarBadgeAcoes();
  const temAcoes = state.acoes.length > 0;

  els.acoesEmptyState.classList.toggle("hidden", temAcoes);
  els.acoesMiniGrid.classList.toggle("hidden", !temAcoes);
  els.acoesMainPanel.classList.toggle("hidden", !temAcoes);

  if (!temAcoes) {
    renderAcoesEmptySuggestions();
    els.acoesMiniGrid.innerHTML = "";
    els.acoesAssetTabs.innerHTML = "";
    els.tvAcoesMainChart.innerHTML = "";
    return;
  }

  if (!state.acaoAtivaSymbol || !state.acoes.some((a) => a.symbol === state.acaoAtivaSymbol)) {
    state.acaoAtivaSymbol = state.acoes[0].symbol;
  }

  renderAcoesMiniGrid();
  renderAcoesTabs();
  renderAcoesMainChart(state.acaoAtivaSymbol);
}

function renderAcoesEmptySuggestions() {
  els.acoesEmptySuggestions.innerHTML = "";
  const sugestoes = CATALOGO_ACOES.slice(0, 6);
  sugestoes.forEach((s) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "stock-chip-btn";
    btn.textContent = `+ ${s.ticker} · ${s.nome}`;
    btn.addEventListener("click", () => adicionarAcao(s));
    els.acoesEmptySuggestions.appendChild(btn);
  });
}

function renderAcoesMiniGrid() {
  const termo = state.activeNav === "acoes" ? state.busca.trim().toLowerCase() : "";
  const lista = state.acoes.filter((a) => {
    if (!termo) return true;
    return (
      a.ticker.toLowerCase().includes(termo) ||
      a.nome.toLowerCase().includes(termo) ||
      a.symbol.toLowerCase().includes(termo)
    );
  });

  els.acoesMiniGrid.innerHTML = "";
  if (lista.length === 0 && state.acoes.length > 0) {
    els.acoesMiniGrid.innerHTML = `<div class="cat-empty" style="grid-column: 1 / -1;">Nenhuma ação encontrada para "${escapeHtml(state.busca)}".</div>`;
    return;
  }

  const miniScript = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";

  lista.forEach((acao, index) => {
    const cor = ACOES_CHART_COLORS[index % ACOES_CHART_COLORS.length];
    const card = document.createElement("div");
    card.className = `acoes-mini-card${acao.symbol === state.acaoAtivaSymbol ? " selected" : ""}`;
    card.dataset.symbol = acao.symbol;

    card.innerHTML = `
      <div class="acoes-mini-head">
        <div class="acoes-mini-title">
          <span class="acoes-ticker-badge">${escapeHtml(acao.ticker)}</span>
          <span class="acoes-company-name" title="${escapeHtml(acao.nome)}">${escapeHtml(acao.nome)}</span>
        </div>
        <div class="acoes-mini-controls">
          <button class="btn-mini btn-focus-chart" type="button" title="Abrir no gráfico interativo">Gráfico</button>
          <button class="btn-mini danger btn-remove-stock" type="button" title="Remover ação">✕</button>
        </div>
      </div>
      <div class="tv-mini-slot"></div>
    `;

    card.querySelector(".btn-focus-chart").addEventListener("click", () => {
      renderAcoesMainChart(acao.symbol);
      els.acoesMainPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    card.querySelector(".btn-remove-stock").addEventListener("click", () => {
      removerAcao(acao.symbol);
    });

    els.acoesMiniGrid.appendChild(card);

    mountTradingViewWidget(card.querySelector(".tv-mini-slot"), miniScript, {
      symbol: acao.symbol,
      width: "100%",
      height: "100%",
      locale: "br",
      dateRange: "1M",
      colorTheme: "dark",
      isTransparent: true,
      autosize: true,
      largeChartUrl: "",
      trendLineColor: cor.line,
      underLineColor: cor.fill,
    });
  });
}

function renderAcoesTabs() {
  els.acoesAssetTabs.innerHTML = "";
  state.acoes.forEach((acao) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `asset-tab${acao.symbol === state.acaoAtivaSymbol ? " active" : ""}`;
    btn.dataset.symbol = acao.symbol;
    btn.textContent = acao.ticker;
    btn.addEventListener("click", () => renderAcoesMainChart(acao.symbol));
    els.acoesAssetTabs.appendChild(btn);
  });
}

function renderAcoesMainChart(symbol) {
  if (!symbol) return;
  state.acaoAtivaSymbol = symbol;

  els.acoesAssetTabs.querySelectorAll(".asset-tab").forEach((b) =>
    b.classList.toggle("active", b.dataset.symbol === symbol)
  );
  els.acoesMiniGrid.querySelectorAll(".acoes-mini-card").forEach((c) =>
    c.classList.toggle("selected", c.dataset.symbol === symbol)
  );

  mountTradingViewWidget(
    els.tvAcoesMainChart,
    "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js",
    {
      autosize: true,
      symbol,
      interval: "60",
      timezone: "America/Sao_Paulo",
      theme: "dark",
      style: "1",
      locale: "br",
      backgroundColor: "rgba(18, 19, 22, 1)",
      gridColor: "rgba(255, 255, 255, 0.05)",
      allow_symbol_change: true,
      hide_top_toolbar: false,
      save_image: false,
      calendar: false,
      support_host: "https://www.tradingview.com",
    }
  );
}

function abrirModalAcao() {
  state.stockPickerBusca = "";
  els.acaoBusca.value = "";
  els.acaoCustomTicker.value = "";
  renderStockPicker();
  els.modalAcao.classList.remove("hidden");
  setTimeout(() => els.acaoBusca.focus(), 30);
}

function renderStockPicker() {
  if (!els.stockPickerList) return;
  const termo = state.stockPickerBusca.trim().toLowerCase();
  const filtradas = CATALOGO_ACOES.filter((s) => {
    if (state.stockPickerCat !== "todas" && s.categoria !== state.stockPickerCat) return false;
    if (!termo) return true;
    return (
      s.ticker.toLowerCase().includes(termo) ||
      s.nome.toLowerCase().includes(termo) ||
      s.symbol.toLowerCase().includes(termo)
    );
  });

  els.stockPickerList.innerHTML = "";
  if (filtradas.length === 0) {
    els.stockPickerList.innerHTML = `<div class="cat-empty">Nenhuma ação encontrada na lista. Use o campo abaixo para adicionar qualquer código manualmente.</div>`;
    return;
  }

  filtradas.forEach((stock) => {
    const jaAdicionada = state.acoes.some((a) => a.symbol === stock.symbol);
    const row = document.createElement("div");
    row.className = "stock-picker-row";
    row.innerHTML = `
      <div class="stock-picker-info">
        <span class="acoes-ticker-badge">${escapeHtml(stock.ticker)}</span>
        <div class="stock-picker-meta">
          <span class="stock-picker-name">${escapeHtml(stock.nome)}</span>
          <span class="stock-picker-exchange">${escapeHtml(stock.symbol)}</span>
        </div>
      </div>
      <button type="button" class="btn-stock-toggle${jaAdicionada ? " added" : ""}">
        ${jaAdicionada ? "✓ Adicionada" : "+ Adicionar"}
      </button>
    `;

    row.querySelector(".btn-stock-toggle").addEventListener("click", () => {
      if (jaAdicionada) {
        removerAcao(stock.symbol);
      } else {
        adicionarAcao(stock);
      }
    });

    els.stockPickerList.appendChild(row);
  });
}

els.btnAdicionarAcao.addEventListener("click", abrirModalAcao);

els.acaoBusca.addEventListener("input", (e) => {
  state.stockPickerBusca = e.target.value;
  renderStockPicker();
});

document.querySelectorAll(".stock-cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.stockPickerCat = btn.dataset.stockCat;
    document.querySelectorAll(".stock-cat-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderStockPicker();
  });
});

els.formAcaoCustom.addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = els.acaoCustomTicker.value.trim().toUpperCase().replace(/\s+/g, "");
  if (!raw) return;

  const exchange = els.acaoCustomExchange.value;
  let symbol = raw;
  let ticker = raw;

  if (raw.includes(":")) {
    symbol = raw;
    ticker = raw.split(":")[1] || raw;
  } else if (exchange === "AUTO") {
    const isB3 = /^[A-Z]{4}\d{1,2}[A-Z]?$/.test(raw);
    symbol = isB3 ? `BMFBOVESPA:${raw}` : `NASDAQ:${raw}`;
    ticker = raw;
  } else {
    symbol = `${exchange}:${raw}`;
    ticker = raw;
  }

  const catalogMatch = CATALOGO_ACOES.find((c) => c.symbol === symbol || c.ticker === ticker);
  adicionarAcao(
    catalogMatch || {
      symbol,
      ticker,
      nome: symbol.split(":")[0],
      categoria: "Personalizada",
    }
  );
  els.acaoCustomTicker.value = "";
});

// ================= MÓDULO ROTINAS (/api/rotinas) =================
const ROTINA_TIPO_LABELS = {
  CRIPTO: "Mundo Cripto",
  POLITICA_BR: "Política do Brasil",
  INVESTIMENTOS_BR: "Investimentos no Brasil",
  EMPRESAS_IBOV: "Empresas vs Ibovespa",
};

function renderChartComparacaoIbov(container, symbol) {
  if (!container || !symbol) return;
  mountTradingViewWidget(
    container,
    "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js",
    {
      autosize: true,
      symbol,
      interval: "D",
      timezone: "America/Sao_Paulo",
      theme: "dark",
      style: "2",
      locale: "br",
      backgroundColor: "rgba(18, 19, 22, 1)",
      gridColor: "rgba(255, 255, 255, 0.05)",
      compareSymbols: [
        { symbol: "BMFBOVESPA:IBOV", position: "SameScale" },
      ],
      allow_symbol_change: true,
      hide_top_toolbar: false,
      save_image: false,
      calendar: false,
      support_host: "https://www.tradingview.com",
    }
  );
}

async function carregarRotinas() {
  try {
    const dados = await apiRequest(API_ROTINAS);
    state.rotinas = Array.isArray(dados) ? dados : [];
  } catch {
    state.rotinas = [];
  }
  if (els.navCountRotinas) els.navCountRotinas.textContent = String(state.rotinas.length);
  renderRotinas();
}

function renderRotinas() {
  const termo = state.activeNav === "rotinas" ? state.busca.trim().toLowerCase() : "";
  const filtradas = state.rotinas.filter((r) => {
    if (!termo) return true;
    return (
      String(r.titulo || "").toLowerCase().includes(termo) ||
      String(r.tipo || "").toLowerCase().includes(termo) ||
      String(r.empresaTicker || "").toLowerCase().includes(termo)
    );
  });

  els.rotinasEmptyState.classList.toggle("hidden", filtradas.length > 0);
  els.rotinasList.innerHTML = "";

  filtradas.forEach((r) => {
    const card = document.createElement("article");
    card.className = `rotina-card${r.ativa ? "" : " inativa"}`;
    const tipoLabel = ROTINA_TIPO_LABELS[r.tipo] || r.tipo;
    const empresaInfo = r.tipo === "EMPRESAS_IBOV" && r.empresaTicker ? ` • ${r.empresaTicker} vs IBOV` : "";

    card.innerHTML = `
      <div class="rotina-card-head">
        <div>
          <h4 class="rotina-card-title">${escapeHtml(r.titulo)}</h4>
          <p class="rotina-card-sub">${escapeHtml(tipoLabel)}${escapeHtml(empresaInfo)} • ${escapeHtml(r.frequencia || "DIARIA")} às ${escapeHtml(r.horario || "08:00")}</p>
        </div>
        <span class="rotina-chip ${r.ativa ? "on" : ""}">${r.ativa ? "Ativa" : "Pausada"}</span>
      </div>
      <div class="rotina-chips">
        <span class="rotina-chip ${r.mostrarNaHome ? "on" : ""}">${r.mostrarNaHome ? "✓ Mostrar na Home" : "Oculta na Home"}</span>
        <span class="rotina-chip ${r.enviarEmail ? "on" : ""}">${r.enviarEmail ? "✓ E-mail cadastrado" : "Sem e-mail"}</span>
      </div>
      <div class="rotina-card-actions">
        <div class="card-actions">
          <button class="btn-mini btn-run-rotina" type="button">▶ Executar</button>
          <button class="btn-mini btn-mail-rotina" type="button" title="Executar e encaminhar ao e-mail">✉ E-mail</button>
        </div>
        <div class="card-actions">
          <button class="btn-mini btn-edit-rotina" type="button">Editar</button>
          <button class="btn-mini danger btn-del-rotina" type="button">✕</button>
        </div>
      </div>
    `;

    card.querySelector(".btn-run-rotina").addEventListener("click", () => executarRotina(r, false));
    card.querySelector(".btn-mail-rotina").addEventListener("click", () => executarRotina(r, true));
    card.querySelector(".btn-edit-rotina").addEventListener("click", () => abrirModalRotina(null, r));
    card.querySelector(".btn-del-rotina").addEventListener("click", () => excluirRotina(r));
    els.rotinasList.appendChild(card);
  });
}

function atualizarCamposEmpresaRotina() {
  const isEmpresa = els.rotinaInputTipo.value === "EMPRESAS_IBOV";
  els.rotinaEmpresaGroup.classList.toggle("hidden", !isEmpresa);
}

function abrirModalRotina(templateTipo = null, rotina = null) {
  if (rotina) {
    els.modalRotinaTitle.textContent = "Editar Rotina";
    els.rotinaInputId.value = rotina.id ?? "";
    els.rotinaInputTipo.value = rotina.tipo || "CRIPTO";
    els.rotinaInputTitulo.value = rotina.titulo || "";
    els.rotinaInputEmpresaTicker.value = (rotina.empresaTicker || "").replace("BMFBOVESPA:", "");
    els.rotinaInputEmpresaNome.value = rotina.empresaNome || "";
    els.rotinaInputFrequencia.value = rotina.frequencia || "DIARIA";
    els.rotinaInputHorario.value = rotina.horario || "08:00";
    els.rotinaInputHome.checked = Boolean(rotina.mostrarNaHome);
    els.rotinaInputEmail.checked = Boolean(rotina.enviarEmail);
    els.rotinaInputAtiva.checked = Boolean(rotina.ativa);
  } else {
    els.modalRotinaTitle.textContent = "Nova Rotina";
    els.rotinaInputId.value = "";
    const tipo = templateTipo || "CRIPTO";
    els.rotinaInputTipo.value = tipo;
    const titulosPadrao = {
      CRIPTO: "Como está o Mundo Cripto",
      POLITICA_BR: "Como está a Política do Brasil",
      INVESTIMENTOS_BR: "Como estão os Investimentos no Brasil",
      EMPRESAS_IBOV: "Petrobras (PETR4) vs Ibovespa",
    };
    els.rotinaInputTitulo.value = titulosPadrao[tipo] || "";
    els.rotinaInputEmpresaTicker.value = tipo === "EMPRESAS_IBOV" ? "PETR4" : "";
    els.rotinaInputEmpresaNome.value = tipo === "EMPRESAS_IBOV" ? "Petrobras" : "";
    els.rotinaInputFrequencia.value = "DIARIA";
    els.rotinaInputHorario.value = "08:00";
    els.rotinaInputHome.checked = true;
    els.rotinaInputEmail.checked = false;
    els.rotinaInputAtiva.checked = true;
  }

  atualizarCamposEmpresaRotina();
  els.modalRotina.classList.remove("hidden");
  setTimeout(() => els.rotinaInputTitulo.focus(), 30);
}

async function salvarRotina(payload, id) {
  const isEdit = Boolean(id);
  const url = isEdit ? `${API_ROTINAS}/${id}` : API_ROTINAS;
  const method = isEdit ? "PUT" : "POST";
  try {
    await apiRequest(url, { method, body: JSON.stringify(payload) });
    showToast(isEdit ? "Rotina atualizada!" : "Rotina criada!", "success");
    fecharModais();
    await carregarRotinas();
    carregarBriefingsHome();
  } catch (err) {
    showToast(`Erro ao salvar rotina (${err.message})`, "error");
  }
}

async function excluirRotina(rotina) {
  if (!confirm(`Deseja excluir a rotina "${rotina.titulo}"?`)) return;
  try {
    await apiRequest(`${API_ROTINAS}/${rotina.id}`, { method: "DELETE" });
    showToast("Rotina removida.", "info");
    await carregarRotinas();
    carregarBriefingsHome();
  } catch (err) {
    showToast(`Erro ao excluir (${err.message})`, "error");
  }
}

async function executarRotina(rotina, forcarEmail = false) {
  showToast(`Executando "${rotina.titulo}"...`, "info");
  try {
    const res = await apiRequest(`${API_ROTINAS}/${rotina.id}/executar?forcarEmail=${forcarEmail}`, {
      method: "POST",
    });

    els.rotinaResultadoPanel.classList.remove("hidden");
    els.rotinaResultadoTitulo.textContent = res.rotina.titulo;
    els.rotinaResultadoMeta.textContent = `Atualizado em ${res.geradoEm} • E-mail do perfil: ${res.destinatarioEmail}`;

    // Link mailto pronto como alternativa caso SMTP não esteja configurado
    const mailSubject = encodeURIComponent(`[Nexus K] ${res.rotina.titulo}`);
    const mailBody = encodeURIComponent(res.textoResumo || "");
    els.btnRotinaMailto.href = `mailto:${encodeURIComponent(res.destinatarioEmail)}?subject=${mailSubject}&body=${mailBody}`;
    els.btnRotinaMailto.classList.remove("hidden");

    // Banner de status do envio de e-mail
    if (res.emailStatus === "ENVIADO") {
      els.rotinaResultadoEmailStatus.className = "rotina-email-banner ok";
      els.rotinaResultadoEmailStatus.textContent = `✓ Briefing enviado por e-mail para ${res.destinatarioEmail}!`;
      els.rotinaResultadoEmailStatus.classList.remove("hidden");
      showToast("Briefing enviado por e-mail!", "success");
    } else if (res.emailStatus === "SMTP_NAO_CONFIGURADO") {
      els.rotinaResultadoEmailStatus.className = "rotina-email-banner";
      els.rotinaResultadoEmailStatus.textContent = `Envio automático SMTP ainda não configurado no servidor (MAIL_USERNAME / MAIL_PASSWORD). Você pode encaminhar agora clicando em "✉ Abrir no E-mail".`;
      els.rotinaResultadoEmailStatus.classList.remove("hidden");
    } else if (res.emailStatus === "ERRO_ENVIO") {
      els.rotinaResultadoEmailStatus.className = "rotina-email-banner";
      els.rotinaResultadoEmailStatus.textContent = `Não foi possível enviar via SMTP. Use o botão "✉ Abrir no E-mail" para encaminhar manualmente.`;
      els.rotinaResultadoEmailStatus.classList.remove("hidden");
    } else {
      els.rotinaResultadoEmailStatus.classList.add("hidden");
    }

    // Gráfico comparativo com Ibovespa se for rotina EMPRESAS_IBOV
    if (res.rotina.tipo === "EMPRESAS_IBOV" && res.rotina.empresaTicker) {
      els.rotinaResultadoChartWrap.classList.remove("hidden");
      renderChartComparacaoIbov(els.rotinaResultadoChart, res.rotina.empresaTicker);
    } else {
      els.rotinaResultadoChartWrap.classList.add("hidden");
      els.rotinaResultadoChart.innerHTML = "";
    }

    // Notícias retornadas
    const noticias = Array.isArray(res.noticias) ? res.noticias : [];
    els.rotinaResultadoNoticias.innerHTML = "";
    if (noticias.length === 0) {
      els.rotinaResultadoNoticias.innerHTML = `<div class="cat-empty">Nenhuma notícia recente encontrada para esta rotina.</div>`;
    } else {
      noticias.forEach((n) => {
        const a = document.createElement("a");
        a.className = "news-card";
        a.href = n.link || "#";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.innerHTML = `
          <span class="news-title">${escapeHtml(n.titulo)}</span>
          <div class="news-meta">
            <span class="news-source">${escapeHtml(n.fonte)}</span>
            <span>${formatarDataNoticia(n.data)}</span>
          </div>
        `;
        els.rotinaResultadoNoticias.appendChild(a);
      });
    }

    els.rotinaResultadoPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (err) {
    showToast(`Erro ao executar rotina (${err.message})`, "error");
  }
}

async function carregarBriefingsHome() {
  if (!els.homeRotinasSection || !els.homeRotinasGrid) return;
  try {
    const briefings = await apiRequest(`${API_ROTINAS}/briefings-home`);
    if (!Array.isArray(briefings) || briefings.length === 0) {
      els.homeRotinasSection.classList.add("hidden");
      els.homeRotinasGrid.innerHTML = "";
      return;
    }

    els.homeRotinasSection.classList.remove("hidden");
    els.homeRotinasGrid.innerHTML = "";

    briefings.forEach((b) => {
      const r = b.rotina;
      const noticias = Array.isArray(b.noticias) ? b.noticias : [];
      const card = document.createElement("article");
      card.className = "home-rotina-card";

      const badgeLabel = ROTINA_TIPO_LABELS[r.tipo] || r.tipo;
      card.innerHTML = `
        <div class="home-rotina-head">
          <div>
            <h4 class="rotina-card-title">${escapeHtml(r.titulo)}</h4>
            <span class="rotina-card-sub">${escapeHtml(badgeLabel)}${r.empresaTicker ? ` • ${escapeHtml(r.empresaTicker)} vs IBOV` : ""}</span>
          </div>
          <span class="rotina-template-badge">${escapeHtml(r.horario || "08:00")}</span>
        </div>
        ${r.tipo === "EMPRESAS_IBOV" && r.empresaTicker ? `<div class="home-rotina-chart"></div>` : ""}
        <div class="news-list" style="max-height: 230px;"></div>
      `;

      const newsEl = card.querySelector(".news-list");
      if (noticias.length === 0) {
        newsEl.innerHTML = `<div class="cat-empty">Sem notícias recentes no momento.</div>`;
      } else {
        noticias.forEach((n) => {
          const a = document.createElement("a");
          a.className = "news-card";
          a.href = n.link || "#";
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.innerHTML = `
            <span class="news-title">${escapeHtml(n.titulo)}</span>
            <div class="news-meta">
              <span class="news-source">${escapeHtml(n.fonte)}</span>
              <span>${formatarDataNoticia(n.data)}</span>
            </div>
          `;
          newsEl.appendChild(a);
        });
      }

      els.homeRotinasGrid.appendChild(card);

      if (r.tipo === "EMPRESAS_IBOV" && r.empresaTicker) {
        renderChartComparacaoIbov(card.querySelector(".home-rotina-chart"), r.empresaTicker);
      }
    });
  } catch {
    els.homeRotinasSection.classList.add("hidden");
  }
}

els.btnNovaRotina.addEventListener("click", () => abrirModalRotina());
els.btnHomeReloadRotinas.addEventListener("click", carregarBriefingsHome);
els.btnFecharResultadoRotina.addEventListener("click", () => els.rotinaResultadoPanel.classList.add("hidden"));
els.rotinaInputTipo.addEventListener("change", atualizarCamposEmpresaRotina);

document.querySelectorAll("[data-rotina-template]").forEach((btn) => {
  btn.addEventListener("click", () => abrirModalRotina(btn.dataset.rotinaTemplate));
});

els.formRotina.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = els.rotinaInputId.value.trim();
  const payload = {
    tipo: els.rotinaInputTipo.value,
    titulo: els.rotinaInputTitulo.value.trim(),
    empresaTicker: els.rotinaInputEmpresaTicker.value.trim(),
    empresaNome: els.rotinaInputEmpresaNome.value.trim(),
    frequencia: els.rotinaInputFrequencia.value,
    horario: els.rotinaInputHorario.value,
    mostrarNaHome: els.rotinaInputHome.checked,
    enviarEmail: els.rotinaInputEmail.checked,
    ativa: els.rotinaInputAtiva.checked,
  };
  await salvarRotina(payload, id);
});

// ================= MÓDULO COMPARADOR DE PREÇOS (/api/comparador) =================
async function carregarComparador() {
  try {
    const dados = await apiRequest(API_COMPARADOR);
    state.comparador = Array.isArray(dados) ? dados : [];
  } catch {
    state.comparador = [];
  }
  if (els.navCountComparador) els.navCountComparador.textContent = String(state.comparador.length);
  renderComparador();
}

function calcularEconomia(item) {
  const ref = Number(item.precoReferencia) || 0;
  const enc = Number(item.precoEncontrado) || 0;
  const diff = ref - enc;
  const pct = ref > 0 ? (diff / ref) * 100 : 0;
  return { diff, pct };
}

function renderComparador() {
  const todos = state.comparador;
  const comprados = todos.filter((i) => i.status === "COMPRADO");
  const vendidos = todos.filter((i) => i.status === "VENDIDO");

  const economiaTotal = todos.reduce((acc, i) => acc + Math.max(0, calcularEconomia(i).diff), 0);
  const gastoComprados = comprados.reduce((acc, i) => acc + (Number(i.precoEncontrado) || 0), 0);
  const lucroVendidos = vendidos.reduce((acc, i) => {
    const custo = Number(i.precoEncontrado) || 0;
    const venda = Number(i.precoVenda) || 0;
    return acc + (venda > 0 ? venda - custo : 0);
  }, 0);

  els.compStatTotal.textContent = String(todos.length);
  els.compStatEconomia.textContent = `Economia potencial: ${formatarMoeda(economiaTotal)}`;
  els.compStatComprados.textContent = String(comprados.length);
  els.compStatCompradosSub.textContent = `Total gasto: ${formatarMoeda(gastoComprados)}`;
  els.compStatVendidos.textContent = String(vendidos.length);
  els.compStatVendidosSub.textContent = `Lucro em vendas: ${formatarMoeda(lucroVendidos)}`;

  const termo = state.activeNav === "comparador" ? state.busca.trim().toLowerCase() : "";
  let lista = todos.filter((item) => {
    if (state.compFiltroStatus !== "todos" && item.status !== state.compFiltroStatus) return false;
    if (!termo) return true;
    return (
      String(item.nome || "").toLowerCase().includes(termo) ||
      String(item.categoria || "").toLowerCase().includes(termo) ||
      String(item.lojaReferencia || "").toLowerCase().includes(termo) ||
      String(item.lojaEncontrada || "").toLowerCase().includes(termo)
    );
  });

  if (state.compSort === "menor-preco") {
    lista = [...lista].sort((a, b) => (Number(a.precoEncontrado) || 0) - (Number(b.precoEncontrado) || 0));
  } else if (state.compSort === "maior-economia") {
    lista = [...lista].sort((a, b) => calcularEconomia(b).pct - calcularEconomia(a).pct);
  }

  els.compEmptyState.classList.toggle("hidden", lista.length > 0);
  els.compCardsGrid.innerHTML = "";

  const statusLabels = {
    PESQUISANDO: "Pesquisando",
    COMPRADO: "Já Comprado",
    VENDIDO: "Já Vendido",
  };

  lista.forEach((item) => {
    const { diff, pct } = calcularEconomia(item);
    const hasVenda = item.precoVenda != null && item.precoVenda !== "" && Number(item.precoVenda) > 0;
    const lucroVenda = hasVenda ? Number(item.precoVenda) - (Number(item.precoEncontrado) || 0) : null;

    const card = document.createElement("article");
    card.className = "comp-card";
    card.innerHTML = `
      <div class="comp-card-photo">
        ${item.foto ? `<img src="${escapeHtml(item.foto)}" alt="${escapeHtml(item.nome)}" loading="lazy" />` : `<span>Sem foto</span>`}
        <span class="card-lote-tag">${escapeHtml(item.categoria || "Outros")}</span>
        <span class="comp-status-badge ${escapeHtml(item.status || "PESQUISANDO")}">${escapeHtml(statusLabels[item.status] || "Pesquisando")}</span>
      </div>
      <div class="comp-card-body">
        <h4 class="comp-card-title">${escapeHtml(item.nome)}</h4>
        <div class="comp-price-box">
          <div class="comp-price-col">
            <span>${escapeHtml(item.lojaReferencia || "Referência")}</span>
            <strong class="mono">${formatarMoeda(item.precoReferencia)}</strong>
          </div>
          <div class="comp-price-col">
            <span>${escapeHtml(item.lojaEncontrada || "Melhor oferta")}</span>
            <strong class="mono positive">${formatarMoeda(item.precoEncontrado)}</strong>
          </div>
        </div>
        <div class="comp-savings-row">
          <span class="profit-pill mono ${diff >= 0 ? "positive" : "negative"}">
            ${diff >= 0 ? `Economia ${formatarMoeda(diff)} (-${pct.toFixed(0)}%)` : `+${formatarMoeda(Math.abs(diff))} mais caro`}
          </span>
          ${hasVenda ? `<span class="rotina-chip mono">Venda: ${formatarMoeda(item.precoVenda)} (${lucroVenda >= 0 ? "+" : ""}${formatarMoeda(lucroVenda)})</span>` : ""}
        </div>
        ${item.observacao ? `<p class="rotina-card-sub">${escapeHtml(item.observacao)}</p>` : ""}
        <select class="comp-status-select" aria-label="Alterar situação">
          <option value="PESQUISANDO" ${item.status === "PESQUISANDO" ? "selected" : ""}>Status: Pesquisando</option>
          <option value="COMPRADO" ${item.status === "COMPRADO" ? "selected" : ""}>Status: Já Comprado</option>
          <option value="VENDIDO" ${item.status === "VENDIDO" ? "selected" : ""}>Status: Já Vendido</option>
        </select>
        <div class="game-card-footer">
          <div>
            ${item.link ? `<a class="btn-mini" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Abrir link ↗</a>` : `<span class="rotina-card-sub">Sem link</span>`}
          </div>
          <div class="card-actions">
            <button class="btn-mini btn-edit-comp" type="button">Editar</button>
            <button class="btn-mini danger btn-del-comp" type="button">✕</button>
          </div>
        </div>
      </div>
    `;

    card.querySelector(".comp-status-select").addEventListener("change", (e) => {
      alterarStatusComparador(item, e.target.value);
    });
    card.querySelector(".btn-edit-comp").addEventListener("click", () => abrirModalComparador(item));
    card.querySelector(".btn-del-comp").addEventListener("click", () => excluirComparador(item));
    els.compCardsGrid.appendChild(card);
  });
}

function atualizarPreviewFotoComparador(src) {
  if (src) {
    els.compPhotoPreview.innerHTML = `<img src="${escapeHtml(src)}" alt="Preview" />`;
  } else {
    els.compPhotoPreview.textContent = "Sem foto";
  }
}

function comprimirImagemArquivo(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 640;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function abrirModalComparador(item = null) {
  els.compInputFotoFile.value = "";
  if (item) {
    els.modalComparadorTitle.textContent = "Editar Produto";
    els.compInputId.value = item.id ?? "";
    els.compInputFotoData.value = item.foto || "";
    els.compInputFotoUrl.value = item.foto && item.foto.startsWith("http") ? item.foto : "";
    atualizarPreviewFotoComparador(item.foto || "");
    els.compInputNome.value = item.nome || "";
    els.compInputCategoria.value = item.categoria || "Outros";
    els.compInputPrecoRef.value = item.precoReferencia ?? "";
    els.compInputLojaRef.value = item.lojaReferencia || "";
    els.compInputPrecoEnc.value = item.precoEncontrado ?? "";
    els.compInputLojaEnc.value = item.lojaEncontrada || "";
    els.compInputStatus.value = item.status || "PESQUISANDO";
    els.compInputPrecoVenda.value = item.precoVenda ?? "";
    els.compInputLink.value = item.link || "";
    els.compInputObs.value = item.observacao || "";
  } else {
    els.modalComparadorTitle.textContent = "Novo Produto para Comparar";
    els.compInputId.value = "";
    els.compInputFotoData.value = "";
    els.compInputFotoUrl.value = "";
    atualizarPreviewFotoComparador("");
    els.compInputNome.value = "";
    els.compInputCategoria.value = "Eletrônicos";
    els.compInputPrecoRef.value = "";
    els.compInputLojaRef.value = "";
    els.compInputPrecoEnc.value = "";
    els.compInputLojaEnc.value = "";
    els.compInputStatus.value = "PESQUISANDO";
    els.compInputPrecoVenda.value = "";
    els.compInputLink.value = "";
    els.compInputObs.value = "";
  }
  els.modalComparador.classList.remove("hidden");
  setTimeout(() => els.compInputNome.focus(), 30);
}

async function salvarComparador(payload, id) {
  const isEdit = Boolean(id);
  const url = isEdit ? `${API_COMPARADOR}/${id}` : API_COMPARADOR;
  const method = isEdit ? "PUT" : "POST";
  try {
    await apiRequest(url, { method, body: JSON.stringify(payload) });
    showToast(isEdit ? "Produto atualizado!" : "Produto adicionado ao comparador!", "success");
    fecharModais();
    await carregarComparador();
  } catch (err) {
    showToast(`Erro ao salvar produto (${err.message})`, "error");
  }
}

async function alterarStatusComparador(item, novoStatus) {
  const statusAnterior = item.status;
  item.status = novoStatus;
  renderComparador();
  const payload = { ...item, status: novoStatus };
  try {
    await apiRequest(`${API_COMPARADOR}/${item.id}`, { method: "PUT", body: JSON.stringify(payload) });
    showToast(`"${item.nome}" marcado como ${novoStatus.toLowerCase()}.`, "success");
  } catch (err) {
    item.status = statusAnterior;
    renderComparador();
    showToast(`Erro ao atualizar status (${err.message})`, "error");
  }
}

async function excluirComparador(item) {
  if (!confirm(`Deseja remover "${item.nome}" do comparador?`)) return;
  try {
    await apiRequest(`${API_COMPARADOR}/${item.id}`, { method: "DELETE" });
    showToast("Produto removido.", "info");
    await carregarComparador();
  } catch (err) {
    showToast(`Erro ao excluir (${err.message})`, "error");
  }
}

els.btnNovoComparador.addEventListener("click", () => abrirModalComparador());

els.compInputFotoFile.addEventListener("change", async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    const dataUrl = await comprimirImagemArquivo(file);
    els.compInputFotoData.value = dataUrl;
    els.compInputFotoUrl.value = "";
    atualizarPreviewFotoComparador(dataUrl);
  } catch {
    showToast("Não foi possível ler a imagem selecionada.", "error");
  }
});

els.compInputFotoUrl.addEventListener("input", (e) => {
  const url = e.target.value.trim();
  if (url) {
    els.compInputFotoData.value = url;
    atualizarPreviewFotoComparador(url);
  }
});

document.querySelectorAll(".comp-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.compFiltroStatus = btn.dataset.compFilter;
    document.querySelectorAll(".comp-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderComparador();
  });
});

els.compSort.addEventListener("change", (e) => {
  state.compSort = e.target.value;
  renderComparador();
});

els.formComparador.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = els.compInputId.value.trim();
  const rawVenda = els.compInputPrecoVenda.value.trim();
  const payload = {
    nome: els.compInputNome.value.trim(),
    categoria: els.compInputCategoria.value,
    foto: els.compInputFotoData.value || els.compInputFotoUrl.value.trim(),
    precoReferencia: Number(els.compInputPrecoRef.value),
    lojaReferencia: els.compInputLojaRef.value.trim(),
    precoEncontrado: Number(els.compInputPrecoEnc.value),
    lojaEncontrada: els.compInputLojaEnc.value.trim(),
    status: els.compInputStatus.value,
    precoVenda: rawVenda !== "" ? Number(rawVenda) : null,
    link: els.compInputLink.value.trim(),
    observacao: els.compInputObs.value.trim(),
  };
  await salvarComparador(payload, id);
});

// ================= MÓDULO ADMIN: USUÁRIOS E PERMISSÕES (/api/admin) =================
async function carregarAdminUsuarios() {
  if (!state.usuario || !state.usuario.admin) return;
  try {
    const dados = await apiRequest(`${API_ADMIN}/usuarios`);
    state.adminUsuarios = Array.isArray(dados) ? dados : [];
  } catch {
    state.adminUsuarios = [];
  }
  if (els.navCountUsuarios) els.navCountUsuarios.textContent = String(state.adminUsuarios.length);
  renderAdminUsuarios();
}

function renderAdminUsuarios() {
  const lista = state.adminUsuarios;
  const admins = lista.filter((u) => u.admin);
  els.adminStatTotal.textContent = String(lista.length);
  els.adminStatAdmins.textContent = String(admins.length);
  els.adminStatPadrao.textContent = String(lista.length - admins.length);

  const termo = state.activeNav === "admin" ? state.busca.trim().toLowerCase() : "";
  const filtrados = lista.filter((u) => {
    if (!termo) return true;
    return (
      String(u.nome || "").toLowerCase().includes(termo) ||
      String(u.email || "").toLowerCase().includes(termo)
    );
  });

  els.adminUsuariosList.innerHTML = "";
  if (filtrados.length === 0) {
    els.adminUsuariosList.innerHTML = `<div class="cat-empty">Nenhum usuário encontrado.</div>`;
    return;
  }

  filtrados.forEach((u) => {
    const iniciais = (u.nome || u.email || "U")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("");
    const perms = Array.isArray(u.permissoes) ? u.permissoes : [];
    const dataCadastro = u.criadoEm ? formatarDataNoticia(u.criadoEm) : "Cadastrado";

    const card = document.createElement("article");
    card.className = "admin-user-card";
    card.innerHTML = `
      <div class="admin-user-head">
        <div class="admin-user-identity">
          <div class="profile-avatar">${u.fotoUrl ? `<img src="${escapeHtml(u.fotoUrl)}" alt="" />` : escapeHtml(iniciais)}</div>
          <div class="admin-user-meta">
            <div class="admin-user-name">
              <span>${escapeHtml(u.nome)}</span>
              <span class="admin-role-badge ${u.admin ? "is-admin" : ""}">${u.admin ? "Admin" : "Usuário"}</span>
            </div>
            <span class="admin-user-email">${escapeHtml(u.email)} • ${escapeHtml(u.provider || "LOCAL")} • ${escapeHtml(dataCadastro)}</span>
          </div>
        </div>
      </div>
      <div class="admin-perms-row"></div>
    `;

    const permsRow = card.querySelector(".admin-perms-row");
    MODULOS_SISTEMA.forEach((mod) => {
      const ativo = u.admin || perms.includes(mod.key);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `admin-perm-chip${ativo ? " enabled" : ""}`;
      btn.disabled = Boolean(u.admin);
      btn.textContent = `${ativo ? "✓" : "+"} ${mod.label}`;
      if (!u.admin) {
        btn.addEventListener("click", () => alternarPermissaoUsuario(u, mod.key));
      }
      permsRow.appendChild(btn);
    });

    els.adminUsuariosList.appendChild(card);
  });
}

async function alternarPermissaoUsuario(user, modulo) {
  const atual = Array.isArray(user.permissoes) ? [...user.permissoes] : [];
  const next = atual.includes(modulo) ? atual.filter((m) => m !== modulo) : [...atual, modulo];
  if (next.length === 0) {
    showToast("O usuário precisa ter pelo menos 1 funcionalidade liberada.", "error");
    return;
  }
  // Atualização instantânea na tela (sem esperar loading)
  user.permissoes = next;
  renderAdminUsuarios();
  try {
    const atualizado = await apiRequest(`${API_ADMIN}/usuarios/${user.id}/permissoes`, {
      method: "PUT",
      body: JSON.stringify({ permissoes: next }),
    });
    const idx = state.adminUsuarios.findIndex((u) => u.id === user.id);
    if (idx >= 0) state.adminUsuarios[idx] = atualizado;
    renderAdminUsuarios();
    showToast(`Permissões de ${user.nome} atualizadas!`, "success");
  } catch (err) {
    user.permissoes = atual;
    renderAdminUsuarios();
    showToast(`Erro ao atualizar permissões (${err.message})`, "error");
  }
}

els.btnAdminRecarregar.addEventListener("click", carregarAdminUsuarios);
els.btnAdminNovoUsuario.addEventListener("click", () => {
  els.adminNewNome.value = "";
  els.adminNewEmail.value = "";
  els.adminNewSenha.value = "";
  els.modalAdminUsuario.classList.remove("hidden");
  setTimeout(() => els.adminNewNome.focus(), 30);
});

els.formAdminUsuario.addEventListener("submit", async (e) => {
  e.preventDefault();
  const perms = [...els.adminNewPerms.querySelectorAll("input:checked")].map((i) => i.value);
  const payload = {
    nome: els.adminNewNome.value.trim(),
    email: els.adminNewEmail.value.trim(),
    senha: els.adminNewSenha.value,
    permissoes: perms,
  };
  try {
    const res = await fetch(`${API_ADMIN}/usuarios`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.erro || "Erro ao criar usuário.", "error");
      return;
    }
    showToast(`Conta criada para ${data.nome}!`, "success");
    fecharModais();
    await carregarAdminUsuarios();
  } catch {
    showToast("Erro ao conectar com o servidor.", "error");
  }
});

function mostrarApp(user) {
  state.usuario = user;
  atualizarPerfilUI(user);
  aplicarPermissoesUI(user);
  setStatus("Online", "ok");
  carregarAcoesSalvas();
  els.authScreen.classList.add("hidden");
  els.appLayout.classList.remove("hidden");
  aplicarNavegacao(state.activeNav || "dashboard");
  if (temPermissao("catalogo")) carregarItens();
  if (temPermissao("financas")) carregarFinancas();
  if (temPermissao("rotinas")) carregarRotinas();
  if (temPermissao("comparador")) carregarComparador();
  if (user && user.admin) carregarAdminUsuarios();
}

function mostrarLogin() {
  state.usuario = null;
  state.itens = [];
  state.financas = [];
  els.appLayout.classList.add("hidden");
  els.authScreen.classList.remove("hidden");
}

async function verificarSessao() {
  try {
    const cfg = await apiRequest(`${API_AUTH}/config`);
    state.googleEnabled = Boolean(cfg && cfg.googleEnabled);
  } catch {
    state.googleEnabled = false;
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get("authError")) {
    mostrarErroAuth("Não foi possível entrar com o Google. Verifique as credenciais ou use e-mail e senha.");
    window.history.replaceState({}, "", "/");
  }

  try {
    const user = await apiRequest(`${API_AUTH}/me`);
    mostrarApp(user);
  } catch {
    mostrarLogin();
  }
}

async function fazerLogout() {
  try {
    await apiRequest(`${API_AUTH}/logout`, { method: "POST" });
  } catch {}
  mostrarLogin();
  showToast("Você saiu da sua conta.", "info");
}

els.tabAuthLogin.addEventListener("click", () => setAuthMode("login"));
els.tabAuthRegister.addEventListener("click", () => setAuthMode("register"));

els.btnGoogleLogin.addEventListener("click", () => {
  if (!state.googleEnabled) {
    mostrarErroAuth(
      "Login com Google ainda precisa das chaves GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET configuradas. Por enquanto, entre com seu e-mail e senha abaixo!"
    );
    return;
  }
  window.location.href = "/oauth2/authorization/google";
});

els.formAuth.addEventListener("submit", async (e) => {
  e.preventDefault();
  els.authError.classList.add("hidden");
  const isRegister = state.authMode === "register";
  const endpoint = isRegister ? `${API_AUTH}/register` : `${API_AUTH}/login`;
  const payload = isRegister
    ? {
        nome: els.authNome.value.trim(),
        email: els.authEmail.value.trim(),
        senha: els.authSenha.value,
      }
    : {
        email: els.authEmail.value.trim(),
        senha: els.authSenha.value,
      };

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      mostrarErroAuth(data.erro || "Erro ao autenticar.");
      return;
    }
    els.authSenha.value = "";
    mostrarApp(data);
    showToast(isRegister ? `Bem-vindo, ${data.nome}!` : `Olá, ${data.nome}!`, "success");
  } catch {
    mostrarErroAuth("Não foi possível conectar ao servidor.");
  }
});

els.btnLogout.addEventListener("click", fazerLogout);
els.btnLogoutMobile.addEventListener("click", fazerLogout);

// Inicializa verificando se o usuário já está logado
verificarSessao();
