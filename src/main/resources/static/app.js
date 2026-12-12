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
  { key: "dashboard", label: "Home" },
  { key: "acoes", label: "Mercado Financeiro" },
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
  { key: "FIIS", label: "FIIs", metaPct: 2, cor: "#fb923c" },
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
  cartMovimentacoes: [],
  cartMovResumo: { proventosMes: 0, proventosTotal: 0, lucroRealizadoTotal: 0 },
  cartMovFiltro: "todos",
  cartFiltro: "todos",
  cartSort: "maior-total",
  cartClassesAbertas: new Set(),
  aporteMensal: 0,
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
  btnPrivacyToggle: document.getElementById("btn-privacy-toggle"),
  iconEyeOpen: document.getElementById("icon-eye-open"),
  iconEyeClosed: document.getElementById("icon-eye-closed"),
  statusApi: document.getElementById("status-api"),
  inputBusca: document.getElementById("input-busca"),
  dockNavAdmin: document.getElementById("dock-nav-admin"),
  // Dashboard
  marketView: document.getElementById("dashboard-market-view"),
  tvTickerTape: document.getElementById("tv-ticker-tape"),
  dashNativeDolar: document.getElementById("dash-native-dolar"),
  dashNativeIbov: document.getElementById("dash-native-ibov"),
  dashNativeBtc: document.getElementById("dash-native-btc"),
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
  btnNovoLancamento: document.getElementById("btn-novo-lancamento"),
  btnCarteiraExportar: document.getElementById("btn-carteira-exportar"),
  btnCarteiraImportar: document.getElementById("btn-carteira-importar"),
  cartImportFile: document.getElementById("cart-import-file"),
  cartSort: document.getElementById("cart-sort"),
  btnCartToggleAll: document.getElementById("btn-cart-toggle-all"),
  cartEvolucaoChart: document.getElementById("cart-evolucao-chart"),
  cartEvolucaoSub: document.getElementById("cart-evolucao-sub"),
  cartMovLista: document.getElementById("cart-mov-lista"),
  movProventosMes: document.getElementById("mov-proventos-mes"),
  movProventosTotal: document.getElementById("mov-proventos-total"),
  movLucroRealizado: document.getElementById("mov-lucro-realizado"),
  modalAporteAtivo: document.getElementById("modal-aporte-ativo"),
  modalAporteTitle: document.getElementById("modal-aporte-title"),
  modalAporteSub: document.getElementById("modal-aporte-sub"),
  formAporteAtivo: document.getElementById("form-aporte-ativo"),
  aporteAtivoClasse: document.getElementById("aporte-ativo-classe"),
  aporteAtivoId: document.getElementById("aporte-ativo-id"),
  aporteNovoTickerGroup: document.getElementById("aporte-novo-ticker-group"),
  aporteNovoTicker: document.getElementById("aporte-novo-ticker"),
  aporteAtivoTipo: document.getElementById("aporte-ativo-tipo"),
  aporteAtivoMoeda: document.getElementById("aporte-ativo-moeda"),
  aporteAtivoData: document.getElementById("aporte-ativo-data"),
  aporteQtdGroup: document.getElementById("aporte-qtd-group"),
  aportePrecoGroup: document.getElementById("aporte-preco-group"),
  aporteValoresRow: document.getElementById("aporte-valores-row"),
  aporteAtivoQtd: document.getElementById("aporte-ativo-qtd"),
  aporteAtivoPreco: document.getElementById("aporte-ativo-preco"),
  aporteAtivoTotal: document.getElementById("aporte-ativo-total"),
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
    carregarNoticiasMercado();
    atualizarResumoDashboard();
    if (temPermissao("rotinas")) carregarBriefingsHome();
  } else if (destino === "acoes") {
    initMercadoWidgets();
    renderAcoesView(false);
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
  state.aporteMensal = 0;
  const savedMeta = lerCache("meta_patrimonio");
  state.metaPatrimonio = savedMeta != null && Number(savedMeta) > 0 ? Number(savedMeta) : 100000;
  if (els.finAporteMensal) els.finAporteMensal.value = "";
  if (els.cartAporteInput) els.cartAporteInput.value = "";
  renderAportePreviews();
}

function atualizarAporteMensal(valor) {
  const vazio = valor === "" || valor == null;
  const num = vazio ? 0 : Math.max(0, Number(valor) || 0);
  state.aporteMensal = num;
  if (els.finAporteMensal && els.finAporteMensal.value !== (vazio ? "" : String(num))) {
    els.finAporteMensal.value = vazio ? "" : String(num);
  }
  if (els.cartAporteInput && els.cartAporteInput.value !== (vazio ? "" : String(num))) {
    els.cartAporteInput.value = vazio ? "" : String(num);
  }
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

  // Preview em Finanças
  if (els.finAportePreview) {
    if (valor <= 0) {
      els.finAportePreview.innerHTML = `<div class="cat-empty" style="grid-column:1/-1;padding:10px 0;">Informe um valor de aporte para simular a divisão.</div>`;
    } else {
      const ativosAporte = itens.filter((m) => m.aporteRecomendado > 0);
      els.finAportePreview.innerHTML = ativosAporte
        .map((m) => `
          <div class="aporte-preview-pill">
            <span><strong style="color:${m.cor}">●</strong> ${m.label}</span>
            <strong class="mono">${formatarMoeda(m.aporteRecomendado)}</strong>
          </div>
        `)
        .join("");
    }
  }

  // Norte inteligente na Carteira (clean — vem zerado e mostra só o que precisa aportar)
  if (els.cartNorteAporte) {
    const prioridades = itens.filter((m) => m.status === "REBALANCEAR");
    const acimaLista = itens.filter((m) => m.status === "ACIMA");

    if (valor <= 0) {
      const prioTxt = prioridades.length
        ? `Prioridade atual: ${prioridades.map((m) => `<strong>${m.label}</strong> (${m.pctAtual.toFixed(0)}% / ${m.metaPct}%)`).join(" • ")}`
        : "Sua carteira está alinhada com as metas.";
      els.cartNorteAporte.innerHTML = `
        <div class="cat-empty" style="padding:18px 8px;text-align:center;">
          <div style="margin-bottom:6px;">Digite o valor que pretende aportar este mês no campo acima.</div>
          <div style="font-size:12px;color:var(--text-muted);">${prioTxt}</div>
        </div>
      `;
      return;
    }

    const paraAportar = itens.filter((m) => m.aporteRecomendado > 0.005);
    const linhasHtml = paraAportar
      .map((m) => {
        const sub = m.status === "REBALANCEAR"
          ? `Está em ${m.pctAtual.toFixed(0)}% → meta ${m.metaPct}%`
          : `Proporção da meta (${m.metaPct}%)`;
        return `
          <div class="norte-row prioridade">
            <div>
              <div class="alocacao-dot-name">
                <span class="alocacao-dot" style="background:${m.cor}"></span>
                <span>${m.label}</span>
              </div>
              <span class="rotina-card-sub">${sub}</span>
            </div>
            <strong class="mono norte-aporte-valor">${formatarMoeda(m.aporteRecomendado)}</strong>
          </div>
        `;
      })
      .join("");

    const rodapeAcima = acimaLista.length
      ? `<div style="font-size:11.5px;color:var(--text-muted);padding:4px 2px 0;">Acima da meta (não aportar): ${acimaLista.map((m) => `${m.label} (${m.pctAtual.toFixed(0)}%)`).join(" • ")}</div>`
      : "";

    els.cartNorteAporte.innerHTML = linhasHtml + rodapeAcima;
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
  if (ativo.categoria === "ACOES_BR" || ativo.categoria === "FIIS") {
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
  const porCat = { ACOES_BR: 0, FIIS: 0, TESOURO_CDI: 0, STOCKS_EUA: 0, CRIPTO: 0 };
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
  carregarMovimentacoesCarteira();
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

  // Lista de ativos filtrados pela busca (organizados em acordeões expansíveis por classe)
  const termo = state.activeNav === "carteira" ? state.busca.trim().toLowerCase() : "";
  const filtrados = state.carteiraAtivos.filter((a) => {
    if (!termo) return true;
    return (
      String(a.ticker || "").toLowerCase().includes(termo) ||
      String(a.nome || "").toLowerCase().includes(termo)
    );
  });

  // Ordenação dos ativos dentro de cada classe
  const calcTotal = (a) => (Number(a.quantidade) || 0) * (Number(a.precoAtual ?? a.precoMedio) || 0);
  const calcVarPct = (a) => {
    const pm = Number(a.precoMedio) || 0;
    const atual = Number(a.precoAtual ?? pm) || 0;
    return pm > 0 ? ((atual - pm) / pm) * 100 : 0;
  };
  filtrados.sort((a, b) => {
    switch (state.cartSort) {
      case "alfabetica":
        return String(a.ticker || "").localeCompare(String(b.ticker || ""), "pt-BR");
      case "menor-total":
        return calcTotal(a) - calcTotal(b);
      case "maiores-altas":
        return calcVarPct(b) - calcVarPct(a);
      case "maiores-baixas":
        return calcVarPct(a) - calcVarPct(b);
      case "maior-total":
      default:
        return calcTotal(b) - calcTotal(a);
    }
  });

  els.cartEmptyState.classList.toggle("hidden", filtrados.length > 0);
  els.cartAtivosGrid.innerHTML = "";

  const catLabels = {
    ACOES_BR: "Ações BR",
    FIIS: "FIIs",
    TESOURO_CDI: "Tesouro / CDI",
    STOCKS_EUA: "Stocks EUA",
    CRIPTO: "Cripto",
  };

  const criarCardAtivo = (a) => {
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
        <strong class="mono ativo-total-val">${formatarMoeda(totalAtivo)}</strong>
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
          <strong class="mono ativo-metric-val">${formatarMoeda(pm)}</strong>
        </div>
        <div class="ativo-metric">
          <span>Atual ${a.cotacaoAoVivo ? "(ao vivo)" : ""}</span>
          <strong class="mono ativo-metric-val">${formatarMoeda(atual)}</strong>
        </div>
        <div class="ativo-metric">
          <span>Resultado</span>
          <strong class="mono ${lucroAtivo >= 0 ? "positive" : "negative"}">${varPct >= 0 ? "+" : ""}${varPct.toFixed(1)}%</strong>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);">
        <span>Qtd: <strong class="mono" style="color:var(--text);">${formatarQtd(qtd)}</strong></span>
        <span class="mono ativo-lucro-val ${lucroAtivo >= 0 ? "positive" : "negative"}">${lucroAtivo >= 0 ? "+" : ""}${formatarMoeda(lucroAtivo)}</span>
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
    return card;
  };

  // Monta os 5 campos expansíveis por classe (sem aba Todos)
  const classesComAtivos = METODOLOGIA_CARTEIRA.map((m) => ({
    ...m,
    ativos: filtrados.filter((a) => a.categoria === m.key),
  })).filter((c) => !termo || c.ativos.length > 0);

  classesComAtivos.forEach((classe) => {
    const valClasse = classe.ativos.reduce((s, a) => s + calcTotal(a), 0);
    const invClasse = classe.ativos.reduce((s, a) => s + (Number(a.quantidade) || 0) * (Number(a.precoMedio) || 0), 0);
    const pctCarteira = total > 0 ? (valClasse / total) * 100 : 0;
    const varClasse = invClasse > 0 ? ((valClasse - invClasse) / invClasse) * 100 : 0;
    const aberta = Boolean(termo) || state.cartClassesAbertas.has(classe.key);

    const acc = document.createElement("div");
    acc.className = `cart-acc-card${aberta ? " is-open" : ""}`;
    acc.innerHTML = `
      <button class="cart-acc-head" type="button" aria-expanded="${aberta}">
        <div class="cart-acc-left">
          <span class="alocacao-dot" style="background:${classe.cor}"></span>
          <strong class="cart-acc-title">${escapeHtml(classe.label)}</strong>
          <span class="cart-acc-count">${classe.ativos.length} ${classe.ativos.length === 1 ? "ativo" : "ativos"}</span>
        </div>
        <div class="cart-acc-right">
          <span class="cart-acc-total mono ativo-total-val">${formatarMoeda(valClasse)}</span>
          <span class="cart-acc-pct mono">${pctCarteira.toFixed(1)}%</span>
          <span class="cart-acc-var mono ${varClasse >= 0 ? "positive" : "negative"}">${varClasse >= 0 ? "+" : ""}${varClasse.toFixed(1)}%</span>
          <span class="cart-acc-chevron" aria-hidden="true">▾</span>
        </div>
      </button>
      <div class="cart-acc-body${aberta ? "" : " hidden"}"></div>
    `;

    const bodyEl = acc.querySelector(".cart-acc-body");
    if (classe.ativos.length === 0) {
      bodyEl.innerHTML = `<div class="cat-empty" style="padding:14px 4px;">Nenhum ativo cadastrado em ${escapeHtml(classe.label)}.</div>`;
    } else {
      const innerGrid = document.createElement("div");
      innerGrid.className = "cart-ativos-grid";
      classe.ativos.forEach((a) => innerGrid.appendChild(criarCardAtivo(a)));
      bodyEl.appendChild(innerGrid);
    }

    acc.querySelector(".cart-acc-head").addEventListener("click", () => {
      if (state.cartClassesAbertas.has(classe.key)) {
        state.cartClassesAbertas.delete(classe.key);
      } else {
        state.cartClassesAbertas.add(classe.key);
      }
      renderCarteira();
    });

    els.cartAtivosGrid.appendChild(acc);
  });

  if (els.btnCartToggleAll) {
    const todasAbertas = METODOLOGIA_CARTEIRA.every((m) => state.cartClassesAbertas.has(m.key));
    els.btnCartToggleAll.textContent = todasAbertas ? "Recolher tudo" : "Expandir tudo";
  }

  renderEvolucaoPatrimonial(total, investido);
  renderMovimentacoesCarteira();
}

// ================= EVOLUÇÃO PATRIMONIAL + EXTRATO & PROVENTOS + BACKUP =================
async function carregarMovimentacoesCarteira() {
  try {
    const resp = await apiRequest(`${API_CARTEIRA}/movimentacoes`);
    if (resp && typeof resp === "object") {
      state.cartMovimentacoes = Array.isArray(resp.itens) ? resp.itens : [];
      state.cartMovResumo = {
        proventosMes: Number(resp.proventosMes) || 0,
        proventosTotal: Number(resp.proventosTotal) || 0,
        lucroRealizadoTotal: Number(resp.lucroRealizadoTotal) || 0,
      };
      renderMovimentacoesCarteira();
      const { total, investido } = calcularTotaisPorCategoria();
      renderEvolucaoPatrimonial(total, investido);
    }
  } catch {
  }
}

function renderMovimentacoesCarteira() {
  if (!els.cartMovLista) return;
  const r = state.cartMovResumo || { proventosMes: 0, proventosTotal: 0, lucroRealizadoTotal: 0 };
  if (els.movProventosMes) els.movProventosMes.textContent = formatarMoeda(r.proventosMes);
  if (els.movProventosTotal) els.movProventosTotal.textContent = formatarMoeda(r.proventosTotal);
  if (els.movLucroRealizado) {
    const lr = r.lucroRealizadoTotal;
    els.movLucroRealizado.textContent = `${lr > 0 ? "+" : ""}${formatarMoeda(lr)}`;
    els.movLucroRealizado.className = `mono ${lr > 0 ? "positive" : lr < 0 ? "negative" : ""}`;
  }

  const filtro = state.cartMovFiltro || "todos";
  const lista = state.cartMovimentacoes.filter((m) => {
    if (filtro === "todos") return true;
    if (filtro === "PROVENTO") return m.tipo === "DIVIDENDO" || m.tipo === "JCP";
    return m.tipo === filtro;
  });

  if (!lista.length) {
    els.cartMovLista.innerHTML = `<div class="cat-empty">Nenhum lançamento registrado ainda. Use <strong>+ Novo Lançamento</strong> para registrar compras, vendas ou dividendos.</div>`;
    return;
  }

  els.cartMovLista.innerHTML = "";
  lista.slice(0, 40).forEach((m) => {
    const isProv = m.tipo === "DIVIDENDO" || m.tipo === "JCP";
    const badgeCls = isProv ? "provento" : m.tipo === "VENDA" ? "venda" : "compra";
    const badgeTxt = isProv ? "PROVENTO" : m.tipo === "VENDA" ? "VENDA" : "COMPRA";
    const subParts = [formatarDataBr(m.dataOperacao)];
    if (!isProv && Number(m.quantidade) > 0) {
      subParts.push(`${formatarQtd(m.quantidade)} un.`);
      if (Number(m.precoUnitario) > 0) subParts.push(`@ ${formatarMoeda(m.precoUnitario)}`);
    }
    if (m.observacao) subParts.push(m.observacao);

    let lucroHtml = "";
    if (m.tipo === "VENDA" && m.lucroRealizado != null) {
      const lr = Number(m.lucroRealizado);
      const sinal = lr >= 0 ? "+" : "";
      lucroHtml = `<span class="mov-row-lucro mono ${lr >= 0 ? "positive" : "negative"}">${sinal}${formatarMoeda(lr)}</span>`;
    }

    const row = document.createElement("div");
    row.className = "mov-row";
    row.innerHTML = `
      <div class="mov-row-left">
        <span class="mov-type-badge ${badgeCls}">${badgeTxt}</span>
        <div class="mov-row-meta">
          <span class="mov-row-title">${escapeHtml(m.ticker)}</span>
          <span class="mov-row-sub">${escapeHtml(subParts.join(" • "))}</span>
        </div>
      </div>
      <div class="mov-row-right">
        <div class="mov-row-vals">
          <span class="mov-row-val mono">${isProv ? "+" : ""}${formatarMoeda(m.valorTotal)}</span>
          ${lucroHtml}
        </div>
        <button class="mov-del-btn" type="button" title="Excluir registro">✕</button>
      </div>
    `;
    row.querySelector(".mov-del-btn").addEventListener("click", () => excluirMovimentacao(m));
    els.cartMovLista.appendChild(row);
  });
}

async function excluirMovimentacao(m) {
  const ok = await confirmarAcao({
    titulo: `Excluir registro de ${m.ticker}?`,
    mensagem: "Remove apenas este registro do extrato (a posição atual do ativo permanece intacta).",
    textoConfirmar: "Excluir",
  });
  if (!ok) return;
  try {
    await apiRequest(`${API_CARTEIRA}/movimentacoes/${m.id}`, { method: "DELETE" });
    showToast("Registro removido do extrato.", "info");
    await carregarMovimentacoesCarteira();
  } catch (err) {
    showToast(`Erro ao excluir registro (${err.message})`, "error");
  }
}

document.querySelectorAll(".mov-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.cartMovFiltro = btn.dataset.movFilter || "todos";
    document.querySelectorAll(".mov-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderMovimentacoesCarteira();
  });
});

function salvarSnapshotMensal(totalPatrimonio, totalInvestido) {
  if (totalPatrimonio <= 0 && totalInvestido <= 0) return {};
  const email = state.usuario && state.usuario.email ? state.usuario.email.toLowerCase() : "default";
  const key = `nexus_k_evolucao_${email}`;
  let mapa = {};
  try {
    mapa = JSON.parse(localStorage.getItem(key) || "{}") || {};
  } catch {
    mapa = {};
  }
  const ym = new Date().toISOString().slice(0, 7);
  mapa[ym] = { pat: Math.round(totalPatrimonio * 100) / 100, inv: Math.round(totalInvestido * 100) / 100 };
  try { localStorage.setItem(key, JSON.stringify(mapa)); } catch {}
  return mapa;
}

function renderEvolucaoPatrimonial(totalPatrimonio, totalInvestido) {
  if (!els.cartEvolucaoChart) return;
  const snapshots = salvarSnapshotMensal(totalPatrimonio, totalInvestido);
  const mesesSet = new Set(Object.keys(snapshots));
  state.cartMovimentacoes.forEach((m) => {
    if (m.dataOperacao && String(m.dataOperacao).length >= 7) {
      mesesSet.add(String(m.dataOperacao).slice(0, 7));
    }
  });
  const ymAtual = new Date().toISOString().slice(0, 7);
  mesesSet.add(ymAtual);

  let meses = Array.from(mesesSet).sort().slice(-12);
  // Se só houver 1 mês, cria ponto inicial (início do mês) -> atual para desenhar a evolução
  let pontos = [];
  if (meses.length === 1) {
    pontos = [
      { label: "Início", inv: totalInvestido, pat: totalInvestido },
      { label: ymAtual.slice(5) + "/" + ymAtual.slice(2, 4), inv: totalInvestido, pat: totalPatrimonio },
    ];
  } else {
    pontos = meses.map((ym) => {
      const snap = snapshots[ym];
      const lbl = ym.slice(5) + "/" + ym.slice(2, 4);
      if (ym === ymAtual) {
        return { label: lbl, inv: totalInvestido, pat: totalPatrimonio };
      }
      if (snap) {
        return { label: lbl, inv: Number(snap.inv) || 0, pat: Number(snap.pat) || 0 };
      }
      // Estimativa acumulada de aportes até aquele mês
      const invAteMes = state.cartMovimentacoes
        .filter((m) => m.dataOperacao && String(m.dataOperacao).slice(0, 7) <= ym)
        .reduce((acc, m) => {
          if (m.tipo === "COMPRA") return acc + (Number(m.valorTotal) || 0);
          if (m.tipo === "VENDA") return Math.max(0, acc - (Number(m.valorTotal) || 0));
          return acc;
        }, 0);
      return { label: lbl, inv: invAteMes, pat: invAteMes };
    });
  }

  const meta = Number(state.metaPatrimonio) || 100000;
  const maxDados = Math.max(...pontos.flatMap((p) => [p.pat, p.inv]), 100);
  const mostrarMeta = meta <= maxDados * 2.2;
  const maxY = Math.max(maxDados * 1.15, mostrarMeta ? meta * 1.08 : maxDados * 1.15);

  const W = 540;
  const H = 220;
  const padL = 56;
  const padR = 18;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const getX = (i) => padL + (pontos.length > 1 ? (i / (pontos.length - 1)) * plotW : plotW / 2);
  const getY = (v) => padT + plotH - Math.max(0, Math.min(1, v / maxY)) * plotH;

  const patPts = pontos.map((p, i) => `${getX(i).toFixed(1)},${getY(p.pat).toFixed(1)}`).join(" ");
  const invPts = pontos.map((p, i) => `${getX(i).toFixed(1)},${getY(p.inv).toFixed(1)}`).join(" ");
  const areaPts = `${getX(0).toFixed(1)},${(padT + plotH).toFixed(1)} ${patPts} ${getX(pontos.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)}`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const val = maxY * f;
    const y = getY(val).toFixed(1);
    const shortVal = val >= 1000 ? `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k` : `${Math.round(val)}`;
    return `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
      <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" fill="#71717a" font-size="10" font-family="Inter, sans-serif">${shortVal}</text>
    `;
  }).join("");

  const xLabels = pontos.map((p, i) => `
    <text x="${getX(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#71717a" font-size="10" font-family="Inter, sans-serif">${p.label}</text>
  `).join("");

  const metaLine = mostrarMeta
    ? `<line x1="${padL}" y1="${getY(meta).toFixed(1)}" x2="${W - padR}" y2="${getY(meta).toFixed(1)}" stroke="#f5b942" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.8" />`
    : "";

  const circles = pontos.map((p, i) => `
    <circle cx="${getX(i).toFixed(1)}" cy="${getY(p.pat).toFixed(1)}" r="3.5" fill="#34d399" stroke="#121418" stroke-width="1.5">
      <title>${p.label} — Patrimônio: ${formatarMoeda(p.pat)} | Investido: ${formatarMoeda(p.inv)}</title>
    </circle>
  `).join("");

  const pctMeta = meta > 0 ? Math.min(100, (totalPatrimonio / meta) * 100) : 0;
  if (els.cartEvolucaoSub) {
    els.cartEvolucaoSub.textContent = `${pctMeta.toFixed(1)}% da meta de ${formatarMoeda(meta)}`;
  }

  els.cartEvolucaoChart.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Evolução patrimonial">
      <defs>
        <linearGradient id="evoPatGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#34d399" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${gridLines}
      ${metaLine}
      <polygon points="${areaPts}" fill="url(#evoPatGrad)" />
      <polyline points="${invPts}" fill="none" stroke="#9ca3af" stroke-width="1.8" stroke-dasharray="4 3" />
      <polyline points="${patPts}" fill="none" stroke="#34d399" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
      ${circles}
      ${xLabels}
    </svg>
  `;
}

if (els.btnCarteiraExportar) {
  els.btnCarteiraExportar.addEventListener("click", async () => {
    try {
      const backup = await apiRequest(`${API_CARTEIRA}/exportar`);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nexus-k-carteira-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Backup da carteira exportado!", "success");
    } catch (err) {
      showToast(`Erro ao exportar (${err.message})`, "error");
    }
  });
}

if (els.btnCarteiraImportar && els.cartImportFile) {
  els.btnCarteiraImportar.addEventListener("click", () => els.cartImportFile.click());
  els.cartImportFile.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const totalAtivos = Array.isArray(parsed.ativos) ? parsed.ativos.length : 0;
      if (totalAtivos === 0) {
        showToast("Arquivo de backup sem ativos válidos.", "error");
        return;
      }
      const ok = await confirmarAcao({
        titulo: `Importar ${totalAtivos} ativos?`,
        mensagem: "Os ativos do backup serão mesclados na sua carteira atual.",
        textoConfirmar: "Importar",
      });
      if (!ok) return;
      const res = await apiRequest(`${API_CARTEIRA}/importar`, {
        method: "POST",
        body: JSON.stringify(parsed),
      });
      showToast(`Importado: ${res.criados} novos, ${res.atualizados} atualizados!`, "success");
      await carregarCarteira(true);
    } catch (err) {
      showToast(`Erro ao importar backup (${err.message})`, "error");
    }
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
let aporteUltimoCampo = "preco"; // "preco" | "total"

function formatarQtd(valor) {
  const n = Number(valor) || 0;
  if (Number.isInteger(n)) return String(n);
  return Number(n.toFixed(8)).toString();
}

function obterDolarCarteira() {
  const comDolar = state.carteiraAtivos.find((a) => Number(a.dolarBrl) > 0);
  return comDolar ? Number(comDolar.dolarBrl) : 5.7;
}

function popularSelectAtivosAporte(classe, idSelecionado) {
  if (!classe) {
    els.aporteAtivoId.disabled = true;
    els.aporteAtivoId.innerHTML = `<option value="" disabled selected>Selecione a classe primeiro...</option>`;
    els.aporteAtivoId.value = "";
    ativoSelecionadoAporte = null;
    atualizarModoNovoAtivoAporte();
    atualizarCabecalhoAporte();
    return;
  }

  const daClasse = state.carteiraAtivos
    .filter((a) => a.categoria === classe)
    .sort((a, b) => String(a.ticker).localeCompare(String(b.ticker)));

  els.aporteAtivoId.disabled = false;
  const placeholder = `<option value="" disabled ${!idSelecionado ? "selected" : ""}>Selecione o ativo...</option>`;
  const opcoesAtivos = daClasse
    .map((a) => `<option value="${a.id}">${a.ticker}${a.nome && a.nome !== a.ticker ? ` — ${a.nome}` : ""}</option>`)
    .join("");
  const opcaoNovo = `<option value="__NOVO__">+ Cadastrar novo ativo...</option>`;
  els.aporteAtivoId.innerHTML = placeholder + opcoesAtivos + opcaoNovo;

  if (idSelecionado) {
    els.aporteAtivoId.value = String(idSelecionado);
  } else {
    els.aporteAtivoId.value = "";
  }
  const ativo = idSelecionado
    ? state.carteiraAtivos.find((a) => String(a.id) === String(idSelecionado))
    : null;
  ativoSelecionadoAporte = ativo || null;
  atualizarModoNovoAtivoAporte();
  atualizarCabecalhoAporte();
}

function atualizarModoNovoAtivoAporte() {
  const isNovo = els.aporteAtivoId.value === "__NOVO__";
  if (els.aporteNovoTickerGroup) {
    els.aporteNovoTickerGroup.classList.toggle("hidden", !isNovo);
  }
  if (els.aporteNovoTicker) {
    els.aporteNovoTicker.required = isNovo;
    if (!isNovo) els.aporteNovoTicker.value = "";
  }
  if (isNovo) {
    els.aporteAtivoTipo.value = "COMPRA";
    syncSegButtons("aporte-ativo-tipo", "COMPRA");
    atualizarVisibilidadeAporte();
  }
}

function atualizarCabecalhoAporte() {
  if (els.aporteAtivoId.value === "__NOVO__") {
    els.modalAporteTitle.textContent = "Novo Ativo na Carteira";
    els.modalAporteSub.textContent = "Informe o código, quantidade e valor pago";
    return;
  }
  if (!ativoSelecionadoAporte) {
    els.modalAporteTitle.textContent = "Novo Lançamento";
    els.modalAporteSub.textContent = "Compra ou venda com cálculo automático de PM";
    return;
  }
  els.modalAporteTitle.textContent = `Novo Lançamento — ${ativoSelecionadoAporte.ticker}`;
  els.modalAporteSub.textContent = `Atual: ${formatarQtd(ativoSelecionadoAporte.quantidade)} un. • PM: ${formatarMoeda(ativoSelecionadoAporte.precoMedio)}`;
}

function syncSegButtons(targetId, val) {
  const group = document.querySelector(`.seg-toggle[data-seg-target="${targetId}"]`);
  if (!group) return;
  group.querySelectorAll(".seg-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.segVal === val);
  });
}

function abrirModalAporteAtivo(ativo) {
  const classeInicial = ativo ? ativo.categoria : "";
  if (els.aporteAtivoClasse) {
    els.aporteAtivoClasse.value = classeInicial;
  }
  popularSelectAtivosAporte(classeInicial, ativo ? ativo.id : null);
  els.aporteAtivoTipo.value = "COMPRA";
  els.aporteAtivoMoeda.value = classeInicial === "STOCKS_EUA" ? "USD" : "BRL";
  syncSegButtons("aporte-ativo-tipo", "COMPRA");
  syncSegButtons("aporte-ativo-moeda", els.aporteAtivoMoeda.value);
  if (els.aporteAtivoData) {
    els.aporteAtivoData.value = new Date().toISOString().slice(0, 10);
  }
  els.aporteAtivoQtd.value = "";
  els.aporteAtivoPreco.value = "";
  els.aporteAtivoTotal.value = "";
  aporteUltimoCampo = "preco";
  atualizarVisibilidadeAporte();
  atualizarPreviewNovoPm();
  els.modalAporteAtivo.classList.remove("hidden");
  setTimeout(() => (ativo ? els.aporteAtivoQtd.focus() : els.aporteAtivoClasse.focus()), 30);
}

function atualizarVisibilidadeAporte() {
  const tipo = els.aporteAtivoTipo.value || "COMPRA";
  const isVenda = tipo === "VENDA";
  const isProvento = tipo === "DIVIDENDO";
  const lblPreco = document.querySelector('label[for="aporte-ativo-preco"]');
  const lblTotal = document.querySelector('label[for="aporte-ativo-total"]');
  if (els.aporteQtdGroup) els.aporteQtdGroup.classList.toggle("hidden", isProvento);
  if (els.aportePrecoGroup) els.aportePrecoGroup.classList.toggle("hidden", isProvento);
  if (els.aporteAtivoQtd) els.aporteAtivoQtd.required = !isProvento;
  if (lblPreco) lblPreco.textContent = isVenda ? "Preço vendido (opcional)" : "Preço unitário";
  if (lblTotal) lblTotal.textContent = isProvento ? "Valor recebido" : (isVenda ? "Valor vendido (opcional)" : "Valor total");
}

function calcularValoresAporteBrl() {
  const qNova = Number(els.aporteAtivoQtd.value) || 0;
  const moeda = els.aporteAtivoMoeda.value || "BRL";
  const fator = moeda === "USD" ? obterDolarCarteira() : 1;
  const precoInput = els.aporteAtivoPreco.value !== "" ? Number(els.aporteAtivoPreco.value) : null;
  const totalInput = els.aporteAtivoTotal.value !== "" ? Number(els.aporteAtivoTotal.value) : null;

  let valorTotalBrl = 0;
  let precoUnitBrl = 0;
  if (aporteUltimoCampo === "total" && totalInput !== null && totalInput >= 0 && qNova > 0) {
    valorTotalBrl = totalInput * fator;
    precoUnitBrl = valorTotalBrl / qNova;
  } else if (precoInput !== null && precoInput >= 0 && qNova > 0) {
    precoUnitBrl = precoInput * fator;
    valorTotalBrl = precoUnitBrl * qNova;
  } else if (totalInput !== null && totalInput >= 0 && qNova > 0) {
    valorTotalBrl = totalInput * fator;
    precoUnitBrl = valorTotalBrl / qNova;
  }
  return { qNova, moeda, fator, valorTotalBrl, precoUnitBrl };
}

function atualizarPreviewNovoPm() {
  const isNovo = els.aporteAtivoId.value === "__NOVO__";
  const { qNova, moeda, fator, valorTotalBrl, precoUnitBrl } = calcularValoresAporteBrl();

  if (isNovo) {
    if (qNova <= 0 || (valorTotalBrl <= 0 && precoUnitBrl <= 0)) {
      els.aportePmPreview.classList.add("hidden");
      return;
    }
    els.aportePmPreview.classList.remove("hidden");
    const pmInicial = valorTotalBrl / qNova;
    const usdHint = moeda === "USD" ? ` (US$ a R$ ${fator.toFixed(2)})` : "";
    els.aportePmPreview.textContent = `Novo ativo: ${formatarQtd(qNova)} un. • PM inicial: ${formatarMoeda(pmInicial)} • Total: ${formatarMoeda(valorTotalBrl)}${usdHint}`;
    return;
  }

  if (!ativoSelecionadoAporte) {
    els.aportePmPreview.classList.add("hidden");
    return;
  }
  const tipo = els.aporteAtivoTipo.value || "COMPRA";
  if (tipo === "DIVIDENDO") {
    const valInput = Number(els.aporteAtivoTotal.value) || 0;
    const fatorUsd = (els.aporteAtivoMoeda.value || "BRL") === "USD" ? obterDolarCarteira() : 1;
    const valBrl = valInput * fatorUsd;
    if (valBrl <= 0) {
      els.aportePmPreview.classList.add("hidden");
      return;
    }
    els.aportePmPreview.classList.remove("hidden");
    els.aportePmPreview.textContent = `Provento em ${ativoSelecionadoAporte.ticker}: +${formatarMoeda(valBrl)} (não altera quantidade nem PM)`;
    return;
  }
  const qAtual = Number(ativoSelecionadoAporte.quantidade) || 0;
  const pmAtual = Number(ativoSelecionadoAporte.precoMedio) || 0;

  if (qNova <= 0) {
    els.aportePmPreview.classList.add("hidden");
    return;
  }

  if (tipo === "VENDA") {
    els.aportePmPreview.classList.remove("hidden");
    if (qNova > qAtual + 1e-8) {
      els.aportePmPreview.textContent = `Quantidade maior que a posição atual (${formatarQtd(qAtual)} un.).`;
      return;
    }
    const qRestante = Math.max(0, Math.round((qAtual - qNova) * 1e8) / 1e8);
    let resultadoTxt = "";
    if (valorTotalBrl > 0) {
      const custoVendido = qNova * pmAtual;
      const lucroRealizado = valorTotalBrl - custoVendido;
      const pctRealizado = custoVendido > 0 ? (lucroRealizado / custoVendido) * 100 : 0;
      const sinal = lucroRealizado >= 0 ? "+" : "";
      resultadoTxt = ` • Resultado: ${sinal}${formatarMoeda(lucroRealizado)} (${sinal}${pctRealizado.toFixed(1)}%)`;
    }
    const posTxt = qRestante === 0 ? "Posição zerada" : `Nova posição: ${formatarQtd(qRestante)} un. • PM mantido: ${formatarMoeda(pmAtual)}`;
    els.aportePmPreview.textContent = `${posTxt}${resultadoTxt}`;
    return;
  }

  if (valorTotalBrl <= 0 && precoUnitBrl <= 0) {
    els.aportePmPreview.classList.add("hidden");
    return;
  }

  els.aportePmPreview.classList.remove("hidden");
  const qTotal = Math.round((qAtual + qNova) * 1e8) / 1e8;
  const novoPm = (qAtual * pmAtual + valorTotalBrl) / qTotal;
  const usdHint = moeda === "USD" ? ` (US$ a R$ ${fator.toFixed(2)})` : "";
  els.aportePmPreview.textContent = `Novo total: ${formatarQtd(qTotal)} un. • Novo PM: ${formatarMoeda(novoPm)}${usdHint}`;
}

document.querySelectorAll(".seg-toggle").forEach((group) => {
  const targetId = group.dataset.segTarget;
  const hiddenInput = document.getElementById(targetId);
  group.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.segVal;
      if (hiddenInput) hiddenInput.value = val;
      syncSegButtons(targetId, val);
      atualizarVisibilidadeAporte();
      atualizarPreviewNovoPm();
    });
  });
});

if (els.aporteAtivoClasse) {
  els.aporteAtivoClasse.addEventListener("change", () => {
    const classe = els.aporteAtivoClasse.value;
    popularSelectAtivosAporte(classe, null);
    const moedaSug = classe === "STOCKS_EUA" ? "USD" : "BRL";
    els.aporteAtivoMoeda.value = moedaSug;
    syncSegButtons("aporte-ativo-moeda", moedaSug);
    atualizarPreviewNovoPm();
  });
}

els.aporteAtivoId.addEventListener("change", () => {
  const val = els.aporteAtivoId.value;
  ativoSelecionadoAporte = val && val !== "__NOVO__"
    ? state.carteiraAtivos.find((a) => String(a.id) === String(val)) || null
    : null;
  atualizarModoNovoAtivoAporte();
  atualizarCabecalhoAporte();
  atualizarPreviewNovoPm();
  if (val === "__NOVO__" && els.aporteNovoTicker) {
    setTimeout(() => els.aporteNovoTicker.focus(), 20);
  }
});

els.aporteAtivoQtd.addEventListener("input", () => {
  const q = Number(els.aporteAtivoQtd.value) || 0;
  if (q > 0) {
    if (aporteUltimoCampo === "total" && els.aporteAtivoTotal.value !== "") {
      els.aporteAtivoPreco.value = (Number(els.aporteAtivoTotal.value) / q).toFixed(4);
    } else if (aporteUltimoCampo === "preco" && els.aporteAtivoPreco.value !== "") {
      els.aporteAtivoTotal.value = (Number(els.aporteAtivoPreco.value) * q).toFixed(2);
    }
  }
  atualizarPreviewNovoPm();
});

els.aporteAtivoPreco.addEventListener("input", () => {
  aporteUltimoCampo = "preco";
  const q = Number(els.aporteAtivoQtd.value) || 0;
  const p = Number(els.aporteAtivoPreco.value);
  if (q > 0 && els.aporteAtivoPreco.value !== "" && Number.isFinite(p)) {
    els.aporteAtivoTotal.value = (p * q).toFixed(2);
  }
  atualizarPreviewNovoPm();
});

els.aporteAtivoTotal.addEventListener("input", () => {
  aporteUltimoCampo = "total";
  const q = Number(els.aporteAtivoQtd.value) || 0;
  const t = Number(els.aporteAtivoTotal.value);
  if (q > 0 && els.aporteAtivoTotal.value !== "" && Number.isFinite(t)) {
    els.aporteAtivoPreco.value = (t / q).toFixed(4);
  }
  atualizarPreviewNovoPm();
});

if (els.btnNovoLancamento) {
  els.btnNovoLancamento.addEventListener("click", () => abrirModalAporteAtivo(null));
}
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

if (els.btnCartToggleAll) {
  els.btnCartToggleAll.addEventListener("click", () => {
    const todasAbertas = METODOLOGIA_CARTEIRA.every((m) => state.cartClassesAbertas.has(m.key));
    if (todasAbertas) {
      state.cartClassesAbertas.clear();
    } else {
      METODOLOGIA_CARTEIRA.forEach((m) => state.cartClassesAbertas.add(m.key));
    }
    renderCarteira();
  });
}

if (els.cartSort) {
  els.cartSort.addEventListener("change", () => {
    state.cartSort = els.cartSort.value;
    renderCarteira();
  });
}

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
  const classe = els.aporteAtivoClasse ? els.aporteAtivoClasse.value : "";
  const id = els.aporteAtivoId.value;
  const isNovo = id === "__NOVO__";
  const tipo = isNovo ? "COMPRA" : (els.aporteAtivoTipo.value || "COMPRA");
  const isProvento = tipo === "DIVIDENDO";
  const dataOperacao = els.aporteAtivoData && els.aporteAtivoData.value ? els.aporteAtivoData.value : null;
  const { qNova, valorTotalBrl, precoUnitBrl } = calcularValoresAporteBrl();
  const fatorMoeda = (els.aporteAtivoMoeda.value || "BRL") === "USD" ? obterDolarCarteira() : 1;
  const valorProventoBrl = (Number(els.aporteAtivoTotal.value) || 0) * fatorMoeda;

  if (!classe) {
    showToast("Selecione a classe do ativo.", "error");
    return;
  }
  if (!id) {
    showToast("Selecione o ativo.", "error");
    return;
  }
  if (isProvento) {
    if (valorProventoBrl <= 0) {
      showToast("Informe o valor recebido do provento.", "error");
      return;
    }
  } else {
    if (qNova <= 0) {
      showToast("Informe uma quantidade válida.", "error");
      return;
    }
    if (tipo !== "VENDA" && valorTotalBrl <= 0 && precoUnitBrl <= 0) {
      showToast("Informe o preço unitário ou o valor total.", "error");
      return;
    }
  }

  try {
    if (isNovo) {
      const ticker = (els.aporteNovoTicker ? els.aporteNovoTicker.value : "").trim().toUpperCase();
      if (!ticker) {
        showToast("Informe o código do novo ativo.", "error");
        return;
      }
      const pmInicial = Math.round((valorTotalBrl / qNova) * 100) / 100;
      await apiRequest(API_CARTEIRA, {
        method: "POST",
        body: JSON.stringify({
          categoria: classe,
          ticker,
          nome: ticker,
          quantidade: qNova,
          precoMedio: pmInicial,
          acaoMeta: "VENDER",
        }),
      });
      showToast(`${ticker} adicionado à carteira!`, "success");
    } else {
      const payload = {
        tipo,
        quantidade: isProvento ? 0 : qNova,
        precoCompra: isProvento || tipo === "VENDA" ? 0 : precoUnitBrl,
        valorTotal: isProvento ? valorProventoBrl : (tipo === "VENDA" ? valorTotalBrl : valorTotalBrl),
        dataOperacao,
      };
      await apiRequest(`${API_CARTEIRA}/${id}/aporte`, { method: "POST", body: JSON.stringify(payload) });
      showToast(
        isProvento
          ? "Provento registrado no extrato!"
          : tipo === "VENDA"
          ? "Venda registrada e posição atualizada!"
          : "Lançamento registrado e preço médio recalculado!",
        "success"
      );
    }
    fecharModais();
    await carregarCarteira(true);
  } catch (err) {
    showToast(`Erro ao registrar lançamento (${err.message})`, "error");
  }
});

// ================= MODAL DE CONFIRMAÇÃO GLOBAL (DARK GRAPHITE) =================
let _confirmResolver = null;
function confirmarAcao({ titulo = "Confirmar exclusão", mensagem = "Esta ação não pode ser desfeita.", textoConfirmar = "Excluir" } = {}) {
  const modal = document.getElementById("modal-confirmar");
  const titleEl = document.getElementById("confirm-title");
  const msgEl = document.getElementById("confirm-message");
  const okBtn = document.getElementById("confirm-btn-ok");
  const cancelBtn = document.getElementById("confirm-btn-cancel");
  const closeBtn = document.getElementById("confirm-btn-close");
  if (!modal || !okBtn) return Promise.resolve(window.confirm(mensagem));

  titleEl.textContent = titulo;
  msgEl.textContent = mensagem;
  okBtn.textContent = textoConfirmar;
  modal.classList.remove("hidden");
  setTimeout(() => okBtn.focus(), 20);

  return new Promise((resolve) => {
    const finalizar = (resultado) => {
      modal.classList.add("hidden");
      okBtn.removeEventListener("click", onOk);
      cancelBtn.removeEventListener("click", onCancel);
      closeBtn.removeEventListener("click", onCancel);
      modal.removeEventListener("click", onBackdrop);
      document.removeEventListener("keydown", onKey);
      _confirmResolver = null;
      resolve(resultado);
    };
    const onOk = () => finalizar(true);
    const onCancel = () => finalizar(false);
    const onBackdrop = (e) => {
      if (e.target === modal) finalizar(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") finalizar(false);
    };
    _confirmResolver = finalizar;
    okBtn.addEventListener("click", onOk);
    cancelBtn.addEventListener("click", onCancel);
    closeBtn.addEventListener("click", onCancel);
    modal.addEventListener("click", onBackdrop);
    document.addEventListener("keydown", onKey);
  });
}

async function excluirAtivo(ativo) {
  const ok = await confirmarAcao({
    titulo: `Remover ${ativo.ticker}?`,
    mensagem: "O ativo será removido permanentemente da sua carteira.",
    textoConfirmar: "Remover",
  });
  if (!ok) return;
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
  const ok = await confirmarAcao({
    titulo: "Excluir lançamento?",
    mensagem: `"${item.descricao}" será removido das suas finanças.`,
    textoConfirmar: "Excluir",
  });
  if (!ok) return;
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
function hideBootSplash() {
  const splash = document.getElementById("app-boot-splash");
  if (!splash || splash.classList.contains("is-hidden")) return;
  splash.classList.add("is-hidden");
}

function aguardarWidgetsCriticos(containers, maxWaitMs = 1700) {
  const validos = (containers || []).filter(Boolean);
  if (!validos.length) {
    hideBootSplash();
    return;
  }
  let concluidos = 0;
  let finalizado = false;
  const terminar = () => {
    if (finalizado) return;
    finalizado = true;
    hideBootSplash();
  };
  const timer = setTimeout(terminar, maxWaitMs);
  validos.forEach((c) => {
    if (c.dataset.tvLoaded === "1") {
      concluidos += 1;
      if (concluidos >= validos.length) {
        clearTimeout(timer);
        terminar();
      }
      return;
    }
    c.addEventListener(
      "tv:loaded",
      () => {
        concluidos += 1;
        if (concluidos >= validos.length) {
          clearTimeout(timer);
          setTimeout(terminar, 120);
        }
      },
      { once: true }
    );
  });
}

function mountTradingViewWidget(container, scriptUrl, config) {
  if (!container) return;
  container.innerHTML = "";
  container.dataset.tvLoaded = "0";
  container.classList.remove("tv-ready");
  container.classList.add("tv-loading");

  const marcarPronto = () => {
    if (container.dataset.tvLoaded === "1") return;
    container.dataset.tvLoaded = "1";
    container.classList.remove("tv-loading");
    container.classList.add("tv-ready");
    container.dispatchEvent(new CustomEvent("tv:loaded"));
  };

  const wrap = document.createElement("div");
  wrap.className = "tradingview-widget-container";
  wrap.style.width = "100%";
  wrap.style.height = "100%";

  const inner = document.createElement("div");
  inner.className = "tradingview-widget-container__widget";
  inner.style.width = "100%";
  inner.style.height = "100%";

  const observer = new MutationObserver(() => {
    const iframe = wrap.querySelector("iframe");
    if (iframe) {
      observer.disconnect();
      iframe.addEventListener("load", marcarPronto, { once: true });
    }
  });
  observer.observe(wrap, { childList: true, subtree: true });
  setTimeout(() => {
    observer.disconnect();
    marcarPronto();
  }, 3200);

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
      headerFontSize: "small",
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
      dateRanges: ["1d|15", "1w|60", "1m|60", "12m|1D", "all|1W"],
    }
  );
}

function renderCardsNativosDashboard(mapa) {
  const configs = [
    { el: els.dashNativeDolar, sym: "FX_IDC:USDBRL", fmt: (v) => `R$ ${formatarNumeroBr(v, 4)}` },
    { el: els.dashNativeIbov, sym: "BMFBOVESPA:IBOV", fmt: (v) => `${Math.round(v).toLocaleString("pt-BR")} pts` },
    { el: els.dashNativeBtc, sym: "BINANCE:BTCUSDT", fmt: (v) => `US$ ${formatarNumeroBr(v, 2)}` },
  ];
  configs.forEach(({ el, sym, fmt }) => {
    if (!el) return;
    const q = mapa && mapa[sym];
    if (!q || q.preco == null) return;
    const priceEl = el.querySelector(".dash-native-price");
    const chgEl = el.querySelector(".dash-native-change");
    const pct = Number(q.variacaoPct) || 0;
    const pos = pct >= 0;
    const sinal = pos ? "+" : "";
    if (priceEl) priceEl.textContent = fmt(Number(q.preco));
    if (chgEl) {
      chgEl.textContent = `${sinal}${pct.toFixed(2)}%`;
      chgEl.className = `dash-native-change mono ${pos ? "positive" : "negative"}`;
    }
  });
}

async function carregarCardsNativosDashboard() {
  const cached = lerCache("dash_native_quotes");
  if (cached) renderCardsNativosDashboard(cached);
  try {
    const syms = "FX_IDC:USDBRL,BMFBOVESPA:IBOV,BINANCE:BTCUSDT";
    const mapa = await apiRequest(`/api/mercado/cotacoes?symbols=${encodeURIComponent(syms)}`);
    if (mapa && typeof mapa === "object") {
      salvarCache("dash_native_quotes", mapa);
      renderCardsNativosDashboard(mapa);
    }
  } catch {
  }
}

[els.dashNativeDolar, els.dashNativeIbov, els.dashNativeBtc].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener("click", () => {
    if (btn.dataset.symbol) renderMainChart(btn.dataset.symbol);
  });
});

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
        displayMode: "regular",
        colorTheme: "dark",
        locale: "br",
      }
    );
  }

  // 3 Cards Nativos Bold (Dólar, Ibovespa, Bitcoin — sem iframes pesados)
  carregarCardsNativosDashboard();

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
}

function renderMainChart(symbol) {
  state.chartSymbol = symbol;
  let label = symbol;
  document.querySelectorAll("#acoes-view .asset-tab").forEach((b) => {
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

document.querySelectorAll("#acoes-view .asset-tab").forEach((btn) => {
  btn.addEventListener("click", () => renderMainChart(btn.dataset.symbol));
});
document.querySelectorAll("[data-go-nav]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.goNav) aplicarNavegacao(btn.dataset.goNav);
  });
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
  if (state.activeNav === "acoes" || state.acoesInicializado) renderAcoesView(true);
  renderStockPicker();
}

function removerAcao(symbol) {
  state.acoes = state.acoes.filter((a) => a.symbol !== symbol);
  if (state.acaoAtivaSymbol === symbol) state.acaoAtivaSymbol = state.acoes.length > 0 ? state.acoes[0].symbol : null;
  salvarAcoesStorage();
  if (state.activeNav === "acoes" || state.acoesInicializado) renderAcoesView(true);
  renderStockPicker();
}

function renderAcoesView(force = false) {
  if (state.acoesInicializado && !force) return;
  const tem = state.acoes.length > 0;
  els.acoesEmptyState.classList.toggle("hidden", tem);
  els.acoesMiniGrid.classList.toggle("hidden", !tem);
  els.acoesMainPanel.classList.toggle("hidden", !tem);

  if (!tem) {
    state.acoesInicializado = false;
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
  state.acoesInicializado = true;
  if (!state.acaoAtivaSymbol) state.acaoAtivaSymbol = state.acoes[0].symbol;
  renderAcoesMiniGrid();
  renderAcoesTabs();
  renderAcoesMainChart(state.acaoAtivaSymbol);
}

const acoesCotacoesCache = {};

function categoriaParaLogoAcao(acao) {
  const sym = String(acao.symbol || "").toUpperCase();
  if (sym.startsWith("BMFBOVESPA:") || acao.categoria === "B3" || acao.categoria === "ETF") return "ACOES_BR";
  if (sym.startsWith("BINANCE:")) return "CRIPTO";
  return "STOCKS_EUA";
}

function formatarNumeroBr(val, casas = 2) {
  return Number(val || 0).toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

function atualizarCardCotacaoNativo(card, q) {
  if (!card || !q || q.preco == null) return;
  const priceEl = card.querySelector(".acao-native-price");
  const currEl = card.querySelector(".acao-native-curr");
  const chgEl = card.querySelector(".acao-native-change");
  const preco = Number(q.preco) || 0;
  const variacao = Number(q.variacao) || 0;
  const pct = Number(q.variacaoPct) || 0;
  const pos = variacao >= 0;
  const sinal = pos ? "+" : "";
  if (priceEl) priceEl.textContent = formatarNumeroBr(preco, 2);
  if (currEl) currEl.textContent = q.moeda || "BRL";
  if (chgEl) {
    chgEl.textContent = `${sinal}${formatarNumeroBr(variacao, 2)}  ${sinal}${pct.toFixed(2)}%`;
    chgEl.className = `acao-native-change mono ${pos ? "positive" : "negative"}`;
  }
}

async function carregarCotacoesAcoesNativas(lista) {
  if (!lista || !lista.length) return;
  const symbols = lista.map((a) => a.symbol).join(",");
  try {
    const mapa = await apiRequest(`/api/mercado/cotacoes?symbols=${encodeURIComponent(symbols)}`);
    if (mapa && typeof mapa === "object") {
      Object.entries(mapa).forEach(([sym, q]) => {
        acoesCotacoesCache[sym] = q;
      });
      salvarCache("acoes_cotacoes_nativas", acoesCotacoesCache);
      els.acoesMiniGrid.querySelectorAll(".acoes-quote-card").forEach((card) => {
        const q = acoesCotacoesCache[card.dataset.symbol];
        if (q) atualizarCardCotacaoNativo(card, q);
      });
    }
  } catch {
  }
}

function renderAcoesMiniGrid() {
  const cachedMap = lerCache("acoes_cotacoes_nativas");
  if (cachedMap && typeof cachedMap === "object") {
    Object.assign(acoesCotacoesCache, cachedMap);
  }
  const termo = state.activeNav === "acoes" ? state.busca.trim().toLowerCase() : "";
  const lista = state.acoes.filter((a) => !termo || a.ticker.toLowerCase().includes(termo) || a.nome.toLowerCase().includes(termo));
  els.acoesMiniGrid.innerHTML = "";

  lista.forEach((acao) => {
    const card = document.createElement("div");
    card.className = `acoes-quote-card acoes-native-card${acao.symbol === state.acaoAtivaSymbol ? " selected" : ""}`;
    card.dataset.symbol = acao.symbol;
    const catLogo = categoriaParaLogoAcao(acao);
    const logoUrl = resolverLogoTicker({ ticker: acao.ticker, categoria: catLogo });
    const sigla = String(acao.ticker || "AC").slice(0, 4).toUpperCase();
    const q = acoesCotacoesCache[acao.symbol];

    card.innerHTML = `
      <div class="acao-native-left">
        <div class="ativo-logo acao-native-logo">
          <span>${escapeHtml(sigla)}</span>
          ${logoUrl ? `<img src="${logoUrl}" alt="${escapeHtml(acao.ticker)}" loading="lazy" onerror="this.remove()" />` : ""}
        </div>
        <div class="acao-native-info">
          <strong class="acao-native-ticker">${escapeHtml(acao.ticker)}</strong>
          <span class="acao-native-name">${escapeHtml(acao.nome || acao.ticker)}</span>
        </div>
      </div>
      <div class="acao-native-right">
        <div class="acao-native-price-row">
          <strong class="acao-native-price mono">${q ? formatarNumeroBr(q.preco, 2) : "—"}</strong>
          <span class="acao-native-curr">${q ? escapeHtml(q.moeda || "BRL") : ""}</span>
        </div>
        <span class="acao-native-change mono">${q ? "" : "..."}</span>
      </div>
      <button class="acoes-quote-remove" type="button" title="Remover ação">✕</button>
    `;

    if (q) atualizarCardCotacaoNativo(card, q);

    card.addEventListener("click", (e) => {
      if (e.target.closest(".acoes-quote-remove")) return;
      renderAcoesMainChart(acao.symbol);
    });
    card.querySelector(".acoes-quote-remove").addEventListener("click", (e) => {
      e.stopPropagation();
      removerAcao(acao.symbol);
    });
    els.acoesMiniGrid.appendChild(card);
  });

  carregarCotacoesAcoesNativas(lista);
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
        [symbol.replace("BMFBOVESPA:", ""), `${symbol}|1M`],
        ["Ibovespa", "BMFBOVESPA:IBOV|1M"],
      ],
      chartOnly: false,
      width: "100%",
      height: "100%",
      locale: "br",
      colorTheme: "dark",
      autosize: true,
      headerFontSize: "small",
      fontFamily: "Inter, sans-serif",
      fontSize: "10",
      chartType: "line",
      lineWidth: 2,
      backgroundColor: "rgba(18, 19, 22, 1)",
      widgetFontColor: "rgba(228, 228, 231, 1)",
      dateRanges: ["1d|15", "1w|60", "1m|60", "12m|1D", "all|1W"],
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
  const ok = await confirmarAcao({
    titulo: `Excluir "${r.titulo}"?`,
    mensagem: "Esta rotina deixará de aparecer no painel e nos disparos automáticos.",
    textoConfirmar: "Excluir",
  });
  if (!ok) return;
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
  const ok = await confirmarAcao({
    titulo: "Remover item?",
    mensagem: `"${item.nome}" será removido da sua lista de compras.`,
    textoConfirmar: "Remover",
  });
  if (!ok) return;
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
  const ok = await confirmarAcao({
    titulo: "Excluir item?",
    mensagem: `"${item.nome}" será removido do Catálogo 2027.`,
    textoConfirmar: "Excluir",
  });
  if (!ok) return;
  try {
    await apiRequest(`${API_URL}/${item.id}`, { method: "DELETE" });
    await carregarItens();
  } catch (err) {
    showToast(`Erro (${err.message})`, "error");
  }
}

els.btnLimparCatalogo.addEventListener("click", async () => {
  const ok = await confirmarAcao({
    titulo: "Limpar Catálogo 2027?",
    mensagem: "Todos os itens cadastrados no catálogo serão apagados para começar a planilha limpa.",
    textoConfirmar: "Limpar tudo",
  });
  if (!ok) return;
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
  state.acoesInicializado = false;
  atualizarPerfilUI(user);
  aplicarPermissoesUI(user);
  setStatus("Online", "ok");
  carregarAcoesSalvas();
  carregarAporteMensalSalvo();
  els.authScreen.classList.add("hidden");
  els.appLayout.classList.remove("hidden");

  const destinoInicial = state.activeNav || "dashboard";
  aplicarNavegacao(destinoInicial);

  // Home não tem iframes pesados — libera imediatamente!
  if (destinoInicial === "acoes") {
    aguardarWidgetsCriticos([els.tvTickerTape, els.tvMainChart], 1400);
  } else {
    hideBootSplash();
  }

  // Pré-carrega dados secundários e pré-aquece Mercado Financeiro em segundo plano
  setTimeout(() => {
    if (temPermissao("acoes")) {
      initMercadoWidgets();
      if (!state.acoesInicializado) renderAcoesView(false);
    }
    if (temPermissao("carteira")) carregarCarteira(true);
    if (temPermissao("financas")) carregarFinancas();
    if (temPermissao("rotinas")) carregarRotinas();
    if (temPermissao("comparador")) carregarComparador();
    if (temPermissao("catalogo")) carregarItens();
    if (user && user.admin) carregarAdminUsuarios();
  }, 350);
}

function mostrarLogin() {
  state.usuario = null;
  els.appLayout.classList.add("hidden");
  els.authScreen.classList.remove("hidden");
  hideBootSplash();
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

// ================= MODO PRIVACIDADE + PWA =================
function aplicarModoPrivacidade(ativo) {
  document.body.classList.toggle("privacy-mode", Boolean(ativo));
  if (els.btnPrivacyToggle) els.btnPrivacyToggle.classList.toggle("active", Boolean(ativo));
  if (els.iconEyeOpen) els.iconEyeOpen.classList.toggle("hidden", Boolean(ativo));
  if (els.iconEyeClosed) els.iconEyeClosed.classList.toggle("hidden", !ativo);
}

try {
  aplicarModoPrivacidade(localStorage.getItem("nexus_k_privacy") === "1");
} catch {}

if (els.btnPrivacyToggle) {
  els.btnPrivacyToggle.addEventListener("click", () => {
    const novoEstado = !document.body.classList.contains("privacy-mode");
    aplicarModoPrivacidade(novoEstado);
    try { localStorage.setItem("nexus_k_privacy", novoEstado ? "1" : "0"); } catch {}
    showToast(novoEstado ? "Modo privacidade ativado." : "Valores visíveis novamente.", "info");
  });
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

verificarSessao();
