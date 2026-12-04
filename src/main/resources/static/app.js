/**
 * NEXUS K — Front-end (Dark Graphite + Bottom Dock)
 */

const API_URL = "/api/jogos";
const API_FINANCAS = "/api/financas";
const API_CARTEIRA = "/api/carteira";
const API_AUTH = "/api/auth";
const API_MERCADO_NOTICIAS = "/api/mercado/noticias";
const API_ROTINAS = "/api/rotinas";
const API_COMPARADOR = "/api/comparador";
const API_ADMIN = "/api/admin";

const MODULOS_SISTEMA = [
  { key: "dashboard", label: "Dashboard" },
  { key: "acoes", label: "Ações" },
  { key: "carteira", label: "Carteira" },
  { key: "financas", label: "Finanças" },
  { key: "rotinas", label: "Rotinas" },
  { key: "comparador", label: "Compras" },
  { key: "catalogo", label: "Catálogo" },
];

const METODOLOGIA_CARTEIRA = [
  { key: "ACOES_BR", label: "Ações BR", metaPct: 50, cor: "#34d399" },
  { key: "TESOURO_CDI", label: "Tesouro / CDI", metaPct: 25, cor: "#38bdf8" },
  { key: "STOCKS_EUA", label: "Stocks EUA", metaPct: 15, cor: "#a78bfa" },
  { key: "CRIPTO", label: "Cripto", metaPct: 8, cor: "#f5b942" },
];

const DONUT_PALETTE = ["#34d399", "#38bdf8", "#a78bfa", "#f5b942", "#f87171", "#9ca3af", "#fb923c", "#2dd4bf"];

const state = {
  usuario: null,
  authMode: "login",
  mercadoInicializado: false,
  chartSymbol: "FX_IDC:USDBRL",
  acoes: [],
  acaoAtivaSymbol: null,
  stockPickerCat: "todas",
  stockPickerBusca: "",
  carteiraAtivos: [],
  cartFiltro: "todos",
  aporteMensal: 1750,
  metaPatrimonio: 100000,
  rotinas: [],
  comparador: [],
  compFiltroStatus: "todos",
  compSort: "recentes",
  adminUsuarios: [],
  itens: [],
  financas: [],
  busca: "",
  filtroTab: "todos",
  finFiltroTipo: "todos",
  finFiltroCategoria: "todas",
  finCatMode: "SAIDA",
  viewMode: "grid",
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
  formAuth: document.getElementById("form-auth"),
  profileAvatar: document.getElementById("profile-avatar"),
  profileName: document.getElementById("profile-name"),
  btnLogout: document.getElementById("btn-logout"),
  statusApi: document.getElementById("status-api"),
  inputBusca: document.getElementById("input-busca"),
  dockNavAdmin: document.getElementById("dock-nav-admin"),
  // Dashboard
  marketView: document.getElementById("dashboard-market-view"),
  tvTickerTape: document.getElementById("tv-ticker-tape"),
  tvMiniDolar: document.getElementById("tv-mini-dolar"),
  tvMiniIbov: document.getElementById("tv-mini-ibov"),
  tvMiniBtc: document.getElementById("tv-mini-btc"),
  tvMainChart: document.getElementById("tv-main-chart"),
  tvMarketOverview: document.getElementById("tv-market-overview"),
  tvEconomicCalendar: document.getElementById("tv-economic-calendar"),
  marketNewsList: document.getElementById("market-news-list"),
  btnReloadNews: document.getElementById("btn-reload-news"),
  homeRotinasSection: document.getElementById("home-rotinas-section"),
  homeRotinasGrid: document.getElementById("home-rotinas-grid"),
  btnHomeReloadRotinas: document.getElementById("btn-home-reload-rotinas"),
  dashCarteiraTotal: document.getElementById("dash-carteira-total"),
  dashCarteiraSub: document.getElementById("dash-carteira-sub"),
  dashFinSaldo: document.getElementById("dash-fin-saldo"),
  dashFinSub: document.getElementById("dash-fin-sub"),
  dashAporteMeta: document.getElementById("dash-aporte-meta"),
  dashAporteSub: document.getElementById("dash-aporte-sub"),
  dashAlertasCount: document.getElementById("dash-alertas-count"),
  dashAlertasSub: document.getElementById("dash-alertas-sub"),
  // Ações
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
  // Carteira
  carteiraView: document.getElementById("carteira-view"),
  btnCarteiraCotacoes: document.getElementById("btn-carteira-cotacoes"),
  btnNovoAtivo: document.getElementById("btn-novo-ativo"),
  cartPatrimonio: document.getElementById("cart-patrimonio"),
  cartPatrimonioSub: document.getElementById("cart-patrimonio-sub"),
  cartInvestido: document.getElementById("cart-investido"),
  cartLucro: document.getElementById("cart-lucro"),
  cartLucroPct: document.getElementById("cart-lucro-pct"),
  cartAlertas: document.getElementById("cart-alertas"),
  cartAlertasSub: document.getElementById("cart-alertas-sub"),
  btnEditarMetaPatrimonio: document.getElementById("btn-editar-meta-patrimonio"),
  cartMetaValor: document.getElementById("cart-meta-valor"),
  cartMetaBar: document.getElementById("cart-meta-bar"),
  cartMetaPct: document.getElementById("cart-meta-pct"),
  cartMetaTempo: document.getElementById("cart-meta-tempo"),
  cartBalanceStatus: document.getElementById("cart-balance-status"),
  cartDonutChart: document.getElementById("cart-donut-chart"),
  cartAlocacaoLista: document.getElementById("cart-alocacao-lista"),
  cartAporteInput: document.getElementById("cart-aporte-input"),
  cartNorteAporte: document.getElementById("cart-norte-aporte"),
  cartEmptyState: document.getElementById("cart-empty-state"),
  cartAtivosGrid: document.getElementById("cart-ativos-grid"),
  modalAtivo: document.getElementById("modal-ativo"),
  modalAtivoTitle: document.getElementById("modal-ativo-title"),
  formAtivo: document.getElementById("form-ativo"),
  ativoInputId: document.getElementById("ativo-input-id"),
  ativoInputCategoria: document.getElementById("ativo-input-categoria"),
  ativoInputTicker: document.getElementById("ativo-input-ticker"),
  ativoInputQtd: document.getElementById("ativo-input-qtd"),
  ativoInputPm: document.getElementById("ativo-input-pm"),
  ativoInputTeto: document.getElementById("ativo-input-teto"),
  modalMetaPatrimonio: document.getElementById("modal-meta-patrimonio"),
  formMetaPatrimonio: document.getElementById("form-meta-patrimonio"),
  metaPatrimonioInput: document.getElementById("meta-patrimonio-input"),
  modalAporteAtivo: document.getElementById("modal-aporte-ativo"),
  modalAporteTitle: document.getElementById("modal-aporte-title"),
  modalAporteSub: document.getElementById("modal-aporte-sub"),
  formAporteAtivo: document.getElementById("form-aporte-ativo"),
  aporteAtivoId: document.getElementById("aporte-ativo-id"),
  aporteAtivoQtd: document.getElementById("aporte-ativo-qtd"),
  aporteAtivoPreco: document.getElementById("aporte-ativo-preco"),
  aportePmPreview: document.getElementById("aporte-pm-preview"),
  // Finanças
  financasView: document.getElementById("financas-view"),
  statusFinancas: document.getElementById("status-financas"),
  btnNovaFinanca: document.getElementById("btn-nova-financa"),
  finSaldo: document.getElementById("fin-saldo"),
  finSaldoSub: document.getElementById("fin-saldo-sub"),
  finEntradas: document.getElementById("fin-entradas"),
  finEntradasSub: document.getElementById("fin-entradas-sub"),
  finSaidas: document.getElementById("fin-saidas"),
  finSaidasSub: document.getElementById("fin-saidas-sub"),
  finAporteMensal: document.getElementById("fin-aporte-mensal"),
  btnFinIrCarteira: document.getElementById("btn-fin-ir-carteira"),
  finAportePreview: document.getElementById("fin-aporte-preview"),
  finFiltroCategoria: document.getElementById("fin-filtro-categoria"),
  finEmptyState: document.getElementById("fin-empty-state"),
  finLista: document.getElementById("fin-lista"),
  finDonutChart: document.getElementById("fin-donut-chart"),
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
  finParcelasGroup: document.getElementById("fin-parcelas-group"),
  finInputParcelas: document.getElementById("fin-input-parcelas"),
  // Rotinas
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
  rotinaInputKeywords: document.getElementById("rotina-input-keywords"),
  rotinaInputPeriodo: document.getElementById("rotina-input-periodo"),
  rotinaInputFrequencia: document.getElementById("rotina-input-frequencia"),
  rotinaInputHorario: document.getElementById("rotina-input-horario"),
  rotinaInputHome: document.getElementById("rotina-input-home"),
  rotinaInputEmail: document.getElementById("rotina-input-email"),
  rotinaInputAtiva: document.getElementById("rotina-input-ativa"),
  // Compras & Vendas Pessoais (Ideias)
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
  compInputPrecoEnc: document.getElementById("comp-input-preco-enc"),
  compInputStatus: document.getElementById("comp-input-status"),
  // Catálogo 2027
  heroSection: document.getElementById("dashboard-hero-section"),
  catalogSection: document.getElementById("catalog-section"),
  recoveryFill: document.getElementById("recovery-fill"),
  statRecoveryPct: document.getElementById("stat-recovery-pct"),
  statRecoverySub: document.getElementById("stat-recovery-sub"),
  statTotalJogosSub: document.getElementById("stat-total-jogos-sub"),
  statSoldSub: document.getElementById("stat-sold-sub"),
  statFaltaSub: document.getElementById("stat-falta-sub"),
  statTotalPreco: document.getElementById("stat-total-preco"),
  statTotalVenda: document.getElementById("stat-total-venda"),
  statLucro: document.getElementById("stat-lucro"),
  tableCount: document.getElementById("table-count"),
  btnLimparCatalogo: document.getElementById("btn-limpar-catalogo"),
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
  // Admin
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
  toastContainer: document.getElementById("toast-container"),
};

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function formatarMoeda(valor) {
  const num = Number(valor);
  return moeda.format(Number.isFinite(num) ? num : 0);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type === "error" ? "toast-error" : type === "success" ? "toast-success" : ""}`;
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function setStatus(label, statusType) {
  if (!els.statusApi) return;
  els.statusApi.className = `status-inline status-${statusType}`;
  els.statusApi.querySelector(".status-text").textContent = label;
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!response.ok) {
    if (response.status === 401 && state.usuario && !url.startsWith(API_AUTH)) {
      mostrarLogin();
      showToast("Sua sessão expirou. Entre novamente.", "info");
    }
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// ================= SVG DONUT CHART GENERATOR =================
function renderSvgDonut(container, segments, centerTop, centerBottom) {
  if (!container) return;
  const total = segments.reduce((acc, s) => acc + (Number(s.value) || 0), 0);
  const r = 64;
  const c = 2 * Math.PI * r;

  if (total <= 0) {
    container.innerHTML = `
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="18" />
      </svg>
      <div class="donut-center-label"><span>${escapeHtml(centerTop)}</span><strong>${escapeHtml(centerBottom)}</strong></div>
    `;
    return;
  }

  let offset = 0;
  const circles = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const pct = s.value / total;
      const dash = pct * c;
      const html = `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${s.color}" stroke-width="18" stroke-dasharray="${dash.toFixed(2)} ${(c - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 80 80)" />`;
      offset += dash;
      return html;
    })
    .join("");

  container.innerHTML = `
    <svg width="160" height="160" viewBox="0 0 160 160">
      <circle cx="80" cy="80" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="18" />
      ${circles}
    </svg>
    <div class="donut-center-label"><span>${escapeHtml(centerTop)}</span><strong class="mono">${escapeHtml(centerBottom)}</strong></div>
  `;
}

// ================= PERMISSÕES & NAVEGAÇÃO (DOCK INFERIOR) =================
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

  document.querySelectorAll(".dock-btn[data-nav]").forEach((btn) => {
    const nav = btn.dataset.nav;
    if (nav === "admin") {
      btn.classList.toggle("hidden", !isAdmin);
    } else {
      btn.classList.toggle("hidden", !perms.includes(nav));
    }
  });

  if (els.btnApiInfo) els.btnApiInfo.classList.toggle("hidden", !isAdmin);
}

function aplicarNavegacao(nav) {
  let destino = nav;
  if (state.usuario && !temPermissao(destino)) {
    const firstAllowed = MODULOS_SISTEMA.find((m) => temPermissao(m.key));
    destino = firstAllowed ? firstAllowed.key : "dashboard";
  }

  state.activeNav = destino;
  document.querySelectorAll(".dock-btn").forEach((b) =>
    b.classList.toggle("active", b.dataset.nav === destino)
  );

  els.marketView.classList.toggle("hidden", destino !== "dashboard");
  els.acoesView.classList.toggle("hidden", destino !== "acoes");
  els.carteiraView.classList.toggle("hidden", destino !== "carteira");
  els.financasView.classList.toggle("hidden", destino !== "financas");
  els.rotinasView.classList.toggle("hidden", destino !== "rotinas");
  els.comparadorView.classList.toggle("hidden", destino !== "comparador");
  els.heroSection.classList.toggle("hidden", destino !== "catalogo");
  els.catalogSection.classList.toggle("hidden", destino !== "catalogo");
  els.adminView.classList.toggle("hidden", destino !== "admin");
  els.btnNovoJogo.classList.toggle("hidden", destino !== "catalogo");

  const placeholders = {
    dashboard: "Buscar no painel...",
    acoes: "Filtrar suas ações...",
    carteira: "Buscar ativos por ticker ou nome...",
    financas: "Buscar lançamentos ou categorias...",
    rotinas: "Buscar rotinas...",
    comparador: "Buscar ideias de compra ou venda...",
    catalogo: "Buscar itens ou lote...",
    admin: "Buscar usuários...",
  };
  els.inputBusca.placeholder = placeholders[destino] || "Buscar...";

  if (destino === "dashboard") {
    initMercadoWidgets();
    carregarNoticiasMercado();
    atualizarResumoDashboard();
    if (temPermissao("rotinas")) carregarBriefingsHome();
  } else if (destino === "acoes") {
    renderAcoesView();
  } else if (destino === "carteira") {
    renderCarteira();
    carregarCarteira(true);
  } else if (destino === "financas") {
    renderFinancas();
    carregarFinancas();
  } else if (destino === "rotinas") {
    renderRotinas();
    carregarRotinas();
  } else if (destino === "comparador") {
    renderComparador();
    carregarComparador();
  } else if (destino === "catalogo") {
    renderTudoCatalogo();
    carregarItens();
  } else if (destino === "admin") {
    carregarAdminUsuarios();
  }
}

document.querySelectorAll(".dock-btn").forEach((btn) => {
  btn.addEventListener("click", () => aplicarNavegacao(btn.dataset.nav));
});

document.querySelectorAll("[data-jump-nav]").forEach((btn) => {
  btn.addEventListener("click", () => aplicarNavegacao(btn.dataset.jumpNav));
});

// ================= APORTE MENSAL & META PATRIMONIAL =================
function carregarAporteMensalSalvo() {
  const saved = lerCache("aporte_mensal");
  state.aporteMensal = saved != null && Number(saved) >= 0 ? Number(saved) : 1750;
  const savedMeta = lerCache("meta_patrimonio");
  state.metaPatrimonio = savedMeta != null && Number(savedMeta) > 0 ? Number(savedMeta) : 100000;
  if (els.finAporteMensal) els.finAporteMensal.value = state.aporteMensal;
  if (els.cartAporteInput) els.cartAporteInput.value = state.aporteMensal;
  renderAportePreviews();
}

function atualizarAporteMensal(valor) {
  const num = Math.max(0, Number(valor) || 0);
  state.aporteMensal = num;
  salvarCache("aporte_mensal", num);
  if (els.finAporteMensal && Number(els.finAporteMensal.value) !== num) els.finAporteMensal.value = num;
  if (els.cartAporteInput && Number(els.cartAporteInput.value) !== num) els.cartAporteInput.value = num;
  renderAportePreviews();
  renderMetaPatrimonial(calcularTotaisPorCategoria().total);
  atualizarResumoDashboard();
}

function formatarTempoMeta(meses) {
  if (!Number.isFinite(meses) || meses <= 0) return "Meta atingida!";
  if (meses < 12) return `~${Math.ceil(meses)} ${Math.ceil(meses) === 1 ? "mês" : "meses"}`;
  const anos = meses / 12;
  return `~${anos.toFixed(1).replace(".", ",")} anos`;
}

function renderMetaPatrimonial(patrimonioAtual) {
  if (!els.cartMetaValor) return;
  const meta = Math.max(1, Number(state.metaPatrimonio) || 100000);
  const pctFeito = Math.min(100, (patrimonioAtual / meta) * 100);
  const pctFalta = Math.max(0, 100 - pctFeito);
  const faltaValor = Math.max(0, meta - patrimonioAtual);

  els.cartMetaValor.textContent = formatarMoeda(meta).replace(",00", "");
  els.cartMetaBar.style.width = `${pctFeito.toFixed(1)}%`;

  if (faltaValor <= 0) {
    els.cartMetaPct.textContent = "100% — Meta atingida!";
    els.cartMetaTempo.textContent = `Aporte: ${formatarMoeda(state.aporteMensal)}/mês`;
  } else {
    els.cartMetaPct.textContent = `${pctFeito.toFixed(1)}% • Faltam ${pctFalta.toFixed(1)}%`;
    if (state.aporteMensal > 0) {
      const meses = faltaValor / state.aporteMensal;
      els.cartMetaTempo.textContent = `${formatarMoeda(state.aporteMensal)}/mês → ${formatarTempoMeta(meses)}`;
    } else {
      els.cartMetaTempo.textContent = "Defina um aporte mensal";
    }
  }
}

function calcularRebalanceamentoAporte(aporteTotal) {
  const totais = calcularTotaisPorCategoria();
  const patTotal = totais.total;
  const somaMetas = METODOLOGIA_CARTEIRA.reduce((s, m) => s + m.metaPct, 0);

  // Sem patrimônio ainda: divide proporcionalmente pela metodologia
  if (patTotal <= 0) {
    return {
      balanceada: true,
      itens: METODOLOGIA_CARTEIRA.map((m) => ({
        ...m,
        pctAtual: 0,
        aporteRecomendado: aporteTotal * (m.metaPct / somaMetas),
        status: "INICIAL",
      })),
    };
  }

  // Calcula déficit real de cada classe: se já bateu ou passou da meta, aporte = 0!
  const analisados = METODOLOGIA_CARTEIRA.map((m) => {
    const valorAtual = totais.porCat[m.key] || 0;
    const pctAtual = (valorAtual / patTotal) * 100;
    const deficit = Math.max(0, m.metaPct - pctAtual);
    return { ...m, valorAtual, pctAtual, deficit };
  });

  const somaDeficits = analisados.reduce((s, a) => s + a.deficit, 0);
  const maxDesvio = Math.max(...analisados.map((a) => Math.abs(a.pctAtual - a.metaPct)));
  const balanceada = maxDesvio <= 3;

  const itens = analisados.map((a) => {
    let aporteRecomendado = 0;
    let status = "OK";
    if (somaDeficits > 0) {
      if (a.deficit > 0) {
        aporteRecomendado = aporteTotal * (a.deficit / somaDeficits);
        status = "REBALANCEAR";
      } else {
        aporteRecomendado = 0;
        status = "ACIMA";
      }
    } else {
      aporteRecomendado = aporteTotal * (a.metaPct / somaMetas);
      status = "OK";
    }
    return { ...a, aporteRecomendado, status };
  });

  return { balanceada, itens };
}

function renderAportePreviews() {
  const valor = state.aporteMensal;
  const { balanceada, itens } = calcularRebalanceamentoAporte(valor);

  if (els.cartBalanceStatus) {
    const pat = calcularTotaisPorCategoria().total;
    if (pat <= 0) {
      els.cartBalanceStatus.textContent = "Cadastre seus ativos para ver o balanceamento";
    } else if (balanceada) {
      els.cartBalanceStatus.innerHTML = `<span style="color:var(--emerald);font-weight:600;">✓ Carteira balanceada</span> com sua metodologia`;
    } else {
      const acima = itens.filter((i) => i.status === "ACIMA").map((i) => `${i.label} (${i.pctAtual.toFixed(0)}%)`).join(", ");
      els.cartBalanceStatus.innerHTML = `<span style="color:var(--gold);font-weight:600;">Desbalanceada</span>${acima ? ` — acima da meta em ${escapeHtml(acima)}` : ""}`;
    }
  }

  // Preview em Finanças (já respeitando o rebalanceamento!)
  if (els.finAportePreview) {
    els.finAportePreview.innerHTML = itens
      .map((m) => `
        <div class="aporte-preview-pill${m.status === "ACIMA" ? " pausado" : ""}">
          <span><strong style="color:${m.cor}">●</strong> ${m.label}</span>
          <strong class="mono">${m.status === "ACIMA" ? "R$ 0,00 (acima)" : formatarMoeda(m.aporteRecomendado)}</strong>
        </div>
      `)
      .join("");
  }

  // Norte inteligente na Carteira
  if (els.cartNorteAporte) {
    els.cartNorteAporte.innerHTML = itens
      .map((m) => {
        const isAcima = m.status === "ACIMA";
        const isRebal = m.status === "REBALANCEAR";
        const sub = isAcima
          ? `Já está em ${m.pctAtual.toFixed(0)}% (meta ${m.metaPct}%) — não aportar este mês`
          : isRebal
            ? `Está em ${m.pctAtual.toFixed(0)}% → aportar para chegar em ${m.metaPct}%`
            : `Seguir proporção (${m.metaPct}%)`;

        return `
          <div class="norte-row${isRebal ? " prioridade" : ""}${isAcima ? " pausado" : ""}">
            <div>
              <div class="alocacao-dot-name">
                <span class="alocacao-dot" style="background:${m.cor}"></span>
                <span>${m.label}</span>
              </div>
              <span class="rotina-card-sub">${sub}</span>
            </div>
            <strong class="mono">${isAcima ? "R$ 0,00" : formatarMoeda(m.aporteRecomendado)}</strong>
          </div>
        `;
      })
      .join("");
  }
}

if (els.btnEditarMetaPatrimonio) {
  els.btnEditarMetaPatrimonio.addEventListener("click", () => {
    els.metaPatrimonioInput.value = state.metaPatrimonio;
    els.modalMetaPatrimonio.classList.remove("hidden");
    setTimeout(() => els.metaPatrimonioInput.focus(), 30);
  });
}

if (els.formMetaPatrimonio) {
  els.formMetaPatrimonio.addEventListener("submit", (e) => {
    e.preventDefault();
    const novaMeta = Number(els.metaPatrimonioInput.value);
    if (novaMeta > 0) {
      state.metaPatrimonio = novaMeta;
      salvarCache("meta_patrimonio", novaMeta);
      renderMetaPatrimonial(calcularTotaisPorCategoria().total);
      fecharModais();
      showToast("Meta patrimonial atualizada!", "success");
    }
  });
}

if (els.finAporteMensal) {
  els.finAporteMensal.addEventListener("input", (e) => atualizarAporteMensal(e.target.value));
}
if (els.cartAporteInput) {
  els.cartAporteInput.addEventListener("input", (e) => atualizarAporteMensal(e.target.value));
}
if (els.btnFinIrCarteira) {
  els.btnFinIrCarteira.addEventListener("click", () => aplicarNavegacao("carteira"));
}

// ================= RESUMO DO DASHBOARD =================
function atualizarResumoDashboard() {
  const totais = calcularTotaisPorCategoria();
  const alertas = state.carteiraAtivos.filter((a) => a.precoTeto && Number(a.precoAtual) >= Number(a.precoTeto));

  if (els.dashCarteiraTotal) {
    els.dashCarteiraTotal.textContent = formatarMoeda(totais.total);
    const lucroPct = totais.investido > 0 ? ((totais.total - totais.investido) / totais.investido) * 100 : 0;
    els.dashCarteiraSub.textContent = `${state.carteiraAtivos.length} ativos • ${lucroPct >= 0 ? "+" : ""}${lucroPct.toFixed(1)}%`;
  }

  if (els.dashFinSaldo) {
    const entradas = state.financas.filter((f) => String(f.tipo).toUpperCase() === "ENTRADA").reduce((a, f) => a + (Number(f.valor) || 0), 0);
    const saidas = state.financas.filter((f) => String(f.tipo).toUpperCase() === "SAIDA").reduce((a, f) => a + (Number(f.valor) || 0), 0);
    const saldo = entradas - saidas;
    els.dashFinSaldo.textContent = formatarMoeda(saldo);
    els.dashFinSaldo.className = `dash-kpi-val mono ${saldo >= 0 ? "positive" : "negative"}`;
    els.dashFinSub.textContent = `${state.financas.length} lançamentos`;
  }

  if (els.dashAporteMeta) {
    els.dashAporteMeta.textContent = formatarMoeda(state.aporteMensal);
  }

  if (els.dashAlertasCount) {
    els.dashAlertasCount.textContent = String(alertas.length);
    els.dashAlertasCount.style.color = alertas.length > 0 ? "var(--gold)" : "#fff";
    els.dashAlertasSub.textContent = alertas.length > 0
      ? `Bateu meta: ${alertas.map((a) => a.ticker).join(", ")}`
      : "Nenhum ativo na meta de venda";
  }
}

// ================= CARTEIRA DE INVESTIMENTOS (/api/carteira) =================
function resolverLogoTicker(ativo) {
  if (ativo.logoUrl && ativo.logoUrl.trim()) return ativo.logoUrl.trim();
  const clean = String(ativo.ticker || "").trim().toUpperCase().replace(/^.*:/, "").replace(".SA", "");
  if (ativo.categoria === "ACOES_BR") {
    return `https://icons.brapi.dev/icons/${clean}.svg`;
  }
  if (ativo.categoria === "STOCKS_EUA") {
    return `https://assets.parqet.com/logos/symbol/${clean}?format=png`;
  }
  if (ativo.categoria === "CRIPTO") {
    const sym = clean.replace("USDT", "").replace("USD", "").toLowerCase();
    return `https://assets.coincap.io/assets/icons/${sym}@2x.png`;
  }
  return "";
}

function calcularTotaisPorCategoria() {
  const porCat = { ACOES_BR: 0, TESOURO_CDI: 0, STOCKS_EUA: 0, CRIPTO: 0 };
  let total = 0;
  let investido = 0;
  state.carteiraAtivos.forEach((a) => {
    const qtd = Number(a.quantidade) || 0;
    const pm = Number(a.precoMedio) || 0;
    const atual = Number(a.precoAtual ?? a.precoAtualManual ?? pm) || 0;
    const valAtual = qtd * atual;
    const valInv = qtd * pm;
    total += valAtual;
    investido += valInv;
    if (porCat[a.categoria] !== undefined) {
      porCat[a.categoria] += valAtual;
    }
  });
  return { total, investido, porCat };
}

async function carregarCarteira(comCotacao = true) {
  const cached = lerCache("carteira");
  if (Array.isArray(cached) && state.carteiraAtivos.length === 0) {
    state.carteiraAtivos = cached;
    renderCarteira();
  }
  try {
    const dados = await apiRequest(`${API_CARTEIRA}?comCotacao=${comCotacao}`);
    state.carteiraAtivos = Array.isArray(dados) ? dados : [];
    salvarCache("carteira", state.carteiraAtivos);
  } catch {
    if (!cached) state.carteiraAtivos = [];
  }
  renderCarteira();
  atualizarResumoDashboard();
}

function renderCarteira() {
  const { total, investido, porCat } = calcularTotaisPorCategoria();
  const lucro = total - investido;
  const lucroPct = investido > 0 ? (lucro / investido) * 100 : 0;
  const alertas = state.carteiraAtivos.filter((a) => a.precoTeto && Number(a.precoAtual) >= Number(a.precoTeto));

  els.cartPatrimonio.textContent = formatarMoeda(total);
  els.cartPatrimonioSub.textContent = `${state.carteiraAtivos.length} ativos na carteira`;
  els.cartInvestido.textContent = formatarMoeda(investido);
  els.cartLucro.textContent = `${lucro >= 0 ? "+" : ""}${formatarMoeda(lucro)}`;
  els.cartLucro.className = `kpi-value mono ${lucro >= 0 ? "positive" : "negative"}`;
  els.cartLucroPct.textContent = `${lucroPct >= 0 ? "+" : ""}${lucroPct.toFixed(1)}% de retorno`;
  els.cartAlertas.textContent = String(alertas.length);
  els.cartAlertas.style.color = alertas.length > 0 ? "var(--gold)" : "#fff";
  els.cartAlertasSub.textContent = alertas.length > 0 ? alertas.map((a) => a.ticker).join(", ") : "Nenhum ativo no teto";
  renderMetaPatrimonial(total);

  // Donut de alocação
  const segments = METODOLOGIA_CARTEIRA.map((m) => ({
    value: porCat[m.key] || 0,
    color: m.cor,
  }));
  renderSvgDonut(els.cartDonutChart, segments, "Patrimônio", formatarMoeda(total));

  // Lista comparativa Real vs Meta
  els.cartAlocacaoLista.innerHTML = METODOLOGIA_CARTEIRA.map((m) => {
    const val = porCat[m.key] || 0;
    const pct = total > 0 ? (val / total) * 100 : 0;
    return `
      <div class="alocacao-row">
        <div class="alocacao-row-head">
          <span class="alocacao-dot-name"><span class="alocacao-dot" style="background:${m.cor}"></span>${m.label}</span>
          <span class="mono">${pct.toFixed(1)}% <span style="color:var(--text-muted)">/ meta ${m.metaPct}%</span></span>
        </div>
        <div class="cat-bar-track">
          <div class="cat-bar-fill" style="width:${Math.min(100, pct).toFixed(1)}%; background:${m.cor};"></div>
        </div>
      </div>
    `;
  }).join("");

  renderAportePreviews();

  // Lista de ativos filtrados
  const termo = state.activeNav === "carteira" ? state.busca.trim().toLowerCase() : "";
  const filtrados = state.carteiraAtivos.filter((a) => {
    const bateuMeta = a.precoTeto && Number(a.precoAtual) >= Number(a.precoTeto);
    if (state.cartFiltro === "META" && !bateuMeta) return false;
    if (state.cartFiltro !== "todos" && state.cartFiltro !== "META" && a.categoria !== state.cartFiltro) return false;
    if (!termo) return true;
    return (
      String(a.ticker || "").toLowerCase().includes(termo) ||
      String(a.nome || "").toLowerCase().includes(termo)
    );
  });

  els.cartEmptyState.classList.toggle("hidden", filtrados.length > 0);
  els.cartAtivosGrid.innerHTML = "";

  const catLabels = {
    ACOES_BR: "Ações BR",
    TESOURO_CDI: "Tesouro / CDI",
    STOCKS_EUA: "Stocks EUA",
    CRIPTO: "Cripto",
  };

  filtrados.forEach((a) => {
    const qtd = Number(a.quantidade) || 0;
    const pm = Number(a.precoMedio) || 0;
    const atual = Number(a.precoAtual ?? pm) || 0;
    const totalAtivo = qtd * atual;
    const lucroAtivo = qtd * (atual - pm);
    const varPct = pm > 0 ? ((atual - pm) / pm) * 100 : 0;
    const temTeto = a.precoTeto != null && Number(a.precoTeto) > 0;
    const bateuMeta = temTeto && atual >= Number(a.precoTeto);
    const pctAteTeto = temTeto ? Math.min(100, (atual / Number(a.precoTeto)) * 100) : 0;
    const logo = resolverLogoTicker(a);
    const iniciais = String(a.ticker || "AT").slice(0, 4);

    const card = document.createElement("article");
    card.className = `ativo-card${bateuMeta ? " meta-atingida" : ""}`;
    card.innerHTML = `
      <div class="ativo-card-head">
        <div class="ativo-logo">
          ${logo ? `<img src="${escapeHtml(logo)}" alt="${escapeHtml(a.ticker)}" onerror="this.remove();" />` : ""}
          <span>${escapeHtml(iniciais)}</span>
        </div>
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:6px;">
            <strong class="mono">${escapeHtml(a.ticker)}</strong>
            <span class="rotina-template-badge">${escapeHtml(catLabels[a.categoria] || a.categoria)}</span>
          </div>
          <span class="rotina-card-sub" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(a.nome || a.ticker)}</span>
        </div>
        <strong class="mono">${formatarMoeda(totalAtivo)}</strong>
      </div>

      ${bateuMeta ? `
        <div class="ativo-meta-alert">
          <span>🔔 META ATINGIDA (${formatarMoeda(a.precoTeto)})</span>
          <span>${escapeHtml(a.acaoMeta || "VENDER")}</span>
        </div>
      ` : ""}

      <div class="ativo-metrics-grid">
        <div class="ativo-metric">
          <span>Preço Médio</span>
          <strong class="mono">${formatarMoeda(pm)}</strong>
        </div>
        <div class="ativo-metric">
          <span>Atual ${a.cotacaoAoVivo ? "(ao vivo)" : ""}</span>
          <strong class="mono">${formatarMoeda(atual)}</strong>
        </div>
        <div class="ativo-metric">
          <span>Resultado</span>
          <strong class="mono ${lucroAtivo >= 0 ? "positive" : "negative"}">${varPct >= 0 ? "+" : ""}${varPct.toFixed(1)}%</strong>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);">
        <span>Qtd: <strong class="mono" style="color:var(--text);">${qtd}</strong></span>
        <span class="mono ${lucroAtivo >= 0 ? "positive" : "negative"}">${lucroAtivo >= 0 ? "+" : ""}${formatarMoeda(lucroAtivo)}</span>
      </div>

      ${temTeto ? `
        <div class="alocacao-row">
          <div class="alocacao-row-head" style="font-size:11.5px;">
            <span style="color:var(--text-muted);">Preço teto (${escapeHtml(a.acaoMeta || "VENDER")})</span>
            <span class="mono">${formatarMoeda(a.precoTeto)} (${pctAteTeto.toFixed(0)}%)</span>
          </div>
          <div class="cat-bar-track">
            <div class="cat-bar-fill" style="width:${pctAteTeto.toFixed(0)}%;background:${bateuMeta ? "var(--gold)" : "#6b7280"};"></div>
          </div>
        </div>
      ` : ""}

      <div class="game-card-footer">
        <button class="btn-mini btn-ativo-aporte" type="button">+ Aporte (PM)</button>
        <div class="card-actions">
          <button class="btn-mini btn-ativo-edit" type="button">Editar</button>
          <button class="btn-mini danger btn-ativo-del" type="button">✕</button>
        </div>
      </div>
    `;

    card.querySelector(".btn-ativo-aporte").addEventListener("click", () => abrirModalAporteAtivo(a));
    card.querySelector(".btn-ativo-edit").addEventListener("click", () => abrirModalAtivo(a));
    card.querySelector(".btn-ativo-del").addEventListener("click", () => excluirAtivo(a));
    els.cartAtivosGrid.appendChild(card);
  });
}

function abrirModalAtivo(ativo = null) {
  if (ativo) {
    els.modalAtivoTitle.textContent = `Editar ${ativo.ticker}`;
    els.ativoInputId.value = ativo.id ?? "";
    els.ativoInputCategoria.value = ativo.categoria || "ACOES_BR";
    els.ativoInputTicker.value = ativo.ticker || "";
    els.ativoInputQtd.value = ativo.quantidade ?? "";
    els.ativoInputPm.value = ativo.precoMedio ?? "";
    els.ativoInputTeto.value = ativo.precoTeto ?? "";
  } else {
    els.modalAtivoTitle.textContent = "Novo Ativo";
    els.ativoInputId.value = "";
    els.ativoInputCategoria.value = "ACOES_BR";
    els.ativoInputTicker.value = "";
    els.ativoInputQtd.value = "";
    els.ativoInputPm.value = "";
    els.ativoInputTeto.value = "";
  }
  els.modalAtivo.classList.remove("hidden");
  setTimeout(() => els.ativoInputTicker.focus(), 30);
}

let ativoSelecionadoAporte = null;
function abrirModalAporteAtivo(ativo) {
  ativoSelecionadoAporte = ativo;
  els.modalAporteTitle.textContent = `Novo Aporte — ${ativo.ticker}`;
  els.modalAporteSub.textContent = `Atual: ${ativo.quantidade} un. • Preço Médio: ${formatarMoeda(ativo.precoMedio)}`;
  els.aporteAtivoId.value = ativo.id;
  els.aporteAtivoQtd.value = "";
  els.aporteAtivoPreco.value = ativo.precoAtual ?? ativo.precoMedio ?? "";
  atualizarPreviewNovoPm();
  els.modalAporteAtivo.classList.remove("hidden");
  setTimeout(() => els.aporteAtivoQtd.focus(), 30);
}

function atualizarPreviewNovoPm() {
  if (!ativoSelecionadoAporte) return;
  const qAtual = Number(ativoSelecionadoAporte.quantidade) || 0;
  const pmAtual = Number(ativoSelecionadoAporte.precoMedio) || 0;
  const qNova = Number(els.aporteAtivoQtd.value) || 0;
  const pNovo = Number(els.aporteAtivoPreco.value) || 0;
  if (qNova <= 0) {
    els.aportePmPreview.textContent = "Informe a quantidade comprada para ver o novo preço médio.";
    return;
  }
  const qTotal = qAtual + qNova;
  const novoPm = (qAtual * pmAtual + qNova * pNovo) / qTotal;
  els.aportePmPreview.textContent = `Novo total: ${qTotal} un. • Novo Preço Médio: ${formatarMoeda(novoPm)} (aporte de ${formatarMoeda(qNova * pNovo)})`;
}

els.aporteAtivoQtd.addEventListener("input", atualizarPreviewNovoPm);
els.aporteAtivoPreco.addEventListener("input", atualizarPreviewNovoPm);

els.btnNovoAtivo.addEventListener("click", () => abrirModalAtivo());
els.btnCarteiraCotacoes.addEventListener("click", () => {
  showToast("Atualizando cotações...", "info");
  carregarCarteira(true);
});

document.querySelectorAll(".cart-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.cartFiltro = btn.dataset.cartFilter;
    document.querySelectorAll(".cart-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderCarteira();
  });
});

els.formAtivo.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = els.ativoInputId.value.trim();
  const rawTeto = els.ativoInputTeto.value.trim();
  const ticker = els.ativoInputTicker.value.trim().toUpperCase();
  const payload = {
    categoria: els.ativoInputCategoria.value,
    ticker,
    nome: ticker,
    quantidade: Number(els.ativoInputQtd.value),
    precoMedio: Number(els.ativoInputPm.value),
    precoTeto: rawTeto !== "" ? Number(rawTeto) : null,
    acaoMeta: "VENDER",
  };
  try {
    await apiRequest(id ? `${API_CARTEIRA}/${id}` : API_CARTEIRA, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload),
    });
    showToast(id ? "Ativo atualizado!" : "Ativo adicionado!", "success");
    fecharModais();
    await carregarCarteira(true);
  } catch (err) {
    showToast(`Erro ao salvar ativo (${err.message})`, "error");
  }
});

els.formAporteAtivo.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = els.aporteAtivoId.value;
  const payload = {
    quantidade: Number(els.aporteAtivoQtd.value),
    precoCompra: Number(els.aporteAtivoPreco.value),
  };
  try {
    await apiRequest(`${API_CARTEIRA}/${id}/aporte`, { method: "POST", body: JSON.stringify(payload) });
    showToast("Aporte registrado e preço médio atualizado!", "success");
    fecharModais();
    await carregarCarteira(true);
  } catch (err) {
    showToast(`Erro ao registrar aporte (${err.message})`, "error");
  }
});

async function excluirAtivo(ativo) {
  if (!confirm(`Remover "${ativo.ticker}" da carteira?`)) return;
  try {
    await apiRequest(`${API_CARTEIRA}/${ativo.id}`, { method: "DELETE" });
    showToast(`${ativo.ticker} removido.`, "info");
    await carregarCarteira(false);
  } catch (err) {
    showToast(`Erro ao remover (${err.message})`, "error");
  }
}

// ================= FINANÇAS (/api/financas) + PARCELAS + DONUT =================
function formatarDataBr(isoDate) {
  if (!isoDate) return "—";
  const partes = String(isoDate).split("-");
  if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
  return String(isoDate);
}

async function carregarFinancas() {
  const cached = lerCache("financas");
  if (Array.isArray(cached) && state.financas.length === 0) {
    state.financas = cached;
    renderFinancas();
  }
  try {
    const dados = await apiRequest(API_FINANCAS);
    state.financas = Array.isArray(dados) ? dados : [];
    salvarCache("financas", state.financas);
    els.statusFinancas.textContent = `Conectado (${state.financas.length})`;
    els.statusFinancas.className = "financas-status ok";
  } catch (err) {
    if (!cached) state.financas = [];
    els.statusFinancas.textContent = `Erro (${err.message})`;
    els.statusFinancas.className = "financas-status error";
  }
  renderFinancas();
  atualizarResumoDashboard();
}

function renderFinancas() {
  const entradas = state.financas.filter((f) => String(f.tipo).toUpperCase() === "ENTRADA");
  const saidas = state.financas.filter((f) => String(f.tipo).toUpperCase() === "SAIDA");

  const totalEntradas = entradas.reduce((acc, f) => acc + (Number(f.valor) || 0), 0);
  const totalSaidas = saidas.reduce((acc, f) => acc + (Number(f.valor) || 0), 0);
  const saldo = totalEntradas - totalSaidas;

  els.finSaldo.textContent = formatarMoeda(saldo);
  els.finSaldo.className = `kpi-value mono ${saldo >= 0 ? "positive" : "negative"}`;
  els.finSaldoSub.textContent = saldo >= 0 ? "Saldo positivo" : "Gastos acima dos ganhos";
  els.finEntradas.textContent = formatarMoeda(totalEntradas);
  els.finEntradasSub.textContent = `${entradas.length} entrada(s)`;
  els.finSaidas.textContent = formatarMoeda(totalSaidas);
  els.finSaidasSub.textContent = `${saidas.length} saída(s)`;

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

  const termo = state.activeNav === "financas" ? state.busca.trim().toLowerCase() : "";
  const filtrados = state.financas
    .filter((f) => {
      if (state.finFiltroTipo === "PARCELADO") {
        if (!f.parcelasTotal || f.parcelasTotal <= 1) return false;
      } else if (state.finFiltroTipo !== "todos" && String(f.tipo).toUpperCase() !== state.finFiltroTipo) {
        return false;
      }
      if (state.finFiltroCategoria !== "todas" && f.categoria !== state.finFiltroCategoria) return false;
      if (!termo) return true;
      return (
        String(f.descricao ?? "").toLowerCase().includes(termo) ||
        String(f.categoria ?? "").toLowerCase().includes(termo)
      );
    })
    .sort((a, b) => String(b.data ?? "").localeCompare(String(a.data ?? "")));

  els.finLista.innerHTML = "";
  els.finEmptyState.classList.toggle("hidden", filtrados.length > 0);

  filtrados.forEach((item) => {
    const isEntrada = String(item.tipo).toUpperCase() === "ENTRADA";
    const isParcelado = item.parcelasTotal && item.parcelasTotal > 1;
    const row = document.createElement("div");
    row.className = "fin-row";
    row.innerHTML = `
      <div class="fin-dir-icon ${isEntrada ? "entrada" : "saida"}">${isEntrada ? "↑" : "↓"}</div>
      <div class="fin-row-info">
        <span class="fin-row-desc">${escapeHtml(item.descricao)}</span>
        <div class="fin-row-meta">
          <span class="fin-cat-chip">${escapeHtml(item.categoria || "Sem categoria")}</span>
          ${isParcelado ? `<span class="parcela-chip mono">${item.parcelaAtual || 1}/${item.parcelasTotal}x</span>` : ""}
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

  // Gráfico Donut + Barras por categoria
  const grupo = state.financas.filter((f) => String(f.tipo).toUpperCase() === state.finCatMode);
  const totalGrupo = grupo.reduce((acc, f) => acc + (Number(f.valor) || 0), 0);
  const mapa = new Map();
  grupo.forEach((f) => {
    const cat = f.categoria || "Outros";
    mapa.set(cat, (mapa.get(cat) || 0) + (Number(f.valor) || 0));
  });

  const ordenado = [...mapa.entries()].sort((a, b) => b[1] - a[1]);
  const donutSegs = ordenado.map(([, val], idx) => ({
    value: val,
    color: DONUT_PALETTE[idx % DONUT_PALETTE.length],
  }));
  renderSvgDonut(
    els.finDonutChart,
    donutSegs,
    state.finCatMode === "SAIDA" ? "Total Gastos" : "Total Ganhos",
    formatarMoeda(totalGrupo)
  );

  els.finCategoriasResumo.innerHTML = "";
  if (ordenado.length === 0) {
    els.finCategoriasResumo.innerHTML = `<div class="cat-empty">Nenhum registro de ${state.finCatMode === "SAIDA" ? "gastos" : "ganhos"} ainda.</div>`;
  } else {
    ordenado.forEach(([cat, val], idx) => {
      const pct = totalGrupo > 0 ? (val / totalGrupo) * 100 : 0;
      const cor = DONUT_PALETTE[idx % DONUT_PALETTE.length];
      const el = document.createElement("div");
      el.className = "cat-bar-item";
      el.innerHTML = `
        <div class="cat-bar-head">
          <span class="alocacao-dot-name"><span class="alocacao-dot" style="background:${cor}"></span>${escapeHtml(cat)}</span>
          <span class="cat-bar-val mono">${formatarMoeda(val)} (${pct.toFixed(0)}%)</span>
        </div>
        <div class="cat-bar-track">
          <div class="cat-bar-fill" style="width:${pct.toFixed(1)}%;background:${cor};"></div>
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
  els.finInputParcelas.value = "1";
  els.finParcelasGroup.classList.remove("hidden");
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
  els.finParcelasGroup.classList.add("hidden");
  setTipoModalFinanca(String(item.tipo || "ENTRADA").toUpperCase());
  els.modalFinanca.classList.remove("hidden");
  setTimeout(() => els.finInputDescricao.focus(), 30);
}

async function salvarFinanca(payload, id) {
  const isEdit = Boolean(id);
  try {
    await apiRequest(isEdit ? `${API_FINANCAS}/${id}` : API_FINANCAS, {
      method: isEdit ? "PUT" : "POST",
      body: JSON.stringify(payload),
    });
    const parcelas = payload.parcelasTotal > 1 && !isEdit ? ` (${payload.parcelasTotal} parcelas geradas!)` : "";
    showToast((isEdit ? "Lançamento atualizado!" : "Lançamento salvo!") + parcelas, "success");
    fecharModais();
    await carregarFinancas();
  } catch (err) {
    showToast(`Erro ao salvar (${err.message})`, "error");
  }
}

async function excluirFinanca(item) {
  if (!confirm(`Deseja excluir "${item.descricao}"?`)) return;
  try {
    await apiRequest(`${API_FINANCAS}/${item.id}`, { method: "DELETE" });
    showToast("Lançamento removido.", "info");
    await carregarFinancas();
  } catch (err) {
    showToast(`Erro ao excluir (${err.message})`, "error");
  }
}

els.btnNovaFinanca.addEventListener("click", abrirCriacaoFinanca);
els.btnTipoEntrada.addEventListener("click", () => setTipoModalFinanca("ENTRADA"));
els.btnTipoSaida.addEventListener("click", () => {
  setTipoModalFinanca("SAIDA");
  if (["Salário", "Renda Extra"].includes(els.finInputCategoria.value)) {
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
    parcelasTotal: id ? 1 : Math.max(1, Number(els.finInputParcelas.value) || 1),
  };
  await salvarFinanca(payload, id);
});

// ================= MERCADO & GRÁFICOS LIMPOS (TradingView) =================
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

function mountCleanOverviewChart(container, symbol, label) {
  mountTradingViewWidget(
    container,
    "https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js",
    {
      symbols: [[label || symbol, `${symbol}|1M`]],
      chartOnly: false,
      width: "100%",
      height: "100%",
      locale: "br",
      colorTheme: "dark",
      autosize: true,
      showVolume: false,
      showMA: false,
      hideDateRanges: false,
      hideMarketStatus: false,
      hideSymbolLogo: false,
      scalePosition: "right",
      scaleMode: "Normal",
      fontFamily: "Inter, sans-serif",
      fontSize: "11",
      noTimeScale: false,
      valuesTracking: "1",
      changeMode: "price-and-percent",
      chartType: "area",
      lineWidth: 2,
      lineType: 0,
      backgroundColor: "rgba(18, 19, 22, 1)",
      widgetFontColor: "rgba(228, 228, 231, 1)",
      upColor: "#34d399",
      downColor: "#f87171",
      lineColor: "#9ca3af",
      topColor: "rgba(156, 163, 175, 0.22)",
      bottomColor: "rgba(156, 163, 175, 0.01)",
      dateRanges: ["1d|15", "1m|60", "3m|1D", "12m|1D", "all|1W"],
    }
  );
}

function initMercadoWidgets() {
  if (state.mercadoInicializado) return;
  state.mercadoInicializado = true;

  // Ticker Tape ao vivo no topo do Dashboard
  if (els.tvTickerTape) {
    mountTradingViewWidget(
      els.tvTickerTape,
      "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js",
      {
        symbols: [
          { proName: "FX_IDC:USDBRL", title: "Dólar" },
          { proName: "FX_IDC:EURBRL", title: "Euro" },
          { proName: "BMFBOVESPA:IBOV", title: "Ibovespa" },
          { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
          { proName: "FOREXCOM:NSXUSD", title: "Nasdaq 100" },
          { proName: "TVC:GOLD", title: "Ouro" },
          { proName: "BINANCE:BTCUSDT", title: "Bitcoin" },
          { proName: "BINANCE:ETHUSDT", title: "Ethereum" },
          { proName: "BINANCE:SOLUSDT", title: "Solana" },
          { proName: "BMFBOVESPA:PETR4", title: "PETR4" },
          { proName: "BMFBOVESPA:VALE3", title: "VALE3" },
          { proName: "NASDAQ:NVDA", title: "NVDA" },
        ],
        showSymbolLogo: true,
        isTransparent: true,
        displayMode: "adaptive",
        colorTheme: "dark",
        locale: "br",
      }
    );
  }

  const miniScript = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
  const baseMini = { width: "100%", height: "100%", locale: "br", dateRange: "1M", colorTheme: "dark", isTransparent: true, autosize: true, largeChartUrl: "" };

  mountTradingViewWidget(els.tvMiniDolar, miniScript, { ...baseMini, symbol: "FX_IDC:USDBRL", trendLineColor: "rgba(52, 211, 153, 1)", underLineColor: "rgba(52, 211, 153, 0.14)" });
  mountTradingViewWidget(els.tvMiniIbov, miniScript, { ...baseMini, symbol: "BMFBOVESPA:IBOV", trendLineColor: "rgba(156, 163, 175, 1)", underLineColor: "rgba(156, 163, 175, 0.14)" });
  mountTradingViewWidget(els.tvMiniBtc, miniScript, { ...baseMini, symbol: "BINANCE:BTCUSDT", trendLineColor: "rgba(245, 185, 66, 1)", underLineColor: "rgba(245, 185, 66, 0.14)" });

  renderMainChart(state.chartSymbol);

  // Mercados Globais & Commodities
  if (els.tvMarketOverview) {
    mountTradingViewWidget(
      els.tvMarketOverview,
      "https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js",
      {
        colorTheme: "dark",
        dateRange: "1M",
        showChart: true,
        locale: "br",
        width: "100%",
        height: "100%",
        isTransparent: true,
        showSymbolLogo: true,
        showFloatingTooltip: true,
        plotLineColorGrowing: "rgba(52, 211, 153, 1)",
        plotLineColorFalling: "rgba(248, 113, 113, 1)",
        belowLineFillColorGrowing: "rgba(52, 211, 153, 0.12)",
        belowLineFillColorFalling: "rgba(248, 113, 113, 0.12)",
        tabs: [
          {
            title: "Índices",
            symbols: [
              { s: "BMFBOVESPA:IBOV", d: "Ibovespa" },
              { s: "FOREXCOM:SPXUSD", d: "S&P 500" },
              { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" },
              { s: "FOREXCOM:DJI", d: "Dow Jones" },
              { s: "INDEX:NKY", d: "Nikkei 225" },
            ],
          },
          {
            title: "Moedas & Ouro",
            symbols: [
              { s: "FX_IDC:USDBRL", d: "Dólar / Real" },
              { s: "FX_IDC:EURBRL", d: "Euro / Real" },
              { s: "TVC:GOLD", d: "Ouro" },
              { s: "TVC:UKOIL", d: "Petróleo Brent" },
              { s: "TVC:DXY", d: "Índice Dólar (DXY)" },
            ],
          },
          {
            title: "Cripto",
            symbols: [
              { s: "BINANCE:BTCUSDT", d: "Bitcoin" },
              { s: "BINANCE:ETHUSDT", d: "Ethereum" },
              { s: "BINANCE:SOLUSDT", d: "Solana" },
              { s: "BINANCE:BNBUSDT", d: "BNB" },
              { s: "BINANCE:XRPUSDT", d: "XRP" },
            ],
          },
        ],
      }
    );
  }

  // Mapa de Calor do Mercado (S&P 500)
  if (els.tvEconomicCalendar) {
    mountTradingViewWidget(
      els.tvEconomicCalendar,
      "https://s3.tradingview.com/external-embedding/embed-widget-stock-heatmap.js",
      {
        exchanges: [],
        dataSource: "SPX500",
        grouping: "sector",
        blockSize: "market_cap_basic",
        blockColor: "change",
        locale: "br",
        symbolUrl: "",
        colorTheme: "dark",
        hasTopBar: false,
        isDataSetEnabled: false,
        isZoomEnabled: true,
        hasSymbolTooltip: true,
        isMonoSize: false,
        width: "100%",
        height: "100%",
      }
    );
  }
}

function renderMainChart(symbol) {
  state.chartSymbol = symbol;
  let label = symbol;
  document.querySelectorAll("#dashboard-market-view .asset-tab").forEach((b) => {
    const active = b.dataset.symbol === symbol;
    b.classList.toggle("active", active);
    if (active) label = b.textContent;
  });
  mountCleanOverviewChart(els.tvMainChart, symbol, label);
}

function formatarDataNoticia(pubDate) {
  if (!pubDate) return "";
  const d = new Date(pubDate);
  if (Number.isNaN(d.getTime())) return pubDate;
  return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function renderNoticiasMercadoList(noticias) {
  if (!Array.isArray(noticias) || noticias.length === 0) {
    els.marketNewsList.innerHTML = `<div class="cat-empty">Nenhuma notícia das últimas 24h encontrada.</div>`;
    return;
  }
  els.marketNewsList.innerHTML = "";
  noticias.slice(0, 6).forEach((n) => {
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
  const cached = lerCache("noticias_24h");
  if (Array.isArray(cached) && cached.length > 0) renderNoticiasMercadoList(cached);
  try {
    const noticias = await apiRequest(API_MERCADO_NOTICIAS);
    if (Array.isArray(noticias)) {
      salvarCache("noticias_24h", noticias.slice(0, 6));
      renderNoticiasMercadoList(noticias.slice(0, 6));
    }
  } catch {
    if (!cached) els.marketNewsList.innerHTML = `<div class="cat-empty">Não foi possível carregar as notícias agora.</div>`;
  }
}

document.querySelectorAll("#dashboard-market-view .asset-tab").forEach((btn) => {
  btn.addEventListener("click", () => renderMainChart(btn.dataset.symbol));
});
els.btnReloadNews.addEventListener("click", carregarNoticiasMercado);

// ================= MINHAS AÇÕES =================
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
  { symbol: "BMFBOVESPA:PRIO3", ticker: "PRIO3", nome: "PRIO ON", categoria: "B3" },
  { symbol: "BMFBOVESPA:EMBR3", ticker: "EMBR3", nome: "Embraer ON", categoria: "B3" },
  { symbol: "NASDAQ:AAPL", ticker: "AAPL", nome: "Apple Inc.", categoria: "EUA" },
  { symbol: "NASDAQ:MSFT", ticker: "MSFT", nome: "Microsoft Corp.", categoria: "EUA" },
  { symbol: "NASDAQ:NVDA", ticker: "NVDA", nome: "NVIDIA Corp.", categoria: "EUA" },
  { symbol: "NASDAQ:GOOGL", ticker: "GOOGL", nome: "Alphabet (Google)", categoria: "EUA" },
  { symbol: "NASDAQ:AMZN", ticker: "AMZN", nome: "Amazon.com Inc.", categoria: "EUA" },
  { symbol: "NASDAQ:TSLA", ticker: "TSLA", nome: "Tesla Inc.", categoria: "EUA" },
  { symbol: "NASDAQ:META", ticker: "META", nome: "Meta Platforms", categoria: "EUA" },
  { symbol: "BMFBOVESPA:BOVA11", ticker: "BOVA11", nome: "ETF Ibovespa", categoria: "ETF" },
  { symbol: "BMFBOVESPA:IVVB11", ticker: "IVVB11", nome: "ETF S&P 500", categoria: "ETF" },
  { symbol: "BMFBOVESPA:MXRF11", ticker: "MXRF11", nome: "Maxi Renda FII", categoria: "ETF" },
];

const DEFAULT_ACOES = [CATALOGO_ACOES[0], CATALOGO_ACOES[1], CATALOGO_ACOES[14]];
const ACOES_CHART_COLORS = [
  { line: "rgba(52, 211, 153, 1)", fill: "rgba(52, 211, 153, 0.14)" },
  { line: "rgba(156, 163, 175, 1)", fill: "rgba(156, 163, 175, 0.14)" },
  { line: "rgba(56, 189, 248, 1)", fill: "rgba(56, 189, 248, 0.14)" },
  { line: "rgba(245, 185, 66, 1)", fill: "rgba(245, 185, 66, 0.14)" },
];

function getAcoesStorageKey() {
  const email = state.usuario && state.usuario.email ? state.usuario.email.toLowerCase() : "default";
  return `nexus_k_acoes_${email}`;
}

function carregarAcoesSalvas() {
  try {
    const raw = localStorage.getItem(getAcoesStorageKey());
    state.acoes = raw ? JSON.parse(raw) : [...DEFAULT_ACOES];
    if (!Array.isArray(state.acoes)) state.acoes = [...DEFAULT_ACOES];
  } catch {
    state.acoes = [...DEFAULT_ACOES];
  }
  state.acaoAtivaSymbol = state.acoes.length > 0 ? state.acoes[0].symbol : null;
}

function salvarAcoesStorage() {
  try { localStorage.setItem(getAcoesStorageKey(), JSON.stringify(state.acoes)); } catch {}
}

function adicionarAcao(stock) {
  if (!stock || !stock.symbol) return;
  if (state.acoes.some((a) => a.symbol.toUpperCase() === stock.symbol.toUpperCase())) return;
  state.acoes.push({
    symbol: stock.symbol.toUpperCase(),
    ticker: stock.ticker.toUpperCase(),
    nome: stock.nome || stock.ticker.toUpperCase(),
    categoria: stock.categoria || "Personalizada",
  });
  if (!state.acaoAtivaSymbol) state.acaoAtivaSymbol = stock.symbol.toUpperCase();
  salvarAcoesStorage();
  showToast(`${stock.ticker.toUpperCase()} adicionada!`, "success");
  if (state.activeNav === "acoes") renderAcoesView();
  renderStockPicker();
}

function removerAcao(symbol) {
  state.acoes = state.acoes.filter((a) => a.symbol !== symbol);
  if (state.acaoAtivaSymbol === symbol) state.acaoAtivaSymbol = state.acoes.length > 0 ? state.acoes[0].symbol : null;
  salvarAcoesStorage();
  if (state.activeNav === "acoes") renderAcoesView();
  renderStockPicker();
}

function renderAcoesView() {
  const tem = state.acoes.length > 0;
  els.acoesEmptyState.classList.toggle("hidden", tem);
  els.acoesMiniGrid.classList.toggle("hidden", !tem);
  els.acoesMainPanel.classList.toggle("hidden", !tem);

  if (!tem) {
    els.acoesEmptySuggestions.innerHTML = "";
    CATALOGO_ACOES.slice(0, 6).forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stock-chip-btn";
      btn.textContent = `+ ${s.ticker}`;
      btn.addEventListener("click", () => adicionarAcao(s));
      els.acoesEmptySuggestions.appendChild(btn);
    });
    return;
  }
  if (!state.acaoAtivaSymbol) state.acaoAtivaSymbol = state.acoes[0].symbol;
  renderAcoesMiniGrid();
  renderAcoesTabs();
  renderAcoesMainChart(state.acaoAtivaSymbol);
}

function renderAcoesMiniGrid() {
  const termo = state.activeNav === "acoes" ? state.busca.trim().toLowerCase() : "";
  const lista = state.acoes.filter((a) => !termo || a.ticker.toLowerCase().includes(termo) || a.nome.toLowerCase().includes(termo));
  els.acoesMiniGrid.innerHTML = "";
  const singleQuoteScript = "https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js";

  lista.forEach((acao) => {
    const card = document.createElement("div");
    card.className = `acoes-quote-card${acao.symbol === state.acaoAtivaSymbol ? " selected" : ""}`;
    card.dataset.symbol = acao.symbol;
    card.innerHTML = `
      <button class="acoes-quote-remove" type="button" title="Remover ação">✕</button>
      <div class="acoes-quote-slot"></div>
    `;
    card.addEventListener("click", (e) => {
      if (e.target.closest(".acoes-quote-remove")) return;
      renderAcoesMainChart(acao.symbol);
    });
    card.querySelector(".acoes-quote-remove").addEventListener("click", (e) => {
      e.stopPropagation();
      removerAcao(acao.symbol);
    });
    els.acoesMiniGrid.appendChild(card);

    mountTradingViewWidget(card.querySelector(".acoes-quote-slot"), singleQuoteScript, {
      symbol: acao.symbol,
      width: "100%",
      isTransparent: true,
      colorTheme: "dark",
      locale: "br",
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
  const acao = state.acoes.find((a) => a.symbol === symbol);
  els.acoesAssetTabs.querySelectorAll(".asset-tab").forEach((b) => b.classList.toggle("active", b.dataset.symbol === symbol));
  els.acoesMiniGrid.querySelectorAll(".acoes-quote-card").forEach((c) => c.classList.toggle("selected", c.dataset.symbol === symbol));
  mountCleanOverviewChart(els.tvAcoesMainChart, symbol, acao ? `${acao.ticker} — ${acao.nome}` : symbol);
}

function renderStockPicker() {
  const termo = state.stockPickerBusca.trim().toLowerCase();
  const filtradas = CATALOGO_ACOES.filter((s) => {
    if (state.stockPickerCat !== "todas" && s.categoria !== state.stockPickerCat) return false;
    return !termo || s.ticker.toLowerCase().includes(termo) || s.nome.toLowerCase().includes(termo);
  });
  els.stockPickerList.innerHTML = "";
  filtradas.forEach((stock) => {
    const ja = state.acoes.some((a) => a.symbol === stock.symbol);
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
      <button type="button" class="btn-stock-toggle${ja ? " added" : ""}">${ja ? "✓ Adicionada" : "+ Adicionar"}</button>
    `;
    row.querySelector(".btn-stock-toggle").addEventListener("click", () => (ja ? removerAcao(stock.symbol) : adicionarAcao(stock)));
    els.stockPickerList.appendChild(row);
  });
}

els.btnAdicionarAcao.addEventListener("click", () => {
  state.stockPickerBusca = "";
  els.acaoBusca.value = "";
  renderStockPicker();
  els.modalAcao.classList.remove("hidden");
});
els.acaoBusca.addEventListener("input", (e) => { state.stockPickerBusca = e.target.value; renderStockPicker(); });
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
  const ex = els.acaoCustomExchange.value;
  let symbol = raw;
  let ticker = raw;
  if (raw.includes(":")) { ticker = raw.split(":")[1] || raw; }
  else if (ex === "AUTO") { symbol = /^[A-Z]{4}\d{1,2}[A-Z]?$/.test(raw) ? `BMFBOVESPA:${raw}` : `NASDAQ:${raw}`; }
  else { symbol = `${ex}:${raw}`; }
  adicionarAcao({ symbol, ticker, nome: symbol.split(":")[0], categoria: "Personalizada" });
  els.acaoCustomTicker.value = "";
});

// ================= ROTINAS COMPLETAS (/api/rotinas) =================
const ROTINA_TIPO_LABELS = {
  CRIPTO: "Mundo Cripto",
  POLITICA_BR: "Política do Brasil",
  INVESTIMENTOS_BR: "Investimentos no Brasil",
  EMPRESAS_IBOV: "Empresas vs Ibovespa",
  DIVIDENDOS_FIIS: "Dividendos & FIIs",
  BIG_TECHS: "Big Techs EUA",
};

function renderChartComparacaoIbov(container, symbol) {
  if (!container || !symbol) return;
  mountTradingViewWidget(
    container,
    "https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js",
    {
      symbols: [
        [symbol.replace("BMFBOVESPA:", ""), `${symbol}|3M`],
        ["Ibovespa", "BMFBOVESPA:IBOV|3M"],
      ],
      chartOnly: false,
      width: "100%",
      height: "100%",
      locale: "br",
      colorTheme: "dark",
      autosize: true,
      chartType: "line",
      lineWidth: 2,
      backgroundColor: "rgba(18, 19, 22, 1)",
      widgetFontColor: "rgba(228, 228, 231, 1)",
      dateRanges: ["1m|60", "3m|1D", "12m|1D", "all|1W"],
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
  renderRotinas();
}

async function alternarCampoRotina(rotina, campo) {
  const payload = { ...rotina, [campo]: !rotina[campo] };
  rotina[campo] = !rotina[campo];
  renderRotinas();
  try {
    await apiRequest(`${API_ROTINAS}/${rotina.id}`, { method: "PUT", body: JSON.stringify(payload) });
    if (campo === "mostrarNaHome" || campo === "ativa") carregarBriefingsHome();
  } catch {
    rotina[campo] = !rotina[campo];
    renderRotinas();
  }
}

function renderRotinas() {
  const termo = state.activeNav === "rotinas" ? state.busca.trim().toLowerCase() : "";
  const filtradas = state.rotinas.filter((r) => !termo || String(r.titulo || "").toLowerCase().includes(termo));
  els.rotinasEmptyState.classList.toggle("hidden", filtradas.length > 0);
  els.rotinasList.innerHTML = "";

  filtradas.forEach((r) => {
    const card = document.createElement("article");
    card.className = `rotina-card${r.ativa ? "" : " inativa"}`;
    const tipoLabel = ROTINA_TIPO_LABELS[r.tipo] || r.tipo;
    const empresaInfo = r.tipo === "EMPRESAS_IBOV" && r.empresaTicker ? ` • ${r.empresaTicker} vs IBOV` : "";
    const kwInfo = r.palavrasChave ? ` • Filtro: ${r.palavrasChave}` : "";

    card.innerHTML = `
      <div class="rotina-card-head">
        <div>
          <h4 class="rotina-card-title">${escapeHtml(r.titulo)}</h4>
          <p class="rotina-card-sub">${escapeHtml(tipoLabel)}${escapeHtml(empresaInfo)} • ${escapeHtml(r.frequencia || "DIARIA")} às ${escapeHtml(r.horario || "08:00")}${escapeHtml(kwInfo)}</p>
        </div>
        <button class="rotina-chip ${r.ativa ? "on" : ""} btn-toggle-ativa" type="button" style="cursor:pointer;">${r.ativa ? "Ativa" : "Pausada"}</button>
      </div>
      <div class="rotina-chips">
        <button class="rotina-chip ${r.mostrarNaHome ? "on" : ""} btn-toggle-home" type="button" style="cursor:pointer;">${r.mostrarNaHome ? "✓ Na Home" : "+ Mostrar na Home"}</button>
        <button class="rotina-chip ${r.enviarEmail ? "on" : ""} btn-toggle-email" type="button" style="cursor:pointer;">${r.enviarEmail ? "✓ E-mail automático" : "+ Enviar por E-mail"}</button>
      </div>
      <div class="rotina-card-actions">
        <div class="card-actions">
          <button class="btn-mini btn-run-rotina" type="button">▶ Executar</button>
          <button class="btn-mini btn-mail-rotina" type="button">✉ Enviar agora</button>
        </div>
        <div class="card-actions">
          <button class="btn-mini btn-edit-rotina" type="button">Editar</button>
          <button class="btn-mini danger btn-del-rotina" type="button">✕</button>
        </div>
      </div>
    `;

    card.querySelector(".btn-toggle-ativa").addEventListener("click", () => alternarCampoRotina(r, "ativa"));
    card.querySelector(".btn-toggle-home").addEventListener("click", () => alternarCampoRotina(r, "mostrarNaHome"));
    card.querySelector(".btn-toggle-email").addEventListener("click", () => alternarCampoRotina(r, "enviarEmail"));
    card.querySelector(".btn-run-rotina").addEventListener("click", () => executarRotina(r, false));
    card.querySelector(".btn-mail-rotina").addEventListener("click", () => executarRotina(r, true));
    card.querySelector(".btn-edit-rotina").addEventListener("click", () => abrirModalRotina(null, r));
    card.querySelector(".btn-del-rotina").addEventListener("click", () => excluirRotina(r));
    els.rotinasList.appendChild(card);
  });
}

function atualizarCamposEmpresaRotina() {
  els.rotinaEmpresaGroup.classList.toggle("hidden", els.rotinaInputTipo.value !== "EMPRESAS_IBOV");
}

function abrirModalRotina(templateTipo = null, rotina = null) {
  if (rotina) {
    els.modalRotinaTitle.textContent = "Editar Rotina";
    els.rotinaInputId.value = rotina.id ?? "";
    els.rotinaInputTipo.value = rotina.tipo || "CRIPTO";
    els.rotinaInputTitulo.value = rotina.titulo || "";
    els.rotinaInputEmpresaTicker.value = (rotina.empresaTicker || "").replace("BMFBOVESPA:", "");
    els.rotinaInputEmpresaNome.value = rotina.empresaNome || "";
    els.rotinaInputKeywords.value = rotina.palavrasChave || "";
    els.rotinaInputPeriodo.value = String(rotina.periodoDias || 1);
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
    const titulos = {
      CRIPTO: "Como está o Mundo Cripto",
      POLITICA_BR: "Como está a Política do Brasil",
      INVESTIMENTOS_BR: "Como estão os Investimentos no Brasil",
      EMPRESAS_IBOV: "Petrobras (PETR4) vs Ibovespa",
      DIVIDENDOS_FIIS: "Dividendos & Fundos Imobiliários",
      BIG_TECHS: "Big Techs & Stocks EUA",
    };
    els.rotinaInputTitulo.value = titulos[tipo] || "";
    els.rotinaInputEmpresaTicker.value = tipo === "EMPRESAS_IBOV" ? "PETR4" : "";
    els.rotinaInputEmpresaNome.value = tipo === "EMPRESAS_IBOV" ? "Petrobras" : "";
    els.rotinaInputKeywords.value = "";
    els.rotinaInputPeriodo.value = "1";
    els.rotinaInputFrequencia.value = "DIARIA";
    els.rotinaInputHorario.value = "08:00";
    els.rotinaInputHome.checked = true;
    els.rotinaInputEmail.checked = false;
    els.rotinaInputAtiva.checked = true;
  }
  atualizarCamposEmpresaRotina();
  els.modalRotina.classList.remove("hidden");
}

async function salvarRotina(payload, id) {
  try {
    await apiRequest(id ? `${API_ROTINAS}/${id}` : API_ROTINAS, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload),
    });
    showToast(id ? "Rotina atualizada!" : "Rotina criada!", "success");
    fecharModais();
    await carregarRotinas();
    carregarBriefingsHome();
  } catch (err) {
    showToast(`Erro ao salvar rotina (${err.message})`, "error");
  }
}

async function excluirRotina(r) {
  if (!confirm(`Excluir a rotina "${r.titulo}"?`)) return;
  try {
    await apiRequest(`${API_ROTINAS}/${r.id}`, { method: "DELETE" });
    showToast("Rotina removida.", "info");
    await carregarRotinas();
    carregarBriefingsHome();
  } catch (err) {
    showToast(`Erro ao excluir (${err.message})`, "error");
  }
}

async function executarRotina(rotina, forcarEmail = false) {
  try {
    const res = await apiRequest(`${API_ROTINAS}/${rotina.id}/executar?forcarEmail=${forcarEmail}`, { method: "POST" });
    els.rotinaResultadoPanel.classList.remove("hidden");
    els.rotinaResultadoTitulo.textContent = res.rotina.titulo;
    els.rotinaResultadoMeta.textContent = `Atualizado em ${res.geradoEm} • ${res.destinatarioEmail}`;
    els.btnRotinaMailto.href = `mailto:${encodeURIComponent(res.destinatarioEmail)}?subject=${encodeURIComponent(`[Nexus K] ${res.rotina.titulo}`)}&body=${encodeURIComponent(res.textoResumo || "")}`;
    els.btnRotinaMailto.classList.remove("hidden");

    if (res.emailStatus === "ENVIADO") {
      els.rotinaResultadoEmailStatus.className = "rotina-email-banner ok";
      els.rotinaResultadoEmailStatus.textContent = `✓ Briefing enviado para ${res.destinatarioEmail}!`;
      els.rotinaResultadoEmailStatus.classList.remove("hidden");
      showToast("E-mail enviado!", "success");
    } else if (res.emailStatus === "SMTP_NAO_CONFIGURADO") {
      els.rotinaResultadoEmailStatus.className = "rotina-email-banner";
      els.rotinaResultadoEmailStatus.textContent = `SMTP não configurado neste servidor. Use "✉ Abrir no E-mail" se quiser encaminhar manualmente.`;
      els.rotinaResultadoEmailStatus.classList.remove("hidden");
    } else {
      els.rotinaResultadoEmailStatus.classList.add("hidden");
    }

    if (res.rotina.tipo === "EMPRESAS_IBOV" && res.rotina.empresaTicker) {
      els.rotinaResultadoChartWrap.classList.remove("hidden");
      renderChartComparacaoIbov(els.rotinaResultadoChart, res.rotina.empresaTicker);
    } else {
      els.rotinaResultadoChartWrap.classList.add("hidden");
      els.rotinaResultadoChart.innerHTML = "";
    }

    const noticias = Array.isArray(res.noticias) ? res.noticias : [];
    els.rotinaResultadoNoticias.innerHTML = "";
    if (noticias.length === 0) {
      els.rotinaResultadoNoticias.innerHTML = `<div class="cat-empty">Nenhuma notícia encontrada neste período.</div>`;
    } else {
      noticias.forEach((n) => {
        const a = document.createElement("a");
        a.className = "news-card";
        a.href = n.link || "#";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.innerHTML = `<span class="news-title">${escapeHtml(n.titulo)}</span><div class="news-meta"><span class="news-source">${escapeHtml(n.fonte)}</span><span>${formatarDataNoticia(n.data)}</span></div>`;
        els.rotinaResultadoNoticias.appendChild(a);
      });
    }
    els.rotinaResultadoPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (err) {
    showToast(`Erro ao executar rotina (${err.message})`, "error");
  }
}

async function carregarBriefingsHome() {
  try {
    const briefings = await apiRequest(`${API_ROTINAS}/briefings-home`);
    if (!Array.isArray(briefings) || briefings.length === 0) {
      els.homeRotinasSection.classList.add("hidden");
      return;
    }
    els.homeRotinasSection.classList.remove("hidden");
    els.homeRotinasGrid.innerHTML = "";
    briefings.forEach((b) => {
      const r = b.rotina;
      const noticias = Array.isArray(b.noticias) ? b.noticias : [];
      const card = document.createElement("article");
      card.className = "home-rotina-card";
      card.innerHTML = `
        <div class="home-rotina-head">
          <div>
            <h4 class="rotina-card-title">${escapeHtml(r.titulo)}</h4>
            <span class="rotina-card-sub">${escapeHtml(ROTINA_TIPO_LABELS[r.tipo] || r.tipo)}</span>
          </div>
          <span class="rotina-template-badge">${escapeHtml(r.horario || "08:00")}</span>
        </div>
        ${r.tipo === "EMPRESAS_IBOV" && r.empresaTicker ? `<div class="home-rotina-chart"></div>` : ""}
        <div class="news-list" style="max-height:210px;"></div>
      `;
      const newsEl = card.querySelector(".news-list");
      noticias.forEach((n) => {
        const a = document.createElement("a");
        a.className = "news-card";
        a.href = n.link || "#";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.innerHTML = `<span class="news-title">${escapeHtml(n.titulo)}</span><div class="news-meta"><span class="news-source">${escapeHtml(n.fonte)}</span><span>${formatarDataNoticia(n.data)}</span></div>`;
        newsEl.appendChild(a);
      });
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
  await salvarRotina(
    {
      tipo: els.rotinaInputTipo.value,
      titulo: els.rotinaInputTitulo.value.trim(),
      empresaTicker: els.rotinaInputEmpresaTicker.value.trim(),
      empresaNome: els.rotinaInputEmpresaNome.value.trim(),
      palavrasChave: els.rotinaInputKeywords.value.trim(),
      periodoDias: Number(els.rotinaInputPeriodo.value) || 1,
      frequencia: els.rotinaInputFrequencia.value,
      horario: els.rotinaInputHorario.value,
      mostrarNaHome: els.rotinaInputHome.checked,
      enviarEmail: els.rotinaInputEmail.checked,
      ativa: els.rotinaInputAtiva.checked,
    },
    els.rotinaInputId.value.trim()
  );
});

// ================= COMPRAS & VENDAS PESSOAIS (/api/comparador) =================
async function carregarComparador() {
  try {
    const dados = await apiRequest(API_COMPARADOR);
    state.comparador = Array.isArray(dados) ? dados : [];
  } catch {
    state.comparador = [];
  }
  renderComparador();
}

function renderComparador() {
  const todos = state.comparador;
  const queroComprar = todos.filter((i) => i.status === "QUERO_COMPRAR" || i.status === "PESQUISANDO");
  const pretendoVender = todos.filter((i) => i.status === "PRETENDO_VENDER");
  const concluidos = todos.filter((i) => i.status === "COMPRADO" || i.status === "VENDIDO");

  els.compStatTotal.textContent = String(queroComprar.length);
  els.compStatEconomia.textContent = `Total planejado: ${formatarMoeda(queroComprar.reduce((a, i) => a + (Number(i.precoEncontrado) || 0), 0))}`;
  els.compStatComprados.textContent = String(pretendoVender.length);
  els.compStatCompradosSub.textContent = `Potencial de venda: ${formatarMoeda(pretendoVender.reduce((a, i) => a + (Number(i.precoEncontrado) || 0), 0))}`;
  els.compStatVendidos.textContent = String(concluidos.length);
  els.compStatVendidosSub.textContent = `${todos.filter((i) => i.status === "COMPRADO").length} comprados • ${todos.filter((i) => i.status === "VENDIDO").length} vendidos`;

  const termo = state.activeNav === "comparador" ? state.busca.trim().toLowerCase() : "";
  let lista = todos.filter((item) => {
    const st = item.status === "PESQUISANDO" ? "QUERO_COMPRAR" : item.status;
    if (state.compFiltroStatus !== "todos" && st !== state.compFiltroStatus) return false;
    if (!termo) return true;
    return String(item.nome || "").toLowerCase().includes(termo) || String(item.categoria || "").toLowerCase().includes(termo);
  });

  if (state.compSort === "menor-preco") lista = [...lista].sort((a, b) => (Number(a.precoEncontrado) || 0) - (Number(b.precoEncontrado) || 0));
  else if (state.compSort === "maior-economia") lista = [...lista].sort((a, b) => (Number(b.precoEncontrado) || 0) - (Number(a.precoEncontrado) || 0));

  els.compEmptyState.classList.toggle("hidden", lista.length > 0);
  els.compCardsGrid.innerHTML = "";

  const labels = {
    QUERO_COMPRAR: "Quero Comprar",
    PESQUISANDO: "Quero Comprar",
    PRETENDO_VENDER: "Pretendo Vender",
    COMPRADO: "Já Comprado",
    VENDIDO: "Já Vendido",
  };

  lista.forEach((item) => {
    const st = item.status === "PESQUISANDO" ? "QUERO_COMPRAR" : item.status;
    const card = document.createElement("article");
    card.className = "comp-card";
    card.innerHTML = `
      <div class="comp-card-photo">
        ${item.foto ? `<img src="${escapeHtml(item.foto)}" alt="${escapeHtml(item.nome)}" loading="lazy" />` : `<span>Sem foto</span>`}
        <span class="card-lote-tag">${escapeHtml(item.categoria || "Outros")}</span>
        <span class="comp-status-badge ${escapeHtml(st)}">${escapeHtml(labels[st] || st)}</span>
      </div>
      <div class="comp-card-body">
        <h4 class="comp-card-title">${escapeHtml(item.nome)}</h4>
        <div class="comp-price-box">
          <div class="comp-price-col">
            <span>${st === "PRETENDO_VENDER" || st === "VENDIDO" ? "Valor pedido" : "Valor estimado"}</span>
            <strong class="mono">${formatarMoeda(item.precoEncontrado)}</strong>
          </div>
          <div class="comp-price-col">
            <span>${escapeHtml(item.lojaEncontrada || "Referência")}</span>
            <strong class="mono">${item.precoReferencia ? formatarMoeda(item.precoReferencia) : "—"}</strong>
          </div>
        </div>
        ${item.observacao ? `<p class="rotina-card-sub">${escapeHtml(item.observacao)}</p>` : ""}
        <select class="comp-status-select" aria-label="Alterar status">
          <option value="QUERO_COMPRAR" ${st === "QUERO_COMPRAR" ? "selected" : ""}>Quero Comprar</option>
          <option value="PRETENDO_VENDER" ${st === "PRETENDO_VENDER" ? "selected" : ""}>Pretendo Vender</option>
          <option value="COMPRADO" ${st === "COMPRADO" ? "selected" : ""}>Já Comprado</option>
          <option value="VENDIDO" ${st === "VENDIDO" ? "selected" : ""}>Já Vendido</option>
        </select>
        <div class="game-card-footer">
          <div>${item.link ? `<a class="btn-mini" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Link ↗</a>` : ""}</div>
          <div class="card-actions">
            <button class="btn-mini btn-edit-comp" type="button">Editar</button>
            <button class="btn-mini danger btn-del-comp" type="button">✕</button>
          </div>
        </div>
      </div>
    `;
    card.querySelector(".comp-status-select").addEventListener("change", (e) => alterarStatusComparador(item, e.target.value));
    card.querySelector(".btn-edit-comp").addEventListener("click", () => abrirModalComparador(item));
    card.querySelector(".btn-del-comp").addEventListener("click", () => excluirComparador(item));
    els.compCardsGrid.appendChild(card);
  });
}

function atualizarPreviewFotoComparador(src) {
  els.compPhotoPreview.innerHTML = src
    ? `<img src="${escapeHtml(src)}" alt="Preview" />`
    : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg><span>Foto</span>`;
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
          if (width > height) { height = Math.round((height * maxDim) / width); width = maxDim; }
          else { width = Math.round((width * maxDim) / height); height = maxDim; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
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
    els.modalComparadorTitle.textContent = "Editar Ideia";
    els.compInputId.value = item.id ?? "";
    els.compInputFotoData.value = item.foto || "";
    els.compInputFotoUrl.value = item.foto && item.foto.startsWith("http") ? item.foto : "";
    atualizarPreviewFotoComparador(item.foto || "");
    els.compInputNome.value = item.nome || "";
    els.compInputCategoria.value = item.categoria || "Outros";
    els.compInputPrecoRef.value = item.precoReferencia ?? "";
    els.compInputPrecoEnc.value = item.precoEncontrado ?? "";
    els.compInputStatus.value = item.status === "PESQUISANDO" ? "QUERO_COMPRAR" : (item.status || "QUERO_COMPRAR");
  } else {
    els.modalComparadorTitle.textContent = "Nova Ideia";
    els.compInputId.value = "";
    els.compInputFotoData.value = "";
    els.compInputFotoUrl.value = "";
    atualizarPreviewFotoComparador("");
    els.compInputNome.value = "";
    els.compInputCategoria.value = "Eletrônicos";
    els.compInputPrecoRef.value = "";
    els.compInputPrecoEnc.value = "";
    els.compInputStatus.value = "QUERO_COMPRAR";
  }
  els.modalComparador.classList.remove("hidden");
}

async function alterarStatusComparador(item, novoStatus) {
  const prev = item.status;
  item.status = novoStatus;
  renderComparador();
  try {
    await apiRequest(`${API_COMPARADOR}/${item.id}`, { method: "PUT", body: JSON.stringify({ ...item, status: novoStatus }) });
  } catch {
    item.status = prev;
    renderComparador();
  }
}

async function excluirComparador(item) {
  if (!confirm(`Remover "${item.nome}"?`)) return;
  try {
    await apiRequest(`${API_COMPARADOR}/${item.id}`, { method: "DELETE" });
    await carregarComparador();
  } catch (err) {
    showToast(`Erro ao excluir (${err.message})`, "error");
  }
}

els.btnNovoComparador.addEventListener("click", () => abrirModalComparador());
els.compInputFotoFile.addEventListener("change", async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const dataUrl = await comprimirImagemArquivo(file);
  els.compInputFotoData.value = dataUrl;
  els.compInputFotoUrl.value = "";
  atualizarPreviewFotoComparador(dataUrl);
});
els.compInputFotoUrl.addEventListener("input", (e) => {
  const url = e.target.value.trim();
  if (url) { els.compInputFotoData.value = url; atualizarPreviewFotoComparador(url); }
});
document.querySelectorAll(".comp-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.compFiltroStatus = btn.dataset.compFilter;
    document.querySelectorAll(".comp-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderComparador();
  });
});
els.compSort.addEventListener("change", (e) => { state.compSort = e.target.value; renderComparador(); });
els.formComparador.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = els.compInputId.value.trim();
  const rawRef = els.compInputPrecoRef.value.trim();
  const payload = {
    nome: els.compInputNome.value.trim(),
    categoria: els.compInputCategoria.value,
    foto: els.compInputFotoData.value || els.compInputFotoUrl.value.trim(),
    precoReferencia: rawRef !== "" ? Number(rawRef) : null,
    precoEncontrado: Number(els.compInputPrecoEnc.value),
    status: els.compInputStatus.value,
  };
  try {
    await apiRequest(id ? `${API_COMPARADOR}/${id}` : API_COMPARADOR, { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
    showToast("Salvo!", "success");
    fecharModais();
    await carregarComparador();
  } catch (err) {
    showToast(`Erro ao salvar (${err.message})`, "error");
  }
});

// ================= CATÁLOGO 2027 (/api/jogos) =================
function resolverCapa(imgUrl) {
  if (!imgUrl) return null;
  const steamMatch = imgUrl.match(/\/steam\/apps\/(\d+)\//i);
  if (steamMatch) {
    const appId = steamMatch[1];
    return { src: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/library_600x900.jpg`, fallback: imgUrl, portrait: true };
  }
  return { src: imgUrl, fallback: "", portrait: false };
}

async function carregarItens() {
  try {
    const dados = await apiRequest(API_URL);
    state.itens = Array.isArray(dados) ? dados : [];
  } catch {
    state.itens = [];
  }
  renderTudoCatalogo();
}

function renderTudoCatalogo() {
  const totalItens = state.itens.length;
  const vendidos = state.itens.filter((i) => Boolean(i.status));
  const estoque = state.itens.filter((i) => !i.status);
  const totalPago = state.itens.reduce((acc, i) => acc + (Number(i.valorPago) || 0), 0);
  const faturamento = vendidos.reduce((acc, i) => acc + (Number(i.valorVenda) || 0), 0);
  const lucroTotal = state.itens.filter((i) => i.valorVenda != null && i.valorVenda !== "").reduce((acc, i) => acc + ((Number(i.valorVenda) || 0) - (Number(i.valorPago) || 0)), 0);
  const faltaRecuperar = Math.max(0, totalPago - faturamento);
  const pctRecuperado = totalPago > 0 ? Math.min(100, (faturamento / totalPago) * 100) : 0;
  const margemMedia = faturamento > 0 ? (lucroTotal / faturamento) * 100 : 0;

  els.recoveryFill.style.width = `${pctRecuperado.toFixed(1)}%`;
  els.statRecoveryPct.textContent = `${pctRecuperado.toFixed(1)}%`;
  els.statRecoverySub.textContent = faltaRecuperar > 0 ? `Falta recuperar ${formatarMoeda(faltaRecuperar)}` : "100% recuperado!";
  els.statTotalJogosSub.textContent = `${totalItens} itens • ${estoque.length} em estoque`;
  els.statSoldSub.textContent = `${vendidos.length} vendas concluídas`;
  els.statFaltaSub.textContent = `Margem média de ${margemMedia.toFixed(1)}%`;
  els.statTotalPreco.textContent = formatarMoeda(totalPago);
  els.statTotalVenda.textContent = formatarMoeda(faturamento);
  els.statLucro.textContent = formatarMoeda(lucroTotal);
  els.statLucro.className = `kpi-value mono ${lucroTotal >= 0 ? "positive" : "negative"}`;

  const termo = state.activeNav === "catalogo" ? state.busca.trim().toLowerCase() : "";
  const lista = state.itens.filter((item) => {
    if (state.filtroTab === "estoque" && item.status) return false;
    if (state.filtroTab === "vendidos" && !item.status) return false;
    if (!termo) return true;
    return String(item.nome ?? "").toLowerCase().includes(termo) || String(item.idLote ?? "").toLowerCase().includes(termo);
  });

  els.tableCount.textContent = `${lista.length} item(ns)`;
  els.emptyState.classList.toggle("hidden", lista.length > 0);
  els.cardsGrid.classList.toggle("hidden", lista.length === 0 || state.viewMode !== "grid");
  els.tableWrapper.classList.toggle("hidden", lista.length === 0 || state.viewMode !== "table");

  if (state.viewMode === "grid") {
    els.cardsGrid.innerHTML = "";
    lista.forEach((item) => {
      const vp = Number(item.valorPago) || 0;
      const temVenda = item.valorVenda != null && item.valorVenda !== "";
      const vv = temVenda ? Number(item.valorVenda) : null;
      const lucro = temVenda ? vv - vp : null;
      const vendido = Boolean(item.status);
      const capa = resolverCapa(item.img ? String(item.img).trim() : "");
      const card = document.createElement("article");
      card.className = "game-card";
      card.innerHTML = `
        <div class="game-card-cover">
          ${capa ? `<img class="${capa.portrait ? "portrait-cover" : ""}" src="${escapeHtml(capa.src)}" alt="" loading="lazy" onerror="this.style.display='none'" />` : ""}
          <span class="card-lote-tag mono">#${escapeHtml(item.idLote ?? "-")}</span>
          <label class="card-status-chip ${vendido ? "sold" : "stock"}">
            <input type="checkbox" ${vendido ? "checked" : ""} />
            <span>${vendido ? "Vendido" : "Estoque"}</span>
          </label>
        </div>
        <div class="game-card-body">
          <h4 class="game-card-title">${escapeHtml(item.nome)}</h4>
          <div class="game-card-prices">
            <span>Pago <strong class="mono">${formatarMoeda(vp)}</strong></span>
            <span>Venda <strong class="mono">${temVenda ? formatarMoeda(vv) : "—"}</strong></span>
          </div>
          <div class="game-card-footer">
            ${temVenda ? `<span class="profit-pill mono ${lucro >= 0 ? "positive" : "negative"}">${lucro > 0 ? "+" : ""}${formatarMoeda(lucro)}</span>` : `<span style="font-size:10.5px;color:var(--text-muted)">—</span>`}
            <div class="card-actions">
              <button class="btn-mini btn-edit" type="button">Editar</button>
              <button class="btn-mini danger btn-delete" type="button">✕</button>
            </div>
          </div>
        </div>
      `;
      card.querySelector(".card-status-chip input").addEventListener("change", (e) => alternarStatus(item, e.target.checked));
      card.querySelector(".btn-edit").addEventListener("click", () => abrirEdicao(item));
      card.querySelector(".btn-delete").addEventListener("click", () => excluirItem(item));
      els.cardsGrid.appendChild(card);
    });
  } else {
    els.jogosBody.innerHTML = "";
    lista.forEach((item) => {
      const vp = Number(item.valorPago) || 0;
      const temVenda = item.valorVenda != null && item.valorVenda !== "";
      const vv = temVenda ? Number(item.valorVenda) : null;
      const lucro = temVenda ? vv - vp : null;
      const vendido = Boolean(item.status);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="col-lote"><span class="lote-badge mono">#${escapeHtml(item.idLote ?? "-")}</span></td>
        <td class="col-nome">${escapeHtml(item.nome)}</td>
        <td class="col-money mono">${formatarMoeda(vp)}</td>
        <td class="col-money mono">${temVenda ? formatarMoeda(vv) : "—"}</td>
        <td class="col-money">${temVenda ? `<span class="profit-pill mono ${lucro >= 0 ? "positive" : "negative"}">${formatarMoeda(lucro)}</span>` : "—"}</td>
        <td class="col-status"><label class="status-toggle ${vendido ? "sold" : "stock"}"><input type="checkbox" ${vendido ? "checked" : ""} /><span>${vendido ? "Vendido" : "Estoque"}</span></label></td>
        <td class="col-actions"><div class="actions-cell"><button class="btn-mini btn-edit" type="button">Editar</button><button class="btn-mini danger btn-delete" type="button">✕</button></div></td>
      `;
      tr.querySelector(".status-toggle input").addEventListener("change", (e) => alternarStatus(item, e.target.checked));
      tr.querySelector(".btn-edit").addEventListener("click", () => abrirEdicao(item));
      tr.querySelector(".btn-delete").addEventListener("click", () => excluirItem(item));
      els.jogosBody.appendChild(tr);
    });
  }
}

function abrirCriacao() {
  els.modalJogoTitle.textContent = "Novo Item (2027)";
  els.inputId.value = "";
  els.inputIdLote.value = "1";
  els.inputNome.value = "";
  els.inputValorPago.value = "";
  els.inputValorVenda.value = "";
  els.inputStatus.checked = false;
  els.inputImg.value = "";
  els.groupValorVenda.classList.add("hidden");
  els.labelStatusText.textContent = "Em estoque";
  els.modalJogo.classList.remove("hidden");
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
  els.labelStatusText.textContent = item.status ? "Vendido" : "Em estoque";
  els.modalJogo.classList.remove("hidden");
}

async function alternarStatus(item, novoStatus) {
  try {
    await apiRequest(`${API_URL}/${item.id}`, { method: "PUT", body: JSON.stringify({ ...item, status: novoStatus }) });
    await carregarItens();
  } catch (err) {
    showToast(`Erro (${err.message})`, "error");
  }
}

async function excluirItem(item) {
  if (!confirm(`Excluir "${item.nome}"?`)) return;
  try {
    await apiRequest(`${API_URL}/${item.id}`, { method: "DELETE" });
    await carregarItens();
  } catch (err) {
    showToast(`Erro (${err.message})`, "error");
  }
}

els.btnLimparCatalogo.addEventListener("click", async () => {
  if (!confirm("Apagar TODOS os itens do catálogo para começar a planilha limpa de 2027?")) return;
  try {
    await apiRequest(`${API_URL}/limpar`, { method: "DELETE" });
    showToast("Catálogo limpo! Pronto para 2027.", "success");
    await carregarItens();
  } catch (err) {
    showToast(`Erro ao limpar (${err.message})`, "error");
  }
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.filtroTab = btn.dataset.filter;
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderTudoCatalogo();
  });
});
els.btnViewGrid.addEventListener("click", () => { state.viewMode = "grid"; els.btnViewGrid.classList.add("active"); els.btnViewTable.classList.remove("active"); renderTudoCatalogo(); });
els.btnViewTable.addEventListener("click", () => { state.viewMode = "table"; els.btnViewTable.classList.add("active"); els.btnViewGrid.classList.remove("active"); renderTudoCatalogo(); });
els.btnNovoJogo.addEventListener("click", abrirCriacao);
els.inputStatus.addEventListener("change", () => { els.labelStatusText.textContent = els.inputStatus.checked ? "Vendido" : "Em estoque"; });
els.formJogo.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = els.inputId.value.trim();
  const rawVenda = els.inputValorVenda.value.trim();
  const payload = {
    idLote: Number(els.inputIdLote.value),
    nome: els.inputNome.value.trim(),
    valorPago: Number(els.inputValorPago.value),
    valorVenda: id && rawVenda !== "" ? Number(rawVenda) : null,
    status: els.inputStatus.checked,
    img: els.inputImg.value.trim(),
  };
  try {
    await apiRequest(id ? `${API_URL}/${id}` : API_URL, { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
    fecharModais();
    await carregarItens();
  } catch (err) {
    showToast(`Erro ao salvar (${err.message})`, "error");
  }
});

// ================= ADMIN (/api/admin) =================
async function carregarAdminUsuarios() {
  if (!state.usuario || !state.usuario.admin) return;
  try {
    const dados = await apiRequest(`${API_ADMIN}/usuarios`);
    state.adminUsuarios = Array.isArray(dados) ? dados : [];
  } catch {
    state.adminUsuarios = [];
  }
  renderAdminUsuarios();
}

function renderAdminUsuarios() {
  const lista = state.adminUsuarios;
  const admins = lista.filter((u) => u.admin);
  els.adminStatTotal.textContent = String(lista.length);
  els.adminStatAdmins.textContent = String(admins.length);
  els.adminStatPadrao.textContent = String(lista.length - admins.length);

  const termo = state.activeNav === "admin" ? state.busca.trim().toLowerCase() : "";
  const filtrados = lista.filter((u) => !termo || String(u.nome || "").toLowerCase().includes(termo) || String(u.email || "").toLowerCase().includes(termo));

  els.adminUsuariosList.innerHTML = "";
  filtrados.forEach((u) => {
    const iniciais = (u.nome || u.email || "U").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");
    const perms = Array.isArray(u.permissoes) ? u.permissoes : [];
    const card = document.createElement("article");
    card.className = "admin-user-card";
    card.innerHTML = `
      <div class="admin-user-head">
        <div class="admin-user-identity">
          <div class="profile-avatar">${escapeHtml(iniciais)}</div>
          <div class="admin-user-meta">
            <div class="admin-user-name">
              <span>${escapeHtml(u.nome)}</span>
              <span class="admin-role-badge ${u.admin ? "is-admin" : ""}">${u.admin ? "Admin" : "Usuário"}</span>
            </div>
            <span class="admin-user-email">${escapeHtml(u.email)}</span>
          </div>
        </div>
      </div>
      <div class="admin-perms-row"></div>
    `;
    const row = card.querySelector(".admin-perms-row");
    MODULOS_SISTEMA.forEach((mod) => {
      const ativo = u.admin || perms.includes(mod.key);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `admin-perm-chip${ativo ? " enabled" : ""}`;
      btn.disabled = Boolean(u.admin);
      btn.textContent = `${ativo ? "✓" : "+"} ${mod.label}`;
      if (!u.admin) btn.addEventListener("click", () => alternarPermissaoUsuario(u, mod.key));
      row.appendChild(btn);
    });
    els.adminUsuariosList.appendChild(card);
  });
}

async function alternarPermissaoUsuario(user, modulo) {
  const atual = Array.isArray(user.permissoes) ? [...user.permissoes] : [];
  const next = atual.includes(modulo) ? atual.filter((m) => m !== modulo) : [...atual, modulo];
  if (next.length === 0) return;
  user.permissoes = next;
  renderAdminUsuarios();
  try {
    const atualizado = await apiRequest(`${API_ADMIN}/usuarios/${user.id}/permissoes`, { method: "PUT", body: JSON.stringify({ permissoes: next }) });
    const idx = state.adminUsuarios.findIndex((u) => u.id === user.id);
    if (idx >= 0) state.adminUsuarios[idx] = atualizado;
    showToast(`Permissões de ${user.nome} salvas!`, "success");
  } catch {
    user.permissoes = atual;
    renderAdminUsuarios();
  }
}

els.btnAdminRecarregar.addEventListener("click", carregarAdminUsuarios);
els.btnAdminNovoUsuario.addEventListener("click", () => {
  els.adminNewNome.value = "";
  els.adminNewEmail.value = "";
  els.adminNewSenha.value = "";
  els.modalAdminUsuario.classList.remove("hidden");
});
els.formAdminUsuario.addEventListener("submit", async (e) => {
  e.preventDefault();
  const perms = [...els.adminNewPerms.querySelectorAll("input:checked")].map((i) => i.value);
  const res = await fetch(`${API_ADMIN}/usuarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: els.adminNewNome.value.trim(), email: els.adminNewEmail.value.trim(), senha: els.adminNewSenha.value, permissoes: perms }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { showToast(data.erro || "Erro ao criar usuário.", "error"); return; }
  showToast(`Conta criada para ${data.nome}!`, "success");
  fecharModais();
  await carregarAdminUsuarios();
});

// ================= MODAIS, BUSCA GLOBAL & AUTENTICAÇÃO =================
function fecharModais() {
  [els.modalJogo, els.modalFinanca, els.modalApi, els.modalAcao, els.modalRotina, els.modalComparador, els.modalAdminUsuario, els.modalAtivo, els.modalAporteAtivo, els.modalMetaPatrimonio].forEach((m) => m && m.classList.add("hidden"));
}

document.querySelectorAll("[data-close-modal]").forEach((b) => b.addEventListener("click", fecharModais));
[els.modalJogo, els.modalFinanca, els.modalApi, els.modalAcao, els.modalRotina, els.modalComparador, els.modalAdminUsuario, els.modalAtivo, els.modalAporteAtivo, els.modalMetaPatrimonio].forEach((m) => {
  if (m) m.addEventListener("click", (e) => { if (e.target === m) fecharModais(); });
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharModais(); });

els.btnApiInfo.addEventListener("click", () => els.modalApi.classList.remove("hidden"));
els.btnRecarregar.addEventListener("click", () => {
  if (temPermissao("carteira")) carregarCarteira(true);
  if (temPermissao("financas")) carregarFinancas();
  if (temPermissao("rotinas")) { carregarRotinas(); carregarBriefingsHome(); }
  if (temPermissao("comparador")) carregarComparador();
  if (temPermissao("catalogo")) carregarItens();
  if (state.usuario && state.usuario.admin) carregarAdminUsuarios();
  showToast("Dados atualizados!", "success");
});

els.inputBusca.addEventListener("input", (e) => {
  state.busca = e.target.value;
  if (state.activeNav === "financas") renderFinancas();
  else if (state.activeNav === "acoes") renderAcoesMiniGrid();
  else if (state.activeNav === "carteira") renderCarteira();
  else if (state.activeNav === "comparador") renderComparador();
  else if (state.activeNav === "rotinas") renderRotinas();
  else if (state.activeNav === "admin") renderAdminUsuarios();
  else if (state.activeNav === "catalogo") renderTudoCatalogo();
});

function setAuthMode(mode) {
  state.authMode = mode;
  const isReg = mode === "register";
  els.tabAuthLogin.classList.toggle("active", !isReg);
  els.tabAuthRegister.classList.toggle("active", isReg);
  els.authNomeGroup.classList.toggle("hidden", !isReg);
  els.authNome.required = isReg;
  els.btnAuthSubmit.textContent = isReg ? "Criar Conta Grátis" : "Entrar na Conta";
  els.authError.classList.add("hidden");
}

function mostrarErroAuth(msg) {
  els.authError.textContent = msg;
  els.authError.classList.remove("hidden");
}

function atualizarPerfilUI(user) {
  els.profileName.textContent = user.nome || user.email;
  const iniciais = (user.nome || user.email || "NK").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");
  els.profileAvatar.textContent = iniciais || "NK";
}

function mostrarApp(user) {
  state.usuario = user;
  atualizarPerfilUI(user);
  aplicarPermissoesUI(user);
  setStatus("Online", "ok");
  carregarAcoesSalvas();
  carregarAporteMensalSalvo();
  els.authScreen.classList.add("hidden");
  els.appLayout.classList.remove("hidden");
  aplicarNavegacao(state.activeNav || "dashboard");
  if (temPermissao("carteira")) carregarCarteira(true);
  if (temPermissao("financas")) carregarFinancas();
  if (temPermissao("rotinas")) carregarRotinas();
  if (temPermissao("comparador")) carregarComparador();
  if (temPermissao("catalogo")) carregarItens();
  if (user && user.admin) carregarAdminUsuarios();
}

function mostrarLogin() {
  state.usuario = null;
  els.appLayout.classList.add("hidden");
  els.authScreen.classList.remove("hidden");
}

async function verificarSessao() {
  try {
    const user = await apiRequest(`${API_AUTH}/me`);
    mostrarApp(user);
  } catch {
    mostrarLogin();
  }
}

els.tabAuthLogin.addEventListener("click", () => setAuthMode("login"));
els.tabAuthRegister.addEventListener("click", () => setAuthMode("register"));
els.btnLogout.addEventListener("click", async () => {
  try { await apiRequest(`${API_AUTH}/logout`, { method: "POST" }); } catch {}
  mostrarLogin();
  showToast("Você saiu da sua conta.", "info");
});

els.formAuth.addEventListener("submit", async (e) => {
  e.preventDefault();
  els.authError.classList.add("hidden");
  const isReg = state.authMode === "register";
  const endpoint = isReg ? `${API_AUTH}/register` : `${API_AUTH}/login`;
  const payload = isReg
    ? { nome: els.authNome.value.trim(), email: els.authEmail.value.trim(), senha: els.authSenha.value }
    : { email: els.authEmail.value.trim(), senha: els.authSenha.value };
  try {
    const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { mostrarErroAuth(data.erro || "Erro ao autenticar."); return; }
    els.authSenha.value = "";
    mostrarApp(data);
    showToast(`Bem-vindo, ${data.nome}!`, "success");
  } catch {
    mostrarErroAuth("Não foi possível conectar ao servidor.");
  }
});

verificarSessao();
