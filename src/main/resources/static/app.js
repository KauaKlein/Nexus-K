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
  { key: "catalogo", label: "Catálogo" },
];

const METODOLOGIA_CARTEIRA = [
  { key: "ACOES_BR", label: "Ações BR", metaPct: 50, cor: "#38BDF8" },
  { key: "TESOURO_CDI", label: "Tesouro / CDI", metaPct: 25, cor: "#10B981" },
  { key: "STOCKS_EUA", label: "Stocks EUA", metaPct: 15, cor: "#818CF8" },
  { key: "CRIPTO", label: "Cripto", metaPct: 8, cor: "#F59E0B" },
  { key: "FIIS", label: "FIIs", metaPct: 2, cor: "#2DD4BF" },
];

const DONUT_PALETTE = ["#38BDF8", "#10B981", "#818CF8", "#F59E0B", "#2DD4BF", "#60A5FA", "#A78BFA", "#34D399"];

const state = {
  usuario: null,
  authMode: "login",
  mercadoInicializado: false,
  chartSymbol: "BMFBOVESPA:IBOV",
  newsCategoria: "jogos",
  perfilTab: "conversas",
  chatContatoAtivo: null,
  socialUsuarios: [],
  socialConversas: [],
  noticiaEncaminhar: null,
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
  cartAtivosAbertos: new Set(),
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
  btnPerfilFoto: document.getElementById("btn-perfil-foto"),
  modalPerfilFoto: document.getElementById("modal-perfil-foto"),
  perfilFotoFile: document.getElementById("perfil-foto-file"),
  perfilFotoPreview: document.getElementById("perfil-foto-preview"),
  btnPerfilFotoRemover: document.getElementById("btn-perfil-foto-remover"),
  btnPerfilFotoSalvar: document.getElementById("btn-perfil-foto-salvar"),
  homeUserFirst: document.getElementById("home-user-first"),
  homeFeaturedGames: document.getElementById("home-featured-games"),
  // Perfil & Social
  perfilView: document.getElementById("perfil-view"),
  perfilBigAvatarBtn: document.getElementById("perfil-big-avatar-btn"),
  perfilViewNome: document.getElementById("perfil-view-nome"),
  perfilCntSeguindo: document.getElementById("perfil-cnt-seguindo"),
  perfilCntSeguidores: document.getElementById("perfil-cnt-seguidores"),
  perfilChatPanel: document.getElementById("perfil-chat-panel"),
  perfilPessoasPanel: document.getElementById("perfil-pessoas-panel"),
  btnChatNovaPessoa: document.getElementById("btn-chat-nova-pessoa"),
  chatContatosLista: document.getElementById("chat-contatos-lista"),
  chatActiveHead: document.getElementById("chat-active-head"),
  chatMensagensLista: document.getElementById("chat-mensagens-lista"),
  formChatMsg: document.getElementById("form-chat-msg"),
  chatMsgInput: document.getElementById("chat-msg-input"),
  socialBuscaInput: document.getElementById("social-busca-input"),
  socialUsuariosLista: document.getElementById("social-usuarios-lista"),
  dockPerfilBadge: document.getElementById("dock-perfil-badge"),
  modalEncaminhar: document.getElementById("modal-encaminhar"),
  encNoticiaPreview: document.getElementById("enc-noticia-preview"),
  encBuscaUsuario: document.getElementById("enc-busca-usuario"),
  encUsuariosLista: document.getElementById("enc-usuarios-lista"),
  encComentario: document.getElementById("enc-comentario"),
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
  dashCatalogoTotal: document.getElementById("dash-catalogo-total"),
  dashCatalogoSub: document.getElementById("dash-catalogo-sub"),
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
  inputNome: document.getElementById("input-nome"),
  inputSituacao: document.getElementById("input-situacao"),
  situacaoChegandoHint: document.getElementById("situacao-chegando-hint"),
  inputValorPago: document.getElementById("input-valor-pago"),
  inputValorVenda: document.getElementById("input-valor-venda"),
  groupValorVenda: document.getElementById("group-valor-venda"),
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
  if (nav === "perfil" || nav === "notas" || nav === "ia") return true;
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
    } else if (nav === "perfil" || nav === "notas") {
      btn.classList.remove("hidden");
    } else {
      btn.classList.toggle("hidden", !perms.includes(nav));
    }
  });
}

const tabFreshness = {
  noticias: 0,
  acoes: 0,
  carteira: 0,
  catalogo: 0,
  notas: 0,
  perfil: 0,
  admin: 0,
};

function aplicarNavegacao(nav) {
  if (!nav) return;
  let destino = nav;
  if (state.usuario && !temPermissao(destino)) {
    const firstAllowed = MODULOS_SISTEMA.find((m) => temPermissao(m.key));
    destino = firstAllowed ? firstAllowed.key : "dashboard";
  }

  state.activeNav = destino;
  document.querySelectorAll(".dock-btn[data-nav]").forEach((b) =>
    b.classList.toggle("active", b.dataset.nav === destino)
  );

  els.marketView.classList.toggle("hidden", destino !== "dashboard");
  els.acoesView.classList.toggle("hidden", destino !== "acoes");
  els.carteiraView.classList.toggle("hidden", destino !== "carteira");
  if (els.financasView) els.financasView.classList.toggle("hidden", true);
  if (els.rotinasView) els.rotinasView.classList.toggle("hidden", true);
  if (els.comparadorView) els.comparadorView.classList.toggle("hidden", true);
  if (els.perfilView) els.perfilView.classList.toggle("hidden", destino !== "perfil");
  const notasViewEl = document.getElementById("notas-view");
  if (notasViewEl) notasViewEl.classList.toggle("hidden", destino !== "notas");
  const iaViewEl = document.getElementById("ia-view");
  if (iaViewEl) iaViewEl.classList.toggle("hidden", destino !== "ia");
  const btnTopbarIa = document.getElementById("btn-topbar-ia");
  if (btnTopbarIa) btnTopbarIa.classList.toggle("active", destino === "ia");
  els.heroSection.classList.toggle("hidden", destino !== "catalogo");
  els.catalogSection.classList.toggle("hidden", destino !== "catalogo" || state.catSubtab === "biblioteca");
  els.adminView.classList.toggle("hidden", destino !== "admin");

  const agora = Date.now();
  if (destino === "dashboard") {
    if (agora - tabFreshness.noticias > 10 * 60 * 1000) {
      tabFreshness.noticias = agora;
      carregarNoticiasMercado(false);
    }
  } else if (destino === "acoes") {
    initMercadoWidgets();
    if (!state.acoesInicializado || agora - tabFreshness.acoes > 60 * 1000) {
      tabFreshness.acoes = agora;
      renderAcoesView(false);
    }
  } else if (destino === "carteira") {
    aplicarCarteiraSubtab(state.cartSubtab || "investimentos");
    renderCarteira();
    if (agora - tabFreshness.carteira > 90 * 1000) {
      tabFreshness.carteira = agora;
      carregarCarteira(true);
      carregarAssinaturas();
    }
  } else if (destino === "notas") {
    renderNotas();
    if (agora - tabFreshness.notas > 60 * 1000) {
      tabFreshness.notas = agora;
      carregarNotas();
    }
  } else if (destino === "catalogo") {
    aplicarCatalogoSubtab(state.catSubtab || "estoque");
    renderTudoCatalogo();
    if (agora - tabFreshness.catalogo > 120 * 1000) {
      tabFreshness.catalogo = agora;
      carregarItens();
      carregarBibliotecaJogos();
    }
  } else if (destino === "perfil") {
    if (agora - tabFreshness.perfil > 60 * 1000) {
      tabFreshness.perfil = agora;
      carregarPerfilSocial();
      carregarUsuariosSocial(els.socialBuscaInput ? els.socialBuscaInput.value : "");
    }
  } else if (destino === "admin") {
    if (agora - tabFreshness.admin > 60 * 1000) {
      tabFreshness.admin = agora;
      carregarAdminUsuarios();
    }
  } else if (destino === "ia") {
    if (typeof carregarConversasIa === "function") {
      carregarConversasIa();
    }
  }
}

document.querySelectorAll(".dock-btn[data-nav]").forEach((btn) => {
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

// ================= RESUMO DA HOME =================
function atualizarResumoDashboard() {
  const totais = calcularTotaisPorCategoria();
  const alertas = state.carteiraAtivos.filter((a) => a.precoTeto && Number(a.precoAtual) >= Number(a.precoTeto));

  if (els.dashCarteiraTotal) {
    els.dashCarteiraTotal.textContent = formatarMoeda(totais.total);
    const lucroPct = totais.investido > 0 ? ((totais.total - totais.investido) / totais.investido) * 100 : 0;
    els.dashCarteiraSub.textContent = `${state.carteiraAtivos.length} ativos • ${lucroPct >= 0 ? "+" : ""}${lucroPct.toFixed(1)}%`;
  }

  if (els.dashAlertasCount) {
    els.dashAlertasCount.textContent = String(alertas.length);
    els.dashAlertasCount.style.color = alertas.length > 0 ? "var(--gold)" : "#fff";
    els.dashAlertasSub.textContent = alertas.length > 0
      ? `Bateu meta: ${alertas.map((a) => a.ticker).join(", ")}`
      : "Nenhum ativo na meta de venda";
  }

  if (els.dashCatalogoTotal) {
    const estoque = (state.itens || []).filter((i) => !i.status);
    const totalEstoque = estoque.reduce((acc, i) => acc + (Number(i.valorPago) || 0), 0);
    els.dashCatalogoTotal.textContent = formatarMoeda(totalEstoque);
    els.dashCatalogoSub.textContent = `${estoque.length} ${estoque.length === 1 ? "item" : "itens"} em estoque`;
  }

  renderHomeFeaturedGames();
}

function renderHomeFeaturedGames() {
  if (!els.homeFeaturedGames) return;
  const estoque = (state.itens || []).filter((i) => !i.status);
  if (!estoque.length) {
    els.homeFeaturedGames.innerHTML = `<div class="cat-empty" style="grid-column:1/-1;">Nenhum jogo em estoque no Catálogo 2027 ainda.</div>`;
    return;
  }
  const destaque = [...estoque]
    .sort((a, b) => (Number(b.valorPago) || 0) - (Number(a.valorPago) || 0))
    .slice(0, 4);

  els.homeFeaturedGames.innerHTML = destaque
    .map((item) => {
      const capa = item.img ? resolverCapa(item.img) : null;
      const inicial = String(item.nome || "J").trim().slice(0, 2).toUpperCase();
      return `
        <button class="home-game-card" data-go-nav="catalogo" type="button">
          <div class="home-game-art">
            ${capa ? `<img src="${escapeHtml(capa.src)}" alt="" loading="lazy" onerror="this.remove()" />` : `<span class="home-game-monogram">${escapeHtml(inicial)}</span>`}
          </div>
          <div class="home-game-meta">
            <span class="home-game-tag">EM ESTOQUE</span>
            <strong class="home-game-title">${escapeHtml(item.nome)}</strong>
            <div class="home-game-foot">
              <span class="mono home-game-price kpi-value">${formatarMoeda(item.valorPago)}</span>
              <span class="home-game-go">Ver →</span>
            </div>
          </div>
        </button>
      `;
    })
    .join("");

  els.homeFeaturedGames.querySelectorAll("[data-go-nav]").forEach((btn) => {
    btn.addEventListener("click", () => aplicarNavegacao(btn.dataset.goNav));
  });
}

// ================= CARTEIRA DE INVESTIMENTOS (/api/carteira) =================
function criarSvgDataUri(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function resolverLogoTicker(ativo) {
  if (ativo.logoUrl && ativo.logoUrl.trim()) return ativo.logoUrl.trim();
  const clean = String(ativo.ticker || "").trim().toUpperCase().replace(/^.*:/, "").replace(".SA", "");
  const nomeUp = String(ativo.nome || "").toUpperCase();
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
  if (ativo.categoria === "TESOURO_CDI") {
    if (clean.includes("CAIXINHA") || nomeUp.includes("NUBANK") || nomeUp.includes("NUCEL")) {
      return criarSvgDataUri(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#820AD1"/><text x="32" y="42" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="800" font-size="28" letter-spacing="-1">nu</text></svg>`
      );
    }
    if (clean.includes("TESOURO") || clean.includes("SELIC") || nomeUp.includes("TESOURO") || nomeUp.includes("SELIC")) {
      return criarSvgDataUri(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#13294B"/><path d="M32 13L48 20V33C48 43 41 50 32 53C23 50 16 43 16 33V20L32 13Z" fill="none" stroke="#D4AF37" stroke-width="3"/><text x="32" y="38" text-anchor="middle" fill="#F4F5F7" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="800" font-size="15">TD</text></svg>`
      );
    }
    return criarSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#2A3B4C"/><text x="32" y="38" text-anchor="middle" fill="#CBD5E1" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="800" font-size="16">RF</text></svg>`
    );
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
    const aberto = state.cartAtivosAbertos.has(a.id);
    card.className = `ativo-card ativo-card-clean${bateuMeta ? " meta-atingida" : ""}${aberto ? " is-expanded" : ""}`;
    const posClass = lucroAtivo >= 0 ? "positive" : "negative";
    const sinalPct = varPct >= 0 ? "+" : "";
    const sinalVal = lucroAtivo >= 0 ? "+" : "";
    card.innerHTML = `
      <div class="ativo-clean-head" role="button" tabindex="0" aria-expanded="${aberto}" title="Clique para ver detalhes e ações">
        <div class="ativo-pro-id">
          <div class="ativo-logo ativo-pro-logo">
            ${logo ? `<img src="${escapeHtml(logo)}" alt="${escapeHtml(a.ticker)}" onerror="this.remove();" />` : ""}
            <span>${escapeHtml(iniciais)}</span>
          </div>
          <div class="ativo-pro-titles">
            <strong class="ativo-pro-ticker mono">${escapeHtml(a.ticker)}</strong>
            <span class="ativo-pro-name">${escapeHtml(a.nome || a.ticker)}</span>
          </div>
        </div>
        <div class="ativo-clean-right">
          <div class="ativo-pro-value-col">
            <strong class="ativo-pro-total mono ativo-total-val">${formatarMoeda(totalAtivo)}</strong>
            <span class="ativo-pro-pill mono ${posClass}">${sinalPct}${varPct.toFixed(1)}%</span>
          </div>
          <span class="ativo-clean-chevron" aria-hidden="true">▾</span>
        </div>
      </div>

      ${bateuMeta ? `
        <div class="ativo-meta-alert" style="margin-top:8px;">
          <span>🔔 META ATINGIDA (${formatarMoeda(a.precoTeto)})</span>
          <span>${escapeHtml(a.acaoMeta || "VENDER")}</span>
        </div>
      ` : ""}

      <div class="ativo-clean-drawer${aberto ? "" : " hidden"}">
        <div class="ativo-clean-stats">
          <div class="ativo-clean-stat">
            <span>Qtd</span>
            <strong class="mono">${formatarQtd(qtd)}</strong>
          </div>
          <div class="ativo-clean-stat">
            <span>PM</span>
            <strong class="mono">${formatarMoeda(pm)}</strong>
          </div>
          <div class="ativo-clean-stat">
            <span>${a.cotacaoAoVivo ? '<i class="live-mini-dot"></i>Atual' : "Atual"}</span>
            <strong class="mono">${formatarMoeda(atual)}</strong>
          </div>
          <div class="ativo-clean-stat">
            <span>Lucro</span>
            <strong class="mono ${posClass}">${sinalVal}${formatarMoeda(lucroAtivo)}</strong>
          </div>
        </div>

        ${temTeto ? `
          <div class="ativo-clean-teto">
            <span>Teto (${escapeHtml(a.acaoMeta || "VENDER")}): <strong class="mono">${formatarMoeda(a.precoTeto)}</strong> (${pctAteTeto.toFixed(0)}%)</span>
            <div class="cat-bar-track" style="height:4px;">
              <div class="cat-bar-fill" style="width:${pctAteTeto.toFixed(0)}%;background:${bateuMeta ? "var(--gold)" : "#38BDF8"};"></div>
            </div>
          </div>
        ` : ""}

        <div class="ativo-clean-actions">
          <button class="ativo-btn-launch btn-ativo-aporte" type="button">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Lançamento</span>
          </button>
          <div class="ativo-pro-icon-actions">
            <button class="ativo-icon-btn btn-ativo-edit" type="button" title="Editar ativo" aria-label="Editar">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
            </button>
            <button class="ativo-icon-btn danger btn-ativo-del" type="button" title="Remover ativo" aria-label="Remover">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                <path d="M10 11v6"></path>
                <path d="M14 11v6"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;

    const headEl = card.querySelector(".ativo-clean-head");
    const drawerEl = card.querySelector(".ativo-clean-drawer");
    const toggleCard = () => {
      const nowOpen = drawerEl.classList.toggle("hidden") === false;
      card.classList.toggle("is-expanded", nowOpen);
      headEl.setAttribute("aria-expanded", String(nowOpen));
      if (nowOpen) state.cartAtivosAbertos.add(a.id);
      else state.cartAtivosAbertos.delete(a.id);
    };
    headEl.addEventListener("click", toggleCard);
    headEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleCard(); }
    });
    card.querySelector(".btn-ativo-aporte").addEventListener("click", (e) => { e.stopPropagation(); abrirModalAporteAtivo(a); });
    card.querySelector(".btn-ativo-edit").addEventListener("click", (e) => { e.stopPropagation(); abrirModalAtivo(a); });
    card.querySelector(".btn-ativo-del").addEventListener("click", (e) => { e.stopPropagation(); excluirAtivo(a); });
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

// ================= UTILITÁRIO DE DATA =================
function formatarDataBr(isoDate) {
  if (!isoDate) return "—";
  const partes = String(isoDate).split("-");
  if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
  return String(isoDate);
}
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
      symbols: [[label || symbol, `${symbol}|1W`]],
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

  renderMarketAssetTabs();
  const symInicial = state.acoes && state.acoes.length > 0 ? state.acoes[0].symbol : state.chartSymbol;
  renderMainChart(symInicial);
}

function renderMarketAssetTabs() {
  const wrap = document.getElementById("market-asset-tabs");
  if (!wrap) return;
  const lista = Array.isArray(state.acoes) && state.acoes.length > 0
    ? state.acoes.map((a) => ({ symbol: a.symbol, label: a.ticker || a.nome || a.symbol }))
    : [{ symbol: "BMFBOVESPA:IBOV", label: "Ibovespa" }];

  wrap.innerHTML = "";
  lista.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `asset-tab${state.chartSymbol === item.symbol ? " active" : ""}`;
    btn.dataset.symbol = item.symbol;
    btn.textContent = item.label;
    btn.addEventListener("click", () => renderMainChart(item.symbol, item.label));
    wrap.appendChild(btn);
  });
}

function renderMainChart(symbol, customLabel) {
  state.chartSymbol = symbol;
  state.acaoAtivaSymbol = symbol;
  let label = customLabel || symbol;
  document.querySelectorAll("#acoes-view .asset-tab").forEach((b) => {
    const active = b.dataset.symbol === symbol;
    b.classList.toggle("active", active);
    if (active && !customLabel) label = b.textContent;
  });
  [els.dashNativeDolar, els.dashNativeIbov, els.dashNativeBtc].forEach((c) => {
    if (c) c.classList.toggle("selected", c.dataset.symbol === symbol);
  });
  if (els.acoesMiniGrid) {
    els.acoesMiniGrid.querySelectorAll(".acoes-quote-card").forEach((c) => {
      c.classList.toggle("selected", c.dataset.symbol === symbol);
    });
  }
  mountCleanOverviewChart(els.tvMainChart, symbol, label);
}

function formatarDataNoticia(pubDate) {
  if (!pubDate) return "";
  const d = new Date(pubDate);
  if (Number.isNaN(d.getTime())) return pubDate;
  return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function criarCardNoticiaEditorial(n, isJogos) {
  const fallbackGrad = isJogos
    ? "linear-gradient(135deg, #1d2233 0%, #12151e 100%)"
    : "linear-gradient(135deg, #182722 0%, #11151a 100%)";
  const card = document.createElement("article");
  card.className = "home-news-card";
  card.innerHTML = `
    <a class="home-news-cover" href="${escapeHtml(n.link || "#")}" target="_blank" rel="noopener noreferrer" style="background:${fallbackGrad};">
      ${n.imagem ? `<img src="${escapeHtml(n.imagem)}" alt="" loading="lazy" onerror="this.remove()" />` : ""}
      <span class="home-news-cat-tag">${escapeHtml(n.fonte || (isJogos ? "JOGOS" : "MERCADO"))}</span>
    </a>
    <div class="home-news-body">
      <div class="home-news-meta">
        <span>${isJogos ? "JOGOS" : "MERCADO"}</span>
        <span>${formatarDataNoticia(n.data)}</span>
      </div>
      <a class="home-news-title" href="${escapeHtml(n.link || "#")}" target="_blank" rel="noopener noreferrer">${escapeHtml(n.titulo)}</a>
      <div class="home-news-actions">
        <a class="home-news-read" href="${escapeHtml(n.link || "#")}" target="_blank" rel="noopener noreferrer">Ler matéria →</a>
        <button class="home-news-forward" type="button" title="Encaminhar notícia">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
          <span>Encaminhar</span>
        </button>
      </div>
    </div>
  `;
  card.querySelector(".home-news-forward").addEventListener("click", () => abrirModalEncaminhar(n));
  return card;
}

let heroNoticiaAtual = null;
function renderHeroNoticia(n) {
  const bg = document.getElementById("home-hero-bg");
  const badge = document.getElementById("home-hero-badge");
  const title = document.getElementById("home-hero-headline");
  const sub = document.getElementById("home-hero-sub");
  const readBtn = document.getElementById("home-hero-read");
  const fwdBtn = document.getElementById("home-hero-forward");
  if (!n || !title) return;
  heroNoticiaAtual = n;
  if (bg && n.imagem) {
    bg.style.backgroundImage = `url("${n.imagem.replace(/"/g, "")}")`;
  }
  if (badge) badge.textContent = `DESTAQUE • ${(n.fonte || "JOGOS").toUpperCase()}`;
  title.textContent = n.titulo || "Destaques de hoje";
  if (sub) sub.textContent = `${n.fonte || "Radar"} • ${formatarDataNoticia(n.data)}`;
  if (readBtn) {
    readBtn.href = n.link || "#";
    readBtn.classList.remove("hidden");
  }
  if (fwdBtn) {
    fwdBtn.classList.remove("hidden");
    fwdBtn.onclick = () => abrirModalEncaminhar(heroNoticiaAtual);
  }
}

const NEWS_PAGE_SIZE = 4;
let activeMarketNewsCat = "investimentos";
const newsPool = { jogos: [], investimentos: [], economia: [], negocios: [] };
const newsOffset = { jogos: 0, investimentos: 0, economia: 0, negocios: 0 };

function pegarLoteNoticias(lista, offset, qtd) {
  if (!Array.isArray(lista) || lista.length === 0) return [];
  const total = lista.length;
  const out = [];
  const count = Math.min(qtd, total);
  for (let i = 0; i < count; i++) {
    out.push(lista[(offset + i) % total]);
  }
  return out;
}

function renderNoticiasJogosHome(noticias) {
  const grid = document.getElementById("home-news-jogos");
  if (!grid) return;
  if (!Array.isArray(noticias) || noticias.length === 0) {
    grid.innerHTML = `<div class="cat-empty">Nenhuma notícia de jogos encontrada agora.</div>`;
    return;
  }
  newsPool.jogos = noticias;
  renderHeroNoticia(noticias[0]);
  const restante = noticias.length > 1 ? noticias.slice(1) : noticias;
  const lote = pegarLoteNoticias(restante, newsOffset.jogos, NEWS_PAGE_SIZE);
  grid.innerHTML = "";
  lote.forEach((n) => grid.appendChild(criarCardNoticiaEditorial(n, true)));
}

function renderNoticiasMercadoList(noticias, cat = activeMarketNewsCat) {
  if (!els.marketNewsList) return;
  if (cat !== activeMarketNewsCat) return;
  if (!Array.isArray(noticias) || noticias.length === 0) {
    els.marketNewsList.innerHTML = `<div class="cat-empty">Nenhuma notícia encontrada nesta categoria agora.</div>`;
    return;
  }
  newsPool[cat] = noticias;
  const lote = pegarLoteNoticias(noticias, newsOffset[cat] || 0, NEWS_PAGE_SIZE);
  els.marketNewsList.innerHTML = "";
  lote.forEach((n) => els.marketNewsList.appendChild(criarCardNoticiaEditorial(n, false)));
}

async function carregarNoticiasPorCategoria(cat, tentativa = 0) {
  const cacheKey = `noticias_v5_${cat}`;
  const cached = lerCache(cacheKey);
  const tinhaCache = Array.isArray(cached) && cached.length > 0;
  if (tinhaCache) {
    if (cat === "jogos") renderNoticiasJogosHome(cached);
    else renderNoticiasMercadoList(cached, cat);
  }
  try {
    const noticias = await apiRequest(`${API_MERCADO_NOTICIAS}?categoria=${encodeURIComponent(cat)}`);
    if (Array.isArray(noticias) && noticias.length > 0) {
      salvarCache(cacheKey, noticias.slice(0, 15));
      if (cat === "jogos") renderNoticiasJogosHome(noticias.slice(0, 15));
      else renderNoticiasMercadoList(noticias.slice(0, 15), cat);
      return;
    }
    throw new Error("Sem notícias retornadas");
  } catch {
    tabFreshness.noticias = 0;
    if (tentativa < 1) {
      setTimeout(() => carregarNoticiasPorCategoria(cat, tentativa + 1), 2200);
      return;
    }
    if (!tinhaCache) {
      const target = cat === "jogos" ? document.getElementById("home-news-jogos") : els.marketNewsList;
      if (target && (cat === "jogos" || cat === activeMarketNewsCat)) {
        target.innerHTML = `<div class="cat-empty">Não foi possível carregar agora. Clique em <strong>↻ Atualizar</strong> para tentar novamente.</div>`;
      }
    }
  }
}

function rotacionarNoticiasHome(cat) {
  const pool = newsPool[cat] || [];
  const base = cat === "jogos" && pool.length > 1 ? pool.slice(1) : pool;
  if (base.length <= NEWS_PAGE_SIZE) {
    carregarNoticiasPorCategoria(cat);
    return;
  }
  newsOffset[cat] = ((newsOffset[cat] || 0) + NEWS_PAGE_SIZE) % base.length;
  if (cat === "jogos") renderNoticiasJogosHome(pool);
  else renderNoticiasMercadoList(pool, cat);
  if (newsOffset[cat] === 0) {
    carregarNoticiasPorCategoria(cat);
  }
}

document.querySelectorAll(".home-news-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const cat = btn.dataset.marketCat || "investimentos";
    activeMarketNewsCat = cat;
    document.querySelectorAll(".home-news-tab").forEach((b) => b.classList.toggle("active", b === btn));
    if (newsPool[cat] && newsPool[cat].length > 0) {
      renderNoticiasMercadoList(newsPool[cat], cat);
    } else if (els.marketNewsList) {
      els.marketNewsList.innerHTML = `<div class="cat-empty">Carregando notícias de ${escapeHtml(btn.textContent)}...</div>`;
    }
    carregarNoticiasPorCategoria(cat);
  });
});

// Atualiza notícias automaticamente a cada 1 hora
setInterval(() => {
  if (state.usuario) carregarNoticiasMercado();
}, 60 * 60 * 1000);

async function carregarNoticiasMercado() {
  await Promise.all([
    carregarNoticiasPorCategoria("jogos"),
    carregarNoticiasPorCategoria(activeMarketNewsCat),
  ]);
}

document.querySelectorAll("#acoes-view .asset-tab").forEach((btn) => {
  btn.addEventListener("click", () => renderMainChart(btn.dataset.symbol));
});
document.querySelectorAll("[data-go-nav]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.goNav) aplicarNavegacao(btn.dataset.goNav);
  });
});
const btnReloadJogos = document.getElementById("btn-reload-news-jogos");
if (btnReloadJogos) btnReloadJogos.addEventListener("click", () => rotacionarNoticiasHome("jogos"));
if (els.btnReloadNews) els.btnReloadNews.addEventListener("click", () => rotacionarNoticiasHome(activeMarketNewsCat));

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
  { symbol: "BINANCE:BTCUSDT", ticker: "BTC", nome: "Bitcoin", categoria: "CRIPTO" },
  { symbol: "BINANCE:ETHUSDT", ticker: "ETH", nome: "Ethereum", categoria: "CRIPTO" },
  { symbol: "BINANCE:SOLUSDT", ticker: "SOL", nome: "Solana", categoria: "CRIPTO" },
  { symbol: "BINANCE:BNBUSDT", ticker: "BNB", nome: "BNB", categoria: "CRIPTO" },
  { symbol: "BINANCE:XRPUSDT", ticker: "XRP", nome: "XRP", categoria: "CRIPTO" },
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
  if (els.acoesEmptyState) els.acoesEmptyState.classList.toggle("hidden", tem);
  if (els.acoesMiniGrid) els.acoesMiniGrid.classList.toggle("hidden", !tem);

  if (!tem) {
    state.acoesInicializado = false;
    if (els.acoesEmptySuggestions) {
      els.acoesEmptySuggestions.innerHTML = "";
      CATALOGO_ACOES.slice(0, 6).forEach((s) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stock-chip-btn";
        btn.textContent = `+ ${s.ticker}`;
        btn.addEventListener("click", () => adicionarAcao(s));
        els.acoesEmptySuggestions.appendChild(btn);
      });
    }
    return;
  }
  state.acoesInicializado = true;
  renderAcoesMiniGrid();
  renderMarketAssetTabs();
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
  const acao = state.acoes.find((a) => a.symbol === symbol);
  renderMainChart(symbol, acao ? `${acao.ticker} — ${acao.nome}` : symbol);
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
  let categoria = "B3";
  if (raw.includes(":")) {
    ticker = raw.split(":")[1] || raw;
  } else if (ex === "BINANCE") {
    const cleanCripto = raw.replace("USDT", "").replace("USD", "");
    ticker = cleanCripto;
    symbol = `BINANCE:${cleanCripto}USDT`;
    categoria = "CRIPTO";
  } else if (ex === "NASDAQ") {
    symbol = `NASDAQ:${raw}`;
    categoria = "EUA";
  } else {
    symbol = `BMFBOVESPA:${raw}`;
    categoria = "B3";
  }
  const nomePadrao = categoria === "CRIPTO" ? "Criptomoeda" : categoria === "EUA" ? "Stock EUA" : "Ação BR";
  adicionarAcao({ symbol, ticker, nome: nomePadrao, categoria });
  els.acaoCustomTicker.value = "";
});

// ================= CATÁLOGO (/api/jogos) =================
function resolverSituacaoItem(item) {
  const raw = String(item && item.situacao ? item.situacao : "").trim().toUpperCase();
  if (raw === "VENDIDO" || raw === "CHEGANDO" || raw === "ESTOQUE") return raw;
  return item && item.status ? "VENDIDO" : "ESTOQUE";
}

function rotuloSituacaoItem(sit) {
  if (sit === "VENDIDO") return "Vendido";
  if (sit === "CHEGANDO") return "Está chegando";
  return "Em estoque";
}

function classeSituacaoItem(sit) {
  if (sit === "VENDIDO") return "sold";
  if (sit === "CHEGANDO") return "incoming";
  return "stock";
}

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
  atualizarResumoDashboard();
}

function renderTudoCatalogo() {
  // Itens marcados como "CHEGANDO" ficam FORA da contabilidade até irem para Estoque ou Vendido
  const chegando = state.itens.filter((i) => resolverSituacaoItem(i) === "CHEGANDO");
  const contabeis = state.itens.filter((i) => resolverSituacaoItem(i) !== "CHEGANDO");
  const vendidos = contabeis.filter((i) => resolverSituacaoItem(i) === "VENDIDO");
  const estoque = contabeis.filter((i) => resolverSituacaoItem(i) === "ESTOQUE");

  const totalPago = contabeis.reduce((acc, i) => acc + (Number(i.valorPago) || 0), 0);
  const faturamento = vendidos.reduce((acc, i) => acc + (Number(i.valorVenda) || 0), 0);
  const lucroTotal = vendidos
    .filter((i) => i.valorVenda != null && i.valorVenda !== "")
    .reduce((acc, i) => acc + ((Number(i.valorVenda) || 0) - (Number(i.valorPago) || 0)), 0);
  const faltaRecuperar = Math.max(0, totalPago - faturamento);
  const pctRecuperado = totalPago > 0 ? Math.min(100, (faturamento / totalPago) * 100) : 0;
  const margemMedia = faturamento > 0 ? (lucroTotal / faturamento) * 100 : 0;

  els.recoveryFill.style.width = `${pctRecuperado.toFixed(1)}%`;
  els.statRecoveryPct.textContent = `${pctRecuperado.toFixed(1)}%`;
  els.statRecoverySub.textContent = faltaRecuperar > 0 ? `Falta recuperar ${formatarMoeda(faltaRecuperar)}` : "100% recuperado!";
  els.statTotalJogosSub.textContent = `${contabeis.length} contabilizados • ${estoque.length} em estoque${chegando.length > 0 ? ` • ${chegando.length} chegando` : ""}`;
  els.statSoldSub.textContent = `${vendidos.length} vendas concluídas`;
  els.statFaltaSub.textContent = `Margem média de ${margemMedia.toFixed(1)}%`;
  els.statTotalPreco.textContent = formatarMoeda(totalPago);
  els.statTotalVenda.textContent = formatarMoeda(faturamento);
  els.statLucro.textContent = formatarMoeda(lucroTotal);
  els.statLucro.className = `kpi-value mono ${lucroTotal >= 0 ? "positive" : "negative"}`;

  const termo = state.activeNav === "catalogo" ? state.busca.trim().toLowerCase() : "";
  const lista = state.itens.filter((item) => {
    const sit = resolverSituacaoItem(item);
    if (state.filtroTab === "estoque" && sit !== "ESTOQUE") return false;
    if (state.filtroTab === "chegando" && sit !== "CHEGANDO") return false;
    if (state.filtroTab === "vendidos" && sit !== "VENDIDO") return false;
    if (!termo) return true;
    return String(item.nome ?? "").toLowerCase().includes(termo);
  });

  els.tableCount.textContent = `${lista.length} item(ns)`;
  els.emptyState.classList.toggle("hidden", lista.length > 0);
  els.cardsGrid.classList.toggle("hidden", lista.length === 0 || state.viewMode !== "grid");
  els.tableWrapper.classList.toggle("hidden", lista.length === 0 || state.viewMode !== "table");

  if (state.viewMode === "grid") {
    els.cardsGrid.innerHTML = "";
    lista.forEach((item) => {
      const vp = Number(item.valorPago) || 0;
      const vv = Number(item.valorVenda) || 0;
      const temVenda = vv > 0;
      const lucro = temVenda ? vv - vp : null;
      const sit = resolverSituacaoItem(item);
      const capa = item.img ? resolverCapa(String(item.img).trim()) : null;
      const card = document.createElement("article");
      card.className = `game-card game-card-pro${capa ? "" : " no-cover"}${sit === "CHEGANDO" ? " is-incoming" : ""}`;
      card.innerHTML = `
        ${capa ? `
          <div class="game-card-cover game-card-cover-clean">
            <img class="${capa.portrait ? "portrait-cover" : ""}" src="${escapeHtml(capa.src)}" alt="" loading="lazy" onerror="this.parentElement.remove()" />
          </div>
        ` : ""}
        <div class="game-card-body">
          <div class="game-pro-top">
            <h4 class="game-card-title">${escapeHtml(item.nome)}</h4>
            <button class="game-status-pill ${classeSituacaoItem(sit)}" type="button" title="Clique para mudar situação">
              ${rotuloSituacaoItem(sit)}
            </button>
          </div>
          <div class="game-pro-metrics">
            <div>
              <span>Pago</span>
              <strong class="mono game-card-price">${formatarMoeda(vp)}</strong>
            </div>
            <div>
              <span>Venda</span>
              <strong class="mono game-card-price">${temVenda ? formatarMoeda(vv) : "—"}</strong>
            </div>
          </div>
          <div class="game-pro-footer">
            ${sit === "CHEGANDO"
              ? `<span class="game-profit-muted game-incoming-note">Fora da contabilidade</span>`
              : temVenda
                ? `<span class="game-profit-badge mono ${lucro >= 0 ? "positive" : "negative"}">${lucro > 0 ? "+" : ""}${formatarMoeda(lucro)}</span>`
                : `<span class="game-profit-muted">Aguardando venda</span>`}
            <div class="ativo-pro-icon-actions">
              <button class="ativo-icon-btn btn-edit" type="button" title="Editar item" aria-label="Editar">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 20h9"></path>
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                </svg>
              </button>
              <button class="ativo-icon-btn danger btn-delete" type="button" title="Excluir item" aria-label="Excluir">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                  <path d="M10 11v6"></path>
                  <path d="M14 11v6"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      `;
      card.querySelector(".game-status-pill").addEventListener("click", () => {
        const prox = sit === "CHEGANDO" ? "ESTOQUE" : sit === "ESTOQUE" ? "VENDIDO" : "ESTOQUE";
        alterarSituacaoItem(item, prox);
      });
      card.querySelector(".btn-edit").addEventListener("click", () => abrirEdicao(item));
      card.querySelector(".btn-delete").addEventListener("click", () => excluirItem(item));
      els.cardsGrid.appendChild(card);
    });
  } else {
    els.jogosBody.innerHTML = "";
    lista.forEach((item) => {
      const vp = Number(item.valorPago) || 0;
      const temVenda = item.valorVenda != null && item.valorVenda !== "" && Number(item.valorVenda) > 0;
      const vv = temVenda ? Number(item.valorVenda) : null;
      const lucro = temVenda ? vv - vp : null;
      const sit = resolverSituacaoItem(item);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="col-nome">${escapeHtml(item.nome)}</td>
        <td class="col-money mono">${formatarMoeda(vp)}</td>
        <td class="col-money mono">${temVenda ? formatarMoeda(vv) : "—"}</td>
        <td class="col-money">${sit === "CHEGANDO" ? '<span class="game-profit-muted">Fora</span>' : temVenda ? `<span class="profit-pill mono ${lucro >= 0 ? "positive" : "negative"}">${formatarMoeda(lucro)}</span>` : "—"}</td>
        <td class="col-status">
          <select class="table-situacao-select ${classeSituacaoItem(sit)}" aria-label="Situação">
            <option value="ESTOQUE"${sit === "ESTOQUE" ? " selected" : ""}>Em estoque</option>
            <option value="CHEGANDO"${sit === "CHEGANDO" ? " selected" : ""}>Está chegando</option>
            <option value="VENDIDO"${sit === "VENDIDO" ? " selected" : ""}>Vendido</option>
          </select>
        </td>
        <td class="col-actions"><div class="actions-cell"><button class="btn-mini btn-edit" type="button">Editar</button><button class="btn-mini danger btn-delete" type="button">✕</button></div></td>
      `;
      tr.querySelector(".table-situacao-select").addEventListener("change", (e) => alterarSituacaoItem(item, e.target.value));
      tr.querySelector(".btn-edit").addEventListener("click", () => abrirEdicao(item));
      tr.querySelector(".btn-delete").addEventListener("click", () => excluirItem(item));
      els.jogosBody.appendChild(tr);
    });
  }
}

function atualizarCamposModalSituacao() {
  if (!els.inputSituacao) return;
  const sit = els.inputSituacao.value;
  if (els.groupValorVenda) {
    els.groupValorVenda.classList.toggle("hidden", sit !== "VENDIDO");
  }
  if (els.situacaoChegandoHint) {
    els.situacaoChegandoHint.classList.toggle("hidden", sit !== "CHEGANDO");
  }
}

function abrirCriacao() {
  els.modalJogoTitle.textContent = "Novo Item";
  els.inputId.value = "";
  els.inputNome.value = "";
  els.inputValorPago.value = "";
  els.inputValorVenda.value = "";
  if (els.inputSituacao) els.inputSituacao.value = "ESTOQUE";
  els.inputImg.value = "";
  atualizarCamposModalSituacao();
  els.modalJogo.classList.remove("hidden");
}

function abrirEdicao(item) {
  els.modalJogoTitle.textContent = "Editar Item";
  els.inputId.value = item.id ?? "";
  els.inputNome.value = item.nome ?? "";
  els.inputValorPago.value = item.valorPago ?? "";
  els.inputValorVenda.value = item.valorVenda ?? "";
  if (els.inputSituacao) els.inputSituacao.value = resolverSituacaoItem(item);
  els.inputImg.value = item.img ?? "";
  atualizarCamposModalSituacao();
  els.modalJogo.classList.remove("hidden");
}

async function alterarSituacaoItem(item, novaSituacao) {
  try {
    await apiRequest(`${API_URL}/${item.id}`, {
      method: "PUT",
      body: JSON.stringify({ ...item, situacao: novaSituacao, status: novaSituacao === "VENDIDO" }),
    });
    await carregarItens();
  } catch (err) {
    showToast(`Erro (${err.message})`, "error");
  }
}

async function excluirItem(item) {
  const ok = await confirmarAcao({
    titulo: "Excluir item?",
    mensagem: `"${item.nome}" será removido do Catálogo.`,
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
    titulo: "Limpar Catálogo?",
    mensagem: "Todos os itens cadastrados no catálogo serão apagados.",
    textoConfirmar: "Limpar tudo",
  });
  if (!ok) return;
  try {
    await apiRequest(`${API_URL}/limpar`, { method: "DELETE" });
    showToast("Catálogo limpo com sucesso.", "success");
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
if (els.inputSituacao) {
  els.inputSituacao.addEventListener("change", atualizarCamposModalSituacao);
}
els.formJogo.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = els.inputId.value.trim();
  const sit = els.inputSituacao ? els.inputSituacao.value : "ESTOQUE";
  const rawVenda = els.inputValorVenda.value.trim();
  const payload = {
    nome: els.inputNome.value.trim(),
    valorPago: Number(els.inputValorPago.value),
    valorVenda: sit === "VENDIDO" && rawVenda !== "" ? Number(rawVenda) : null,
    situacao: sit,
    status: sit === "VENDIDO",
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

// ================= MODAIS, PERFIL & AUTENTICAÇÃO =================
function fecharModais() {
  const extras = [
    document.getElementById("modal-bib-jogo"),
    document.getElementById("modal-bib-sorteio"),
    document.getElementById("modal-assinatura"),
    document.getElementById("modal-nota"),
    document.getElementById("modal-ia-print"),
  ];
  [els.modalJogo, els.modalAcao, els.modalAdminUsuario, els.modalAtivo, els.modalAporteAtivo, els.modalMetaPatrimonio, els.modalPerfilFoto, els.modalEncaminhar, ...extras].forEach((m) => m && m.classList.add("hidden"));
}

document.querySelectorAll("[data-close-modal]").forEach((b) => b.addEventListener("click", fecharModais));
[els.modalJogo, els.modalAcao, els.modalAdminUsuario, els.modalAtivo, els.modalAporteAtivo, els.modalMetaPatrimonio, els.modalPerfilFoto, els.modalEncaminhar, document.getElementById("modal-bib-jogo"), document.getElementById("modal-bib-sorteio"), document.getElementById("modal-assinatura"), document.getElementById("modal-nota"), document.getElementById("modal-ia-print")].forEach((m) => {
  if (m) m.addEventListener("click", (e) => { if (e.target === m) fecharModais(); });
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharModais(); });

if (els.btnRecarregar) {
  els.btnRecarregar.addEventListener("click", () => {
    if (temPermissao("carteira")) carregarCarteira(true);
    if (temPermissao("catalogo")) carregarItens();
    if (state.usuario && state.usuario.admin) carregarAdminUsuarios();
    showToast("Dados atualizados!", "success");
  });
}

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
  const nome = user.nome || user.email || "Usuário";
  els.profileName.textContent = nome;
  const iniciais = nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "NK";
  if (user.fotoUrl && user.fotoUrl.trim()) {
    els.profileAvatar.innerHTML = `<img src="${escapeHtml(user.fotoUrl)}" alt="${escapeHtml(nome)}" class="profile-avatar-img" />`;
  } else {
    els.profileAvatar.textContent = iniciais;
  }
  if (els.homeUserFirst) {
    els.homeUserFirst.textContent = nome.split(" ")[0] || "Kauã";
  }
}

// Upload de foto de perfil (redimensiona para 160x160 leve)
let perfilFotoPendente = "";

function renderPreviewFotoPerfil(url) {
  if (!els.perfilFotoPreview) return;
  const nome = (state.usuario && (state.usuario.nome || state.usuario.email)) || "NK";
  const iniciais = nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "NK";
  if (url && url.trim()) {
    els.perfilFotoPreview.innerHTML = `<img src="${escapeHtml(url)}" alt="Preview" />`;
  } else {
    els.perfilFotoPreview.innerHTML = `<span>${escapeHtml(iniciais)}</span>`;
  }
}

function abrirModalPerfilFoto() {
  perfilFotoPendente = (state.usuario && state.usuario.fotoUrl) || "";
  renderPreviewFotoPerfil(perfilFotoPendente);
  if (els.modalPerfilFoto) els.modalPerfilFoto.classList.remove("hidden");
}

if (els.btnPerfilFoto) {
  els.btnPerfilFoto.addEventListener("click", () => {
    aplicarNavegacao("perfil");
  });
}

if (els.perfilFotoFile) {
  els.perfilFotoFile.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        perfilFotoPendente = canvas.toDataURL("image/jpeg", 0.85);
        renderPreviewFotoPerfil(perfilFotoPendente);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

if (els.btnPerfilFotoSalvar) {
  els.btnPerfilFotoSalvar.addEventListener("click", async () => {
    try {
      const updated = await apiRequest(`${API_AUTH}/perfil/foto`, {
        method: "PUT",
        body: JSON.stringify({ fotoUrl: perfilFotoPendente }),
      });
      state.usuario = updated;
      atualizarPerfilUI(updated);
      fecharModais();
      showToast("Foto de perfil atualizada!", "success");
    } catch (err) {
      showToast(`Erro ao salvar foto (${err.message})`, "error");
    }
  });
}

if (els.btnPerfilFotoRemover) {
  els.btnPerfilFotoRemover.addEventListener("click", async () => {
    try {
      const updated = await apiRequest(`${API_AUTH}/perfil/foto`, {
        method: "PUT",
        body: JSON.stringify({ fotoUrl: "" }),
      });
      state.usuario = updated;
      perfilFotoPendente = "";
      atualizarPerfilUI(updated);
      fecharModais();
      showToast("Foto de perfil removida.", "info");
    } catch (err) {
      showToast(`Erro ao remover foto (${err.message})`, "error");
    }
  });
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
  hideBootSplash();

  // Carrega apenas o sino de notificações em segundo plano (sem sobrecarregar com TradingView/Carteira/Catálogo)
  setTimeout(() => {
    carregarPerfilSocial();
  }, 500);
}

function mostrarLogin() {
  state.usuario = null;
  Object.keys(tabFreshness).forEach((k) => { tabFreshness[k] = 0; });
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

// ================= PWA (Modo Privacidade removido) =================
document.body.classList.remove("privacy-mode");
try { localStorage.removeItem("nexus_k_privacy"); } catch {}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

// ================= PERFIL SOCIAL, SEGUIDORES, CHAT & ENCAMINHAR =================
const API_SOCIAL = "/api/social";

function renderAvatarHtml(nome, fotoUrl) {
  const n = nome || "NK";
  const iniciais = n.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "NK";
  if (fotoUrl && fotoUrl.trim()) {
    return `<img src="${escapeHtml(fotoUrl)}" alt="${escapeHtml(n)}" class="profile-avatar-img" />`;
  }
  return `<span>${escapeHtml(iniciais)}</span>`;
}

function atualizarBadgeNaoLidas(qtd) {
  const n = Number(qtd) || 0;
  const txt = n > 99 ? "99+" : String(n);
  if (els.dockPerfilBadge) {
    els.dockPerfilBadge.textContent = txt;
    els.dockPerfilBadge.classList.toggle("hidden", n <= 0);
  }
  const topBadge = document.getElementById("topbar-notif-badge");
  const topBtn = document.getElementById("btn-notificacoes");
  if (topBadge) {
    topBadge.textContent = txt;
    topBadge.classList.toggle("hidden", n <= 0);
  }
  if (topBtn) {
    topBtn.classList.toggle("has-unread", n > 0);
  }
}

const fchatDrawer = document.getElementById("floating-chat-drawer");
const fchatListView = document.getElementById("fchat-list-view");
const fchatThreadView = document.getElementById("fchat-thread-view");
const fchatBtnBack = document.getElementById("fchat-btn-back");
const fchatBtnClose = document.getElementById("fchat-btn-close");
const fchatTitleWrap = document.getElementById("fchat-title-wrap");
const dockBtnChat = document.getElementById("dock-btn-chat");
const btnNotificacoes = document.getElementById("btn-notificacoes");
const btnPerfilTrocarFoto = document.getElementById("btn-perfil-trocar-foto");

function abrirFloatingChat(contato = null) {
  if (!fchatDrawer) return;
  fchatDrawer.classList.remove("hidden");
  if (dockBtnChat) dockBtnChat.classList.add("chat-open");
  if (contato) {
    abrirConversaCom(contato);
  } else {
    mostrarListaFloatingChat();
    carregarConversasSocial();
  }
}

function fecharFloatingChat() {
  if (!fchatDrawer) return;
  fchatDrawer.classList.add("hidden");
  if (dockBtnChat) dockBtnChat.classList.remove("chat-open");
}

function mostrarListaFloatingChat() {
  state.chatContatoAtivo = null;
  if (fchatListView) fchatListView.classList.remove("hidden");
  if (fchatThreadView) fchatThreadView.classList.add("hidden");
  if (fchatBtnBack) fchatBtnBack.classList.add("hidden");
  if (fchatTitleWrap) fchatTitleWrap.innerHTML = `<strong>Chat</strong>`;
  renderConversasSocial();
}

if (dockBtnChat) {
  dockBtnChat.addEventListener("click", () => {
    if (fchatDrawer && !fchatDrawer.classList.contains("hidden")) {
      fecharFloatingChat();
    } else {
      abrirFloatingChat(null);
    }
  });
}

if (btnNotificacoes) {
  btnNotificacoes.addEventListener("click", async () => {
    await carregarConversasSocial();
    const naoLida = state.socialConversas.find((c) => Number(c.naoLidas) > 0);
    abrirFloatingChat(naoLida || null);
  });
}

if (fchatBtnClose) fchatBtnClose.addEventListener("click", fecharFloatingChat);
if (fchatBtnBack) fchatBtnBack.addEventListener("click", mostrarListaFloatingChat);
if (btnPerfilTrocarFoto) {
  btnPerfilTrocarFoto.addEventListener("click", () => abrirModalPerfilFoto());
}

// Poll silencioso a cada 30s (apenas quando a aba está visível) para atualizar o sino de notificações
setInterval(() => {
  if (!state.usuario || document.hidden) return;
  carregarPerfilSocial();
  if (fchatDrawer && !fchatDrawer.classList.contains("hidden")) {
    if (state.chatContatoAtivo) {
      apiRequest(`${API_SOCIAL}/mensagens/${state.chatContatoAtivo.usuarioId}`)
        .then((msgs) => { if (Array.isArray(msgs)) renderMensagensChat(msgs); })
        .catch(() => {});
    } else {
      carregarConversasSocial();
    }
  }
}, 30000);

async function carregarPerfilSocial() {
  try {
    const p = await apiRequest(`${API_SOCIAL}/perfil`);
    if (!p) return;
    if (els.perfilViewNome) els.perfilViewNome.textContent = p.nome || "Usuário";
    if (els.perfilCntSeguindo) els.perfilCntSeguindo.textContent = String(p.seguindo || 0);
    if (els.perfilCntSeguidores) els.perfilCntSeguidores.textContent = String(p.seguidores || 0);
    if (els.perfilBigAvatarBtn) els.perfilBigAvatarBtn.innerHTML = renderAvatarHtml(p.nome, p.fotoUrl);
    atualizarBadgeNaoLidas(p.naoLidas);
  } catch {
  }
}

if (els.perfilBigAvatarBtn) {
  els.perfilBigAvatarBtn.addEventListener("click", () => abrirModalPerfilFoto());
}

function setPerfilSubtab(tab) {
  state.perfilTab = tab;
  document.querySelectorAll(".perfil-tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.perfilTab === tab);
  });
  if (els.perfilChatPanel) els.perfilChatPanel.classList.toggle("hidden", tab !== "conversas");
  if (els.perfilPessoasPanel) els.perfilPessoasPanel.classList.toggle("hidden", tab !== "pessoas");
  if (tab === "pessoas") {
    carregarUsuariosSocial(els.socialBuscaInput ? els.socialBuscaInput.value : "");
  } else {
    carregarConversasSocial();
  }
}

document.querySelectorAll(".perfil-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => setPerfilSubtab(btn.dataset.perfilTab));
});

if (els.btnChatNovaPessoa) {
  els.btnChatNovaPessoa.addEventListener("click", () => setPerfilSubtab("pessoas"));
}

async function carregarUsuariosSocial(query = "") {
  if (!els.socialUsuariosLista) return;
  try {
    const lista = await apiRequest(`${API_SOCIAL}/usuarios?q=${encodeURIComponent(query || "")}`);
    state.socialUsuarios = Array.isArray(lista) ? lista : [];
    renderUsuariosSocial();
  } catch {
    els.socialUsuariosLista.innerHTML = `<div class="cat-empty">Não foi possível carregar os usuários.</div>`;
  }
}

function renderUsuariosSocial() {
  if (!els.socialUsuariosLista) return;
  if (!state.socialUsuarios.length) {
    els.socialUsuariosLista.innerHTML = `<div class="cat-empty">Nenhum usuário encontrado com esse nome.</div>`;
    return;
  }
  els.socialUsuariosLista.innerHTML = "";
  state.socialUsuarios.forEach((u) => {
    const row = document.createElement("div");
    row.className = "social-user-row";
    row.innerHTML = `
      <div class="social-user-left">
        <div class="profile-avatar social-avatar">${renderAvatarHtml(u.nome, u.fotoUrl)}</div>
        <strong class="social-user-name">${escapeHtml(u.nome)}</strong>
      </div>
      <div class="social-user-actions">
        <button class="btn-mini btn-social-msg" type="button">Conversar</button>
        <button class="btn-social-follow${u.seguindo ? " following" : ""}" type="button">${u.seguindo ? "Seguindo" : "+ Seguir"}</button>
      </div>
    `;
    row.querySelector(".btn-social-follow").addEventListener("click", () => alternarSeguirUsuario(u));
    row.querySelector(".btn-social-msg").addEventListener("click", () => {
      abrirFloatingChat({ usuarioId: u.id, nome: u.nome, fotoUrl: u.fotoUrl });
    });
    els.socialUsuariosLista.appendChild(row);
  });
}

async function alternarSeguirUsuario(u) {
  try {
    const res = await apiRequest(`${API_SOCIAL}/seguir/${u.id}`, { method: "POST" });
    u.seguindo = Boolean(res.seguindo);
    renderUsuariosSocial();
    carregarPerfilSocial();
    carregarConversasSocial();
    showToast(u.seguindo ? `Você agora segue ${u.nome}!` : `Você deixou de seguir ${u.nome}.`, "info");
  } catch (err) {
    showToast(`Erro ao atualizar (${err.message})`, "error");
  }
}

let _socialBuscaTimer = null;
if (els.socialBuscaInput) {
  els.socialBuscaInput.addEventListener("input", (e) => {
    clearTimeout(_socialBuscaTimer);
    _socialBuscaTimer = setTimeout(() => carregarUsuariosSocial(e.target.value), 220);
  });
}

async function carregarConversasSocial() {
  if (!els.chatContatosLista) return;
  try {
    const lista = await apiRequest(`${API_SOCIAL}/conversas`);
    state.socialConversas = Array.isArray(lista) ? lista : [];
    renderConversasSocial();
  } catch {
  }
}

function renderConversasSocial() {
  if (!els.chatContatosLista) return;
  if (!state.socialConversas.length) {
    els.chatContatosLista.innerHTML = `<div class="cat-empty" style="padding:16px 8px;">Nenhuma conversa ainda. Clique em <strong>+ Pessoas</strong> para seguir alguém.</div>`;
    return;
  }
  els.chatContatosLista.innerHTML = "";
  state.socialConversas.forEach((c) => {
    const ativo = state.chatContatoAtivo && Number(state.chatContatoAtivo.usuarioId) === Number(c.usuarioId);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `chat-contact-item${ativo ? " active" : ""}`;
    btn.innerHTML = `
      <div class="profile-avatar social-avatar">${renderAvatarHtml(c.nome, c.fotoUrl)}</div>
      <div class="chat-contact-meta">
        <div class="chat-contact-top">
          <strong>${escapeHtml(c.nome)}</strong>
          ${c.naoLidas > 0 ? `<span class="chat-unread-pill">${c.naoLidas}</span>` : ""}
        </div>
        <span class="chat-contact-preview">${escapeHtml(c.ultimaMensagem || "Iniciar conversa")}</span>
      </div>
    `;
    btn.addEventListener("click", () => abrirConversaCom(c));
    els.chatContatosLista.appendChild(btn);
  });
}

async function abrirConversaCom(contato) {
  state.chatContatoAtivo = contato;
  if (fchatListView) fchatListView.classList.add("hidden");
  if (fchatThreadView) fchatThreadView.classList.remove("hidden");
  if (fchatBtnBack) fchatBtnBack.classList.remove("hidden");
  if (fchatTitleWrap) {
    fchatTitleWrap.innerHTML = `
      <div class="social-user-left">
        <div class="profile-avatar fchat-head-avatar">${renderAvatarHtml(contato.nome, contato.fotoUrl)}</div>
        <strong>${escapeHtml(contato.nome)}</strong>
      </div>
    `;
  }
  if (els.chatMensagensLista) {
    els.chatMensagensLista.innerHTML = `<div class="cat-empty" style="margin:auto;">Carregando conversa...</div>`;
  }
  try {
    const msgs = await apiRequest(`${API_SOCIAL}/mensagens/${contato.usuarioId}`);
    renderMensagensChat(Array.isArray(msgs) ? msgs : []);
    carregarPerfilSocial();
    carregarConversasSocial();
    if (els.chatMsgInput) setTimeout(() => els.chatMsgInput.focus(), 30);
  } catch {
    if (els.chatMensagensLista) {
      els.chatMensagensLista.innerHTML = `<div class="cat-empty" style="margin:auto;">Não foi possível carregar as mensagens.</div>`;
    }
  }
}

function formatarHoraMsg(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function renderMensagensChat(msgs) {
  if (!els.chatMensagensLista) return;
  if (!msgs.length) {
    els.chatMensagensLista.innerHTML = `<div class="cat-empty" style="margin:auto;">Envie a primeira mensagem ou encaminhe uma notícia da Home!</div>`;
    return;
  }
  els.chatMensagensLista.innerHTML = "";
  msgs.forEach((m) => {
    const wrap = document.createElement("div");
    wrap.className = `chat-bubble-wrap ${m.minha ? "mine" : "theirs"}`;
    const temNoticia = Boolean(m.noticiaTitulo);
    const noticiaHtml = temNoticia
      ? `
        <a class="chat-news-card" href="${escapeHtml(m.noticiaLink || "#")}" target="_blank" rel="noopener noreferrer">
          ${m.noticiaImagem ? `<div class="chat-news-img"><img src="${escapeHtml(m.noticiaImagem)}" alt="" loading="lazy" onerror="this.parentElement.remove()" /></div>` : ""}
          <div class="chat-news-info">
            <span class="chat-news-source">${escapeHtml(m.noticiaCategoria || "NOTÍCIA")} • ${escapeHtml(m.noticiaFonte || "")}</span>
            <strong class="chat-news-title">${escapeHtml(m.noticiaTitulo)}</strong>
            <span class="chat-news-read">Abrir matéria →</span>
          </div>
        </a>
      `
      : "";
    const textoHtml = m.texto ? `<p class="chat-bubble-text">${escapeHtml(m.texto)}</p>` : "";
    const editadaTag = m.editada ? `<span class="chat-edited-tag">Editada</span>` : "";
    const actionsHtml = m.minha
      ? `
        <div class="chat-msg-actions">
          <button class="chat-msg-act-btn btn-msg-edit" type="button" title="Editar mensagem" aria-label="Editar">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
          </button>
          <button class="chat-msg-act-btn danger btn-msg-del" type="button" title="Apagar mensagem" aria-label="Apagar">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
            </svg>
          </button>
        </div>
      `
      : "";

    wrap.innerHTML = `
      <div class="chat-bubble">
        ${noticiaHtml}
        <div class="chat-bubble-content">${textoHtml}</div>
        <div class="chat-bubble-meta">
          ${actionsHtml}
          <span class="chat-bubble-time">${editadaTag}${editadaTag ? " • " : ""}${formatarHoraMsg(m.criadoEm)}</span>
        </div>
      </div>
    `;

    if (m.minha) {
      const editBtn = wrap.querySelector(".btn-msg-edit");
      const delBtn = wrap.querySelector(".btn-msg-del");
      if (editBtn) {
        editBtn.addEventListener("click", () => iniciarEdicaoMensagem(wrap, m));
      }
      if (delBtn) {
        delBtn.addEventListener("click", () => apagarMensagemChat(m));
      }
    }

    els.chatMensagensLista.appendChild(wrap);
  });
  els.chatMensagensLista.scrollTop = els.chatMensagensLista.scrollHeight;
}

function iniciarEdicaoMensagem(wrap, m) {
  const contentEl = wrap.querySelector(".chat-bubble-content");
  if (!contentEl) return;
  contentEl.innerHTML = `
    <form class="chat-inline-edit-form">
      <input class="chat-inline-edit-input" type="text" value="${escapeHtml(m.texto || "")}" placeholder="Editar mensagem..." />
      <div class="chat-inline-edit-btns">
        <button type="button" class="btn-mini chat-edit-cancel">Cancelar</button>
        <button type="submit" class="btn-mini chat-edit-save">Salvar</button>
      </div>
    </form>
  `;
  const form = contentEl.querySelector(".chat-inline-edit-form");
  const input = contentEl.querySelector(".chat-inline-edit-input");
  const cancel = contentEl.querySelector(".chat-edit-cancel");
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  cancel.addEventListener("click", () => {
    if (state.chatContatoAtivo) abrirConversaCom(state.chatContatoAtivo);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.chatContatoAtivo) abrirConversaCom(state.chatContatoAtivo);
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const novoTexto = input.value.trim();
    if (!novoTexto && !m.noticiaTitulo) {
      showToast("A mensagem não pode ficar vazia.", "error");
      return;
    }
    try {
      await apiRequest(`${API_SOCIAL}/mensagens/${m.id}`, {
        method: "PUT",
        body: JSON.stringify({ texto: novoTexto }),
      });
      if (state.chatContatoAtivo) await abrirConversaCom(state.chatContatoAtivo);
    } catch (err) {
      showToast(`Erro ao editar (${err.message})`, "error");
    }
  });
}

async function apagarMensagemChat(m) {
  const ok = await confirmarAcao({
    titulo: "Apagar mensagem?",
    mensagem: "Esta mensagem será removida permanentemente da conversa.",
    textoConfirmar: "Apagar",
  });
  if (!ok) return;
  try {
    await apiRequest(`${API_SOCIAL}/mensagens/${m.id}`, { method: "DELETE" });
    showToast("Mensagem apagada.", "info");
    if (state.chatContatoAtivo) await abrirConversaCom(state.chatContatoAtivo);
    carregarConversasSocial();
  } catch (err) {
    showToast(`Erro ao apagar (${err.message})`, "error");
  }
}

if (els.formChatMsg) {
  els.formChatMsg.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!state.chatContatoAtivo) return;
    const texto = (els.chatMsgInput ? els.chatMsgInput.value : "").trim();
    if (!texto) return;
    try {
      await apiRequest(`${API_SOCIAL}/mensagens`, {
        method: "POST",
        body: JSON.stringify({
          destinatarioId: state.chatContatoAtivo.usuarioId,
          texto,
        }),
      });
      if (els.chatMsgInput) els.chatMsgInput.value = "";
      await abrirConversaCom(state.chatContatoAtivo);
    } catch (err) {
      showToast(`Erro ao enviar (${err.message})`, "error");
    }
  });
}

// Modal Encaminhar Notícia
async function abrirModalEncaminhar(noticia) {
  state.noticiaEncaminhar = noticia;
  if (els.encComentario) els.encComentario.value = "";
  if (els.encBuscaUsuario) els.encBuscaUsuario.value = "";
  if (els.encNoticiaPreview) {
    els.encNoticiaPreview.innerHTML = `
      ${noticia.imagem ? `<img src="${escapeHtml(noticia.imagem)}" alt="" onerror="this.remove()" />` : ""}
      <div class="enc-prev-text">
        <span>${escapeHtml(noticia.fonte || "")}</span>
        <strong>${escapeHtml(noticia.titulo)}</strong>
      </div>
    `;
  }
  if (els.modalEncaminhar) els.modalEncaminhar.classList.remove("hidden");
  await carregarDestinatariosEncaminhar("");
}

async function carregarDestinatariosEncaminhar(q = "") {
  if (!els.encUsuariosLista) return;
  try {
    const lista = await apiRequest(`${API_SOCIAL}/usuarios?q=${encodeURIComponent(q || "")}`);
    const ordenados = (Array.isArray(lista) ? lista : []).sort((a, b) => Number(b.seguindo) - Number(a.seguindo));
    if (!ordenados.length) {
      els.encUsuariosLista.innerHTML = `<div class="cat-empty" style="padding:12px 4px;">Nenhum outro usuário encontrado.</div>`;
      return;
    }
    els.encUsuariosLista.innerHTML = "";
    ordenados.forEach((u) => {
      const row = document.createElement("div");
      row.className = "enc-user-row";
      row.innerHTML = `
        <div class="social-user-left">
          <div class="profile-avatar social-avatar">${renderAvatarHtml(u.nome, u.fotoUrl)}</div>
          <div>
            <strong class="social-user-name">${escapeHtml(u.nome)}</strong>
            ${u.seguindo ? `<span class="enc-following-tag">Seguindo</span>` : ""}
          </div>
        </div>
        <button class="btn-mini btn-enc-send" type="button">Enviar →</button>
      `;
      row.querySelector(".btn-enc-send").addEventListener("click", () => confirmarEncaminhamento(u));
      els.encUsuariosLista.appendChild(row);
    });
  } catch {
    els.encUsuariosLista.innerHTML = `<div class="cat-empty">Erro ao carregar usuários.</div>`;
  }
}

async function confirmarEncaminhamento(destinatario) {
  const n = state.noticiaEncaminhar;
  if (!n) return;
  const comentario = els.encComentario ? els.encComentario.value.trim() : "";
  try {
    await apiRequest(`${API_SOCIAL}/mensagens`, {
      method: "POST",
      body: JSON.stringify({
        destinatarioId: destinatario.id,
        texto: comentario,
        noticiaTitulo: n.titulo || "",
        noticiaLink: n.link || "",
        noticiaImagem: n.imagem || "",
        noticiaFonte: n.fonte || "",
        noticiaCategoria: n.categoria || (state.newsCategoria === "jogos" ? "JOGOS" : "MERCADO"),
      }),
    });
    fecharModais();
    showToast(`Notícia encaminhada para ${destinatario.nome}!`, "success");
    carregarConversasSocial();
  } catch (err) {
    showToast(`Erro ao encaminhar (${err.message})`, "error");
  }
}

let _encBuscaTimer = null;
if (els.encBuscaUsuario) {
  els.encBuscaUsuario.addEventListener("input", (e) => {
    clearTimeout(_encBuscaTimer);
    _encBuscaTimer = setTimeout(() => carregarDestinatariosEncaminhar(e.target.value), 200);
  });
}

// ================= ADMIN: SUB-ABAS (USUÁRIOS | LOGS & EXCEPTIONS) =================
const adminUsuariosPanel = document.getElementById("admin-usuarios-panel");
const adminLogsPanel = document.getElementById("admin-logs-panel");
const adminLogsList = document.getElementById("admin-logs-list");
const adminLogsCount = document.getElementById("admin-logs-count");
const btnAdminLogsRecarregar = document.getElementById("btn-admin-logs-recarregar");
const btnAdminLogsLimpar = document.getElementById("btn-admin-logs-limpar");

function setAdminSubtab(tab) {
  document.querySelectorAll(".admin-subtab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.adminTab === tab);
  });
  if (adminUsuariosPanel) adminUsuariosPanel.classList.toggle("hidden", tab !== "usuarios");
  if (adminLogsPanel) adminLogsPanel.classList.toggle("hidden", tab !== "logs");
  if (tab === "logs") carregarAdminLogs();
}

document.querySelectorAll(".admin-subtab-btn").forEach((btn) => {
  btn.addEventListener("click", () => setAdminSubtab(btn.dataset.adminTab));
});

async function carregarAdminLogs() {
  if (!adminLogsList || !state.usuario || !state.usuario.admin) return;
  try {
    const logs = await apiRequest("/api/admin/logs");
    const lista = Array.isArray(logs) ? logs : [];
    if (adminLogsCount) {
      adminLogsCount.textContent = String(lista.length);
      adminLogsCount.classList.toggle("hidden", lista.length === 0);
    }
    if (lista.length === 0) {
      adminLogsList.innerHTML = `<div class="cat-empty">Nenhuma exception registrada até agora. Tudo limpo!</div>`;
      return;
    }
    adminLogsList.innerHTML = lista.map((l) => {
      const code = Number(l.statusHttp || 500);
      const cls = code >= 500 ? "err-500" : "err-400";
      const dt = l.dataHora ? formatarHoraMsg(l.dataHora) : "";
      return `
        <article class="admin-log-card">
          <div class="admin-log-head">
            <div class="admin-log-left">
              <span class="admin-log-status mono ${cls}">HTTP ${code}</span>
              <span class="admin-log-route mono">${escapeHtml(l.metodo || "")} ${escapeHtml(l.rota || "")}</span>
              <span class="admin-log-type mono">${escapeHtml(l.tipoExcecao || "")}</span>
            </div>
            <span class="admin-log-meta">${escapeHtml(l.usuarioEmail || "anônimo")} • ${escapeHtml(dt)}</span>
          </div>
          <div class="admin-log-msg">${escapeHtml(l.mensagem || "")}</div>
          ${l.stackResumo ? `<details class="admin-log-stack"><summary>Ver stack trace</summary><pre class="mono">${escapeHtml(l.stackResumo)}</pre></details>` : ""}
        </article>
      `;
    }).join("");
  } catch (err) {
    adminLogsList.innerHTML = `<div class="cat-empty">Erro ao carregar logs (${escapeHtml(err.message)}).</div>`;
  }
}

if (btnAdminLogsRecarregar) {
  btnAdminLogsRecarregar.addEventListener("click", () => carregarAdminLogs());
}

if (btnAdminLogsLimpar) {
  btnAdminLogsLimpar.addEventListener("click", async () => {
    const ok = await confirmarAcao({
      titulo: "Limpar todos os logs?",
      mensagem: "Todas as exceptions registradas serão apagadas do banco.",
      confirmarTexto: "Limpar logs",
      perigo: true,
    });
    if (!ok) return;
    try {
      await apiRequest("/api/admin/logs", { method: "DELETE" });
      showToast("Logs limpos com sucesso.", "info");
      carregarAdminLogs();
    } catch (err) {
      showToast(`Erro ao limpar logs (${err.message})`, "error");
    }
  });
}

// ================= MINHA BIBLIOTECA DE JOGOS + "ESCOLHA MEU PRÓXIMO JOGO" =================
const API_BIBLIOTECA = "/api/biblioteca";
state.catSubtab = "estoque";
state.bibJogos = [];
state.bibFiltroStatus = "TODOS";
state.bibFiltroPlataforma = "TODAS";
state.bibFiltroGenero = "TODOS";
let bibUltimoSorteado = null;

const bibEls = {
  estoqueTopActions: document.getElementById("estoque-top-actions"),
  bibTopActions: document.getElementById("bib-top-actions"),
  estoqueKpisWrap: document.getElementById("estoque-kpis-wrap"),
  bibPanel: document.getElementById("biblioteca-panel"),
  catalogoMainSub: document.getElementById("catalogo-main-sub"),
  bibTabCount: document.getElementById("bib-tab-count"),
  statTotal: document.getElementById("bib-stat-total"),
  statFila: document.getElementById("bib-stat-fila"),
  statZerados: document.getElementById("bib-stat-zerados"),
  statPlatinados: document.getElementById("bib-stat-platinados"),
  statHoras: document.getElementById("bib-stat-horas"),
  statNota: document.getElementById("bib-stat-nota"),
  statAvaliados: document.getElementById("bib-stat-avaliados"),
  filterPlat: document.getElementById("bib-filter-plataforma"),
  filterGen: document.getElementById("bib-filter-genero"),
  countLabel: document.getElementById("bib-count-label"),
  emptyState: document.getElementById("bib-empty-state"),
  cardsGrid: document.getElementById("bib-cards-grid"),
  btnNovo: document.getElementById("btn-bib-novo"),
  btnSortear: document.getElementById("btn-bib-sortear"),
  modalJogo: document.getElementById("modal-bib-jogo"),
  modalTitle: document.getElementById("modal-bib-title"),
  formJogo: document.getElementById("form-bib-jogo"),
  inId: document.getElementById("bib-input-id"),
  inNome: document.getElementById("bib-input-nome"),
  inStatus: document.getElementById("bib-input-status"),
  inPlat: document.getElementById("bib-input-plataforma"),
  inGen: document.getElementById("bib-input-genero"),
  inDur: document.getElementById("bib-input-duracao"),
  inHoras: document.getElementById("bib-input-horas"),
  inNota: document.getElementById("bib-input-nota"),
  inImg: document.getElementById("bib-input-img"),
  modalSorteio: document.getElementById("modal-bib-sorteio"),
  sortPlat: document.getElementById("sorteio-plataforma"),
  sortGen: document.getElementById("sorteio-genero"),
  sortDur: document.getElementById("sorteio-duracao"),
  sortRes: document.getElementById("bib-sorteio-resultado"),
  btnRodar: document.getElementById("btn-sorteio-rodar"),
  btnComecar: document.getElementById("btn-sorteio-comecar"),
};

function aplicarCatalogoSubtab(sub) {
  state.catSubtab = sub === "biblioteca" ? "biblioteca" : "estoque";
  const isBib = state.catSubtab === "biblioteca";
  document.querySelectorAll(".cat-subtab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.catSubtab === state.catSubtab);
  });
  if (bibEls.estoqueTopActions) bibEls.estoqueTopActions.classList.toggle("hidden", isBib);
  if (bibEls.bibTopActions) bibEls.bibTopActions.classList.toggle("hidden", !isBib);
  if (bibEls.estoqueKpisWrap) bibEls.estoqueKpisWrap.classList.toggle("hidden", isBib);
  if (bibEls.bibPanel) bibEls.bibPanel.classList.toggle("hidden", !isBib);
  if (state.activeNav === "catalogo" && els.catalogSection) {
    els.catalogSection.classList.toggle("hidden", isBib);
  }
  if (bibEls.catalogoMainSub) {
    bibEls.catalogoMainSub.textContent = isBib
      ? "Sua biblioteca pessoal: jogos zerados, jogando, fila de desejos, horas e notas"
      : "Controle de itens em estoque, a caminho e vendas concluídas";
  }
  if (isBib) {
    renderBibliotecaJogos();
    if (state.bibJogos.length === 0) carregarBibliotecaJogos();
  }
}

document.querySelectorAll(".cat-subtab-btn").forEach((btn) => {
  btn.addEventListener("click", () => aplicarCatalogoSubtab(btn.dataset.catSubtab));
});

function metaStatusBib(st) {
  switch (String(st || "").toUpperCase()) {
    case "JOGANDO": return { label: "Jogando", cls: "jogando" };
    case "ZERADO": return { label: "Zerado", cls: "zerado" };
    case "PLATINADO": return { label: "Platinado", cls: "platinado" };
    default: return { label: "Quero Jogar", cls: "quero" };
  }
}

function labelDuracaoBib(d) {
  if (d === "CURTO") return "< 10h";
  if (d === "LONGO") return "30h+";
  return "10–30h";
}

async function carregarBibliotecaJogos() {
  try {
    const dados = await apiRequest(API_BIBLIOTECA);
    state.bibJogos = Array.isArray(dados) ? dados : [];
  } catch {
    state.bibJogos = [];
  }
  renderBibliotecaJogos();
}

function renderBibliotecaJogos() {
  const todos = state.bibJogos || [];
  if (bibEls.bibTabCount) {
    bibEls.bibTabCount.textContent = String(todos.length);
    bibEls.bibTabCount.classList.toggle("hidden", todos.length === 0);
  }
  if (!bibEls.cardsGrid) return;

  const quero = todos.filter((j) => j.status === "QUERO_JOGAR").length;
  const jogando = todos.filter((j) => j.status === "JOGANDO").length;
  const platinados = todos.filter((j) => j.status === "PLATINADO").length;
  const zerados = todos.filter((j) => j.status === "ZERADO" || j.status === "PLATINADO").length;
  const horasTotais = todos.reduce((s, j) => s + (Number(j.horasJogadas) || 0), 0);
  const avaliados = todos.filter((j) => j.nota != null && j.nota !== "");
  const mediaNota = avaliados.length > 0
    ? avaliados.reduce((s, j) => s + Number(j.nota), 0) / avaliados.length
    : null;

  if (bibEls.statTotal) bibEls.statTotal.textContent = String(todos.length);
  if (bibEls.statFila) bibEls.statFila.textContent = `${quero} quero jogar • ${jogando} jogando`;
  if (bibEls.statZerados) bibEls.statZerados.textContent = String(zerados);
  if (bibEls.statPlatinados) bibEls.statPlatinados.textContent = `${platinados} platinado(s)`;
  if (bibEls.statHoras) bibEls.statHoras.textContent = `${horasTotais % 1 === 0 ? horasTotais.toFixed(0) : horasTotais.toFixed(1)}h`;
  if (bibEls.statNota) bibEls.statNota.textContent = mediaNota != null ? `${mediaNota.toFixed(1)} / 10` : "—";
  if (bibEls.statAvaliados) bibEls.statAvaliados.textContent = `${avaliados.length} avaliado(s)`;

  const filtrados = todos.filter((j) => {
    if (state.bibFiltroStatus !== "TODOS" && j.status !== state.bibFiltroStatus) return false;
    if (state.bibFiltroPlataforma !== "TODAS" && j.plataforma !== state.bibFiltroPlataforma) return false;
    if (state.bibFiltroGenero !== "TODOS" && j.genero !== state.bibFiltroGenero) return false;
    return true;
  });

  if (bibEls.countLabel) bibEls.countLabel.textContent = `${filtrados.length} jogo(s)`;
  if (bibEls.emptyState) bibEls.emptyState.classList.toggle("hidden", filtrados.length > 0);
  bibEls.cardsGrid.classList.toggle("hidden", filtrados.length === 0);
  bibEls.cardsGrid.innerHTML = "";

  filtrados.forEach((j) => {
    const meta = metaStatusBib(j.status);
    const capa = j.img ? resolverCapa(String(j.img).trim()) : null;
    const horas = Number(j.horasJogadas) || 0;
    const temNota = j.nota != null && j.nota !== "";
    const card = document.createElement("article");
    card.className = `game-card game-card-pro${capa ? "" : " no-cover"}`;
    card.innerHTML = `
      ${capa ? `
        <div class="game-card-cover game-card-cover-clean">
          <img class="${capa.portrait ? "portrait-cover" : ""}" src="${escapeHtml(capa.src)}" alt="" loading="lazy" onerror="this.parentElement.remove()" />
        </div>
      ` : ""}
      <div class="game-card-body">
        <div class="game-pro-top">
          <h4 class="game-card-title">${escapeHtml(j.nome)}</h4>
          <button class="bib-status-pill ${meta.cls}" type="button" title="Clique para avançar status">${meta.label}</button>
        </div>
        <div class="bib-tags-row">
          <span class="bib-tag">${escapeHtml(j.plataforma || "PS5")}</span>
          <span class="bib-tag">${escapeHtml(j.genero || "Ação")}</span>
          <span class="bib-tag">${labelDuracaoBib(j.duracao)}</span>
        </div>
        <div class="bib-meta-row">
          <span class="mono">${horas > 0 ? `${horas}h jogadas` : "0h"}</span>
          <span class="mono ${temNota ? "bib-rating" : ""}">${temNota ? `★ ${Number(j.nota).toFixed(1)}` : "Sem nota"}</span>
        </div>
        <div class="game-pro-footer" style="margin-top:8px;">
          <span class="game-profit-muted">${j.concluidoEm ? `Concluído em ${formatarDataBr(j.concluidoEm)}` : (j.status === "JOGANDO" ? "Em andamento" : "Na fila")}</span>
          <div class="ativo-pro-icon-actions">
            <button class="ativo-icon-btn btn-bib-edit" type="button" title="Editar jogo" aria-label="Editar">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
            </button>
            <button class="ativo-icon-btn danger btn-bib-del" type="button" title="Excluir jogo" aria-label="Excluir">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                <path d="M10 11v6"></path>
                <path d="M14 11v6"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;
    card.querySelector(".bib-status-pill").addEventListener("click", async () => {
      const ordem = ["QUERO_JOGAR", "JOGANDO", "ZERADO", "PLATINADO"];
      const prox = ordem[(ordem.indexOf(j.status) + 1) % ordem.length];
      try {
        await apiRequest(`${API_BIBLIOTECA}/${j.id}`, {
          method: "PUT",
          body: JSON.stringify({ ...j, status: prox }),
        });
        await carregarBibliotecaJogos();
      } catch (err) {
        showToast(`Erro ao atualizar status (${err.message})`, "error");
      }
    });
    card.querySelector(".btn-bib-edit").addEventListener("click", () => abrirModalBibJogo(j));
    card.querySelector(".btn-bib-del").addEventListener("click", async () => {
      const ok = await confirmarAcao({
        titulo: "Remover da biblioteca?",
        mensagem: `"${j.nome}" será removido da sua Biblioteca.`,
        textoConfirmar: "Remover",
      });
      if (!ok) return;
      try {
        await apiRequest(`${API_BIBLIOTECA}/${j.id}`, { method: "DELETE" });
        await carregarBibliotecaJogos();
      } catch (err) {
        showToast(`Erro ao remover (${err.message})`, "error");
      }
    });
    bibEls.cardsGrid.appendChild(card);
  });
}

function abrirModalBibJogo(jogo = null) {
  if (!bibEls.modalJogo) return;
  bibEls.modalTitle.textContent = jogo ? "Editar Jogo" : "Adicionar Jogo";
  bibEls.inId.value = jogo ? (jogo.id ?? "") : "";
  bibEls.inNome.value = jogo ? (jogo.nome ?? "") : "";
  bibEls.inStatus.value = jogo ? (jogo.status || "QUERO_JOGAR") : "QUERO_JOGAR";
  bibEls.inPlat.value = jogo ? (jogo.plataforma || "PS5") : "PS5";
  bibEls.inGen.value = jogo ? (jogo.genero || "Ação / Aventura") : "Ação / Aventura";
  bibEls.inDur.value = jogo ? (jogo.duracao || "MEDIO") : "MEDIO";
  bibEls.inHoras.value = jogo && jogo.horasJogadas != null ? jogo.horasJogadas : "";
  bibEls.inNota.value = jogo && jogo.nota != null ? jogo.nota : "";
  bibEls.inImg.value = jogo ? (jogo.img ?? "") : "";
  bibEls.modalJogo.classList.remove("hidden");
}

if (bibEls.btnNovo) bibEls.btnNovo.addEventListener("click", () => abrirModalBibJogo(null));

if (bibEls.formJogo) {
  bibEls.formJogo.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = bibEls.inId.value.trim();
    const rawNota = bibEls.inNota.value.trim();
    const payload = {
      nome: bibEls.inNome.value.trim(),
      status: bibEls.inStatus.value,
      plataforma: bibEls.inPlat.value,
      genero: bibEls.inGen.value,
      duracao: bibEls.inDur.value,
      horasJogadas: bibEls.inHoras.value.trim() !== "" ? Number(bibEls.inHoras.value) : 0,
      nota: rawNota !== "" ? Number(rawNota) : null,
      img: bibEls.inImg.value.trim(),
    };
    try {
      await apiRequest(id ? `${API_BIBLIOTECA}/${id}` : API_BIBLIOTECA, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      fecharModais();
      await carregarBibliotecaJogos();
      showToast(id ? "Jogo atualizado!" : "Jogo adicionado à biblioteca!", "success");
    } catch (err) {
      showToast(`Erro ao salvar (${err.message})`, "error");
    }
  });
}

document.querySelectorAll(".bib-filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.bibFiltroStatus = btn.dataset.bibStatus;
    document.querySelectorAll(".bib-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderBibliotecaJogos();
  });
});
if (bibEls.filterPlat) {
  bibEls.filterPlat.addEventListener("change", () => { state.bibFiltroPlataforma = bibEls.filterPlat.value; renderBibliotecaJogos(); });
}
if (bibEls.filterGen) {
  bibEls.filterGen.addEventListener("change", () => { state.bibFiltroGenero = bibEls.filterGen.value; renderBibliotecaJogos(); });
}

// 🎲 Sorteador "Escolha meu próximo jogo"
function rodarSorteioProximoJogo() {
  if (!bibEls.sortRes) return;
  const plat = bibEls.sortPlat ? bibEls.sortPlat.value : "TODAS";
  const gen = bibEls.sortGen ? bibEls.sortGen.value : "TODOS";
  const dur = bibEls.sortDur ? bibEls.sortDur.value : "TODAS";

  const candidatos = (state.bibJogos || []).filter((j) => {
    if (j.status !== "QUERO_JOGAR") return false;
    if (plat !== "TODAS" && j.plataforma !== plat) return false;
    if (gen !== "TODOS" && j.genero !== gen) return false;
    if (dur !== "TODAS" && j.duracao !== dur) return false;
    return true;
  });

  if (candidatos.length === 0) {
    bibUltimoSorteado = null;
    if (bibEls.btnComecar) bibEls.btnComecar.classList.add("hidden");
    bibEls.sortRes.innerHTML = `<span class="bib-sorteio-placeholder">Nenhum jogo em <strong>"Quero Jogar"</strong> combina com esses filtros.</span>`;
    return;
  }

  let pool = candidatos;
  if (candidatos.length > 1 && bibUltimoSorteado) {
    pool = candidatos.filter((c) => c.id !== bibUltimoSorteado.id);
  }
  const escolhido = pool[Math.floor(Math.random() * pool.length)];
  bibUltimoSorteado = escolhido;

  const capa = escolhido.img ? resolverCapa(String(escolhido.img).trim()) : null;
  bibEls.sortRes.innerHTML = `
    <div class="bib-sorteio-winner">
      ${capa ? `<img src="${escapeHtml(capa.src)}" alt="" onerror="this.remove()" />` : ""}
      <div class="bib-sorteio-winner-info">
        <span class="bib-sorteio-kicker">Seu próximo jogo (${candidatos.length} opção${candidatos.length > 1 ? "ões" : ""})</span>
        <h3>${escapeHtml(escolhido.nome)}</h3>
        <div class="bib-tags-row">
          <span class="bib-tag">${escapeHtml(escolhido.plataforma || "PS5")}</span>
          <span class="bib-tag">${escapeHtml(escolhido.genero || "Ação")}</span>
          <span class="bib-tag">${labelDuracaoBib(escolhido.duracao)}</span>
        </div>
      </div>
    </div>
  `;
  if (bibEls.btnComecar) bibEls.btnComecar.classList.remove("hidden");
}

if (bibEls.btnSortear) {
  bibEls.btnSortear.addEventListener("click", () => {
    bibUltimoSorteado = null;
    if (bibEls.btnComecar) bibEls.btnComecar.classList.add("hidden");
    if (bibEls.sortRes) bibEls.sortRes.innerHTML = `<span class="bib-sorteio-placeholder">Escolha os filtros (opcional) e clique em <strong>🎲 Sortear jogo</strong>!</span>`;
    if (bibEls.modalSorteio) bibEls.modalSorteio.classList.remove("hidden");
  });
}

if (bibEls.btnRodar) bibEls.btnRodar.addEventListener("click", rodarSorteioProximoJogo);

if (bibEls.btnComecar) {
  bibEls.btnComecar.addEventListener("click", async () => {
    if (!bibUltimoSorteado) return;
    try {
      await apiRequest(`${API_BIBLIOTECA}/${bibUltimoSorteado.id}`, {
        method: "PUT",
        body: JSON.stringify({ ...bibUltimoSorteado, status: "JOGANDO" }),
      });
      fecharModais();
      await carregarBibliotecaJogos();
      showToast(`Bom jogo! "${bibUltimoSorteado.nome}" movido para Jogando.`, "success");
    } catch (err) {
      showToast(`Erro (${err.message})`, "error");
    }
  });
}

// ================= CONTROLE DE ASSINATURAS (/api/assinaturas) =================
const API_ASSINATURAS = "/api/assinaturas";
state.cartSubtab = "investimentos";
state.assinaturas = [];
state.assFiltro = "TODAS";

const assEls = {
  invPanel: document.getElementById("cart-investimentos-panel"),
  assPanel: document.getElementById("cart-assinaturas-panel"),
  invActions: document.getElementById("cart-inv-top-actions"),
  assActions: document.getElementById("cart-ass-top-actions"),
  tabBadge: document.getElementById("ass-tab-badge"),
  statMensal: document.getElementById("ass-stat-mensal"),
  statAnual: document.getElementById("ass-stat-anual"),
  statAtivas: document.getElementById("ass-stat-ativas"),
  statPausadas: document.getElementById("ass-stat-pausadas"),
  countLabel: document.getElementById("ass-count-label"),
  emptyState: document.getElementById("ass-empty-state"),
  grid: document.getElementById("ass-cards-grid"),
  btnNova: document.getElementById("btn-nova-assinatura"),
  modal: document.getElementById("modal-assinatura"),
  modalTitle: document.getElementById("modal-ass-title"),
  form: document.getElementById("form-assinatura"),
  inId: document.getElementById("ass-input-id"),
  inNome: document.getElementById("ass-input-nome"),
  inCat: document.getElementById("ass-input-categoria"),
  inCiclo: document.getElementById("ass-input-ciclo"),
  inValor: document.getElementById("ass-input-valor"),
  inDia: document.getElementById("ass-input-dia"),
  inObs: document.getElementById("ass-input-obs"),
};

function aplicarCarteiraSubtab(sub) {
  state.cartSubtab = sub === "assinaturas" ? "assinaturas" : "investimentos";
  const isAss = state.cartSubtab === "assinaturas";
  document.querySelectorAll(".cart-subtab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.cartSubtab === state.cartSubtab);
  });
  if (assEls.invPanel) assEls.invPanel.classList.toggle("hidden", isAss);
  if (assEls.assPanel) assEls.assPanel.classList.toggle("hidden", !isAss);
  if (assEls.invActions) assEls.invActions.classList.toggle("hidden", isAss);
  if (assEls.assActions) assEls.assActions.classList.toggle("hidden", !isAss);
  if (isAss) {
    renderAssinaturas();
    if (state.assinaturas.length === 0) carregarAssinaturas();
  }
}

document.querySelectorAll(".cart-subtab-btn").forEach((btn) => {
  btn.addEventListener("click", () => aplicarCarteiraSubtab(btn.dataset.cartSubtab));
});

function resolverMarcaAssinatura(nome, categoria) {
  const n = String(nome || "").toLowerCase();
  if (n.includes("netflix")) return { sigla: "N", bg: "#e50914", color: "#fff" };
  if (n.includes("spotify")) return { sigla: "S", bg: "#1db954", color: "#0b1410" };
  if (n.includes("game pass") || n.includes("xbox")) return { sigla: "GP", bg: "#107c10", color: "#fff" };
  if (n.includes("ps plus") || n.includes("playstation")) return { sigla: "PS", bg: "#00439c", color: "#fff" };
  if (n.includes("prime") || n.includes("amazon")) return { sigla: "P", bg: "#00a8e1", color: "#fff" };
  if (n.includes("youtube")) return { sigla: "YT", bg: "#ff0000", color: "#fff" };
  if (n.includes("disney")) return { sigla: "D+", bg: "#113ccf", color: "#fff" };
  if (n.includes("hbo") || n.includes("max")) return { sigla: "M", bg: "#5b21b6", color: "#fff" };
  if (n.includes("icloud") || n.includes("apple")) return { sigla: "iC", bg: "#38bdf8", color: "#0b1220" };
  if (n.includes("chatgpt") || n.includes("openai")) return { sigla: "AI", bg: "#10a37f", color: "#fff" };
  if (n.includes("academia") || n.includes("smart") || categoria === "SAUDE") return { sigla: "FIT", bg: "#f59e0b", color: "#111" };
  const sig = String(nome || "AS").trim().slice(0, 2).toUpperCase();
  return { sigla: sig, bg: "#334155", color: "#f8fafc" };
}

function labelCatAssinatura(cat) {
  const map = { STREAMING: "Streaming", GAMES: "Games", MUSICA: "Música", SOFTWARE: "Software", CASA: "Casa / Internet", SAUDE: "Saúde / Academia", OUTRO: "Outro" };
  return map[cat] || "Outro";
}

async function carregarAssinaturas() {
  try {
    const dados = await apiRequest(API_ASSINATURAS);
    state.assinaturas = Array.isArray(dados) ? dados : [];
  } catch {
    state.assinaturas = [];
  }
  renderAssinaturas();
}

function renderAssinaturas() {
  const todas = state.assinaturas || [];
  const ativas = todas.filter((a) => a.ativa !== false);
  const pausadas = todas.filter((a) => a.ativa === false);

  const valorMensal = (a) => {
    const v = Number(a.valor) || 0;
    return a.ciclo === "ANUAL" ? v / 12 : v;
  };
  const totalMensal = ativas.reduce((s, a) => s + valorMensal(a), 0);
  const totalAnual = totalMensal * 12;

  if (assEls.tabBadge) {
    assEls.tabBadge.textContent = formatarMoeda(totalMensal);
    assEls.tabBadge.classList.toggle("hidden", ativas.length === 0);
  }
  if (!assEls.grid) return;

  if (assEls.statMensal) assEls.statMensal.textContent = formatarMoeda(totalMensal);
  if (assEls.statAnual) assEls.statAnual.textContent = formatarMoeda(totalAnual);
  if (assEls.statAtivas) assEls.statAtivas.textContent = String(ativas.length);
  if (assEls.statPausadas) assEls.statPausadas.textContent = `${pausadas.length} pausada(s)`;

  const filtradas = todas.filter((a) => {
    if (state.assFiltro === "ATIVAS" && a.ativa === false) return false;
    if (state.assFiltro === "PAUSADAS" && a.ativa !== false) return false;
    return true;
  });

  if (assEls.countLabel) assEls.countLabel.textContent = `${filtradas.length} assinatura(s)`;
  if (assEls.emptyState) assEls.emptyState.classList.toggle("hidden", filtradas.length > 0);
  assEls.grid.classList.toggle("hidden", filtradas.length === 0);
  assEls.grid.innerHTML = "";

  filtradas.forEach((a) => {
    const marca = resolverMarcaAssinatura(a.nome, a.categoria);
    const ativa = a.ativa !== false;
    const mensal = valorMensal(a);
    const card = document.createElement("article");
    card.className = `ass-card${ativa ? "" : " is-paused"}`;
    card.innerHTML = `
      <div class="ass-card-left">
        <div class="ass-brand-badge mono" style="background:${marca.bg};color:${marca.color};">${escapeHtml(marca.sigla)}</div>
        <div class="ass-info">
          <div class="ass-name-row">
            <strong>${escapeHtml(a.nome)}</strong>
            <span class="bib-tag">${labelCatAssinatura(a.categoria)}</span>
          </div>
          <span class="ass-meta">Todo dia ${Number(a.diaCobranca || 1)} • ${a.ciclo === "ANUAL" ? `Anual (${formatarMoeda(a.valor)}/ano)` : "Mensal"}${a.observacao ? ` • ${escapeHtml(a.observacao)}` : ""}</span>
        </div>
      </div>
      <div class="ass-card-right">
        <div class="ass-price-col">
          <strong class="mono">${formatarMoeda(mensal)}</strong>
          <span>/ mês</span>
        </div>
        <button class="ass-status-pill ${ativa ? "active" : "paused"}" type="button" title="Clique para pausar ou ativar">${ativa ? "Ativa" : "Pausada"}</button>
        <div class="ativo-pro-icon-actions">
          <button class="ativo-icon-btn btn-ass-edit" type="button" title="Editar" aria-label="Editar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
          </button>
          <button class="ativo-icon-btn danger btn-ass-del" type="button" title="Excluir" aria-label="Excluir">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6"></path>
              <path d="M14 11v6"></path>
            </svg>
          </button>
        </div>
      </div>
    `;
    card.querySelector(".ass-status-pill").addEventListener("click", async () => {
      try {
        await apiRequest(`${API_ASSINATURAS}/${a.id}`, {
          method: "PUT",
          body: JSON.stringify({ ...a, ativa: !ativa }),
        });
        await carregarAssinaturas();
      } catch (err) {
        showToast(`Erro (${err.message})`, "error");
      }
    });
    card.querySelector(".btn-ass-edit").addEventListener("click", () => abrirModalAssinatura(a));
    card.querySelector(".btn-ass-del").addEventListener("click", async () => {
      const ok = await confirmarAcao({
        titulo: "Excluir assinatura?",
        mensagem: `"${a.nome}" será removida do controle de assinaturas.`,
        textoConfirmar: "Excluir",
      });
      if (!ok) return;
      try {
        await apiRequest(`${API_ASSINATURAS}/${a.id}`, { method: "DELETE" });
        await carregarAssinaturas();
      } catch (err) {
        showToast(`Erro (${err.message})`, "error");
      }
    });
    assEls.grid.appendChild(card);
  });
}

function abrirModalAssinatura(a = null) {
  if (!assEls.modal) return;
  assEls.modalTitle.textContent = a ? "Editar Assinatura" : "Nova Assinatura";
  assEls.inId.value = a ? (a.id ?? "") : "";
  assEls.inNome.value = a ? (a.nome ?? "") : "";
  assEls.inCat.value = a ? (a.categoria || "STREAMING") : "STREAMING";
  assEls.inCiclo.value = a ? (a.ciclo || "MENSAL") : "MENSAL";
  assEls.inValor.value = a && a.valor != null ? a.valor : "";
  assEls.inDia.value = a && a.diaCobranca ? a.diaCobranca : "10";
  assEls.inObs.value = a ? (a.observacao ?? "") : "";
  assEls.modal.classList.remove("hidden");
}

if (assEls.btnNova) assEls.btnNova.addEventListener("click", () => abrirModalAssinatura(null));

document.querySelectorAll(".ass-preset-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    if (assEls.inNome) assEls.inNome.value = chip.dataset.presetNome || "";
    if (assEls.inCat) assEls.inCat.value = chip.dataset.presetCat || "STREAMING";
    if (assEls.inValor) assEls.inValor.value = chip.dataset.presetVal || "";
    if (assEls.inCiclo) assEls.inCiclo.value = "MENSAL";
  });
});

document.querySelectorAll(".ass-filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.assFiltro = btn.dataset.assFilter;
    document.querySelectorAll(".ass-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderAssinaturas();
  });
});

if (assEls.form) {
  assEls.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = assEls.inId.value.trim();
    const payload = {
      nome: assEls.inNome.value.trim(),
      categoria: assEls.inCat.value,
      ciclo: assEls.inCiclo.value,
      valor: Number(assEls.inValor.value) || 0,
      diaCobranca: Number(assEls.inDia.value) || 1,
      observacao: assEls.inObs.value.trim(),
    };
    try {
      await apiRequest(id ? `${API_ASSINATURAS}/${id}` : API_ASSINATURAS, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      fecharModais();
      await carregarAssinaturas();
      showToast(id ? "Assinatura atualizada!" : "Assinatura cadastrada!", "success");
    } catch (err) {
      showToast(`Erro ao salvar (${err.message})`, "error");
    }
  });
}

// ================= BLOCO DE NOTAS INTELIGENTE (/api/notas) =================
const API_NOTAS = "/api/notas";
state.notas = [];
state.notaFiltroCat = "TODAS";
state.notaBusca = "";

const notaEls = {
  btnNova: document.getElementById("btn-nova-nota"),
  quickForm: document.getElementById("form-nota-rapida"),
  quickTitulo: document.getElementById("nota-quick-titulo"),
  quickCat: document.getElementById("nota-quick-cat"),
  buscaInput: document.getElementById("nota-busca-input"),
  countLabel: document.getElementById("nota-count-label"),
  emptyState: document.getElementById("notas-empty-state"),
  grid: document.getElementById("notas-grid"),
  modal: document.getElementById("modal-nota"),
  modalTitle: document.getElementById("modal-nota-title"),
  form: document.getElementById("form-nota"),
  inId: document.getElementById("nota-input-id"),
  inTitulo: document.getElementById("nota-input-titulo"),
  inCat: document.getElementById("nota-input-categoria"),
  inConteudo: document.getElementById("nota-input-conteudo"),
  inLink: document.getElementById("nota-input-link"),
};

function metaCatNota(cat) {
  switch (String(cat || "").toUpperCase()) {
    case "IDEIA": return { label: "Ideia", cls: "cat-ideia" };
    case "ESTUDO": return { label: "Estudo", cls: "cat-estudo" };
    case "LINK": return { label: "Link", cls: "cat-link" };
    case "LEMBRETE": return { label: "Lembrete", cls: "cat-lembrete" };
    default: return { label: "Geral", cls: "cat-geral" };
  }
}

async function carregarNotas() {
  try {
    const dados = await apiRequest(API_NOTAS);
    state.notas = Array.isArray(dados) ? dados : [];
  } catch {
    state.notas = [];
  }
  renderNotas();
}

function renderNotas() {
  if (!notaEls.grid) return;
  const termo = state.notaBusca.trim().toLowerCase();
  const lista = (state.notas || []).filter((n) => {
    if (state.notaFiltroCat !== "TODAS" && n.categoria !== state.notaFiltroCat) return false;
    if (!termo) return true;
    return (
      String(n.titulo || "").toLowerCase().includes(termo) ||
      String(n.conteudo || "").toLowerCase().includes(termo) ||
      String(n.linkUrl || "").toLowerCase().includes(termo)
    );
  });

  if (notaEls.countLabel) notaEls.countLabel.textContent = `${lista.length} nota(s)`;
  if (notaEls.emptyState) notaEls.emptyState.classList.toggle("hidden", lista.length > 0);
  notaEls.grid.classList.toggle("hidden", lista.length === 0);
  notaEls.grid.innerHTML = "";

  lista.forEach((n) => {
    const meta = metaCatNota(n.categoria);
    const fixada = Boolean(n.fixada);
    const linkSeguro = n.linkUrl && /^https?:\/\//i.test(n.linkUrl.trim()) ? n.linkUrl.trim() : "";
    const dt = n.atualizadaEm ? formatarHoraMsg(n.atualizadaEm) : "";
    const card = document.createElement("article");
    card.className = `nota-card ${meta.cls}${fixada ? " is-pinned" : ""}`;
    card.innerHTML = `
      <div class="nota-card-head">
        <span class="nota-cat-badge ${meta.cls}">${meta.label}</span>
        <div class="nota-card-actions">
          <button class="nota-mini-btn btn-nota-pin${fixada ? " active" : ""}" type="button" title="${fixada ? "Desafixar" : "Fixar no topo"}">📌</button>
          <button class="nota-mini-btn btn-nota-copy" type="button" title="Copiar conteúdo">📋</button>
          <button class="nota-mini-btn btn-nota-edit" type="button" title="Editar">✎</button>
          <button class="nota-mini-btn danger btn-nota-del" type="button" title="Excluir">✕</button>
        </div>
      </div>
      <h4 class="nota-title">${escapeHtml(n.titulo || "")}</h4>
      ${n.conteudo ? `<p class="nota-body">${escapeHtml(n.conteudo).replace(/\n/g, "<br/>")}</p>` : ""}
      <div class="nota-footer">
        ${linkSeguro ? `<a class="nota-link-btn" href="${escapeHtml(linkSeguro)}" target="_blank" rel="noopener noreferrer">Abrir link ↗</a>` : `<span></span>`}
        <span class="nota-date">${escapeHtml(dt)}</span>
      </div>
    `;
    card.querySelector(".btn-nota-pin").addEventListener("click", async () => {
      try {
        await apiRequest(`${API_NOTAS}/${n.id}`, { method: "PUT", body: JSON.stringify({ ...n, fixada: !fixada }) });
        await carregarNotas();
      } catch (err) {
        showToast(`Erro (${err.message})`, "error");
      }
    });
    card.querySelector(".btn-nota-copy").addEventListener("click", () => {
      const txt = [n.titulo, n.conteudo, n.linkUrl].filter(Boolean).join("\n");
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
      showToast("Nota copiada!", "info");
    });
    card.querySelector(".btn-nota-edit").addEventListener("click", () => abrirModalNota(n));
    card.querySelector(".btn-nota-del").addEventListener("click", async () => {
      const ok = await confirmarAcao({
        titulo: "Excluir nota?",
        mensagem: `"${n.titulo}" será apagada permanentemente.`,
        textoConfirmar: "Excluir",
      });
      if (!ok) return;
      try {
        await apiRequest(`${API_NOTAS}/${n.id}`, { method: "DELETE" });
        await carregarNotas();
      } catch (err) {
        showToast(`Erro (${err.message})`, "error");
      }
    });
    notaEls.grid.appendChild(card);
  });
}

function abrirModalNota(n = null) {
  if (!notaEls.modal) return;
  notaEls.modalTitle.textContent = n ? "Editar Nota" : "Nova Nota";
  notaEls.inId.value = n ? (n.id ?? "") : "";
  notaEls.inTitulo.value = n ? (n.titulo ?? "") : "";
  notaEls.inCat.value = n ? (n.categoria || "GERAL") : "GERAL";
  notaEls.inConteudo.value = n ? (n.conteudo ?? "") : "";
  notaEls.inLink.value = n ? (n.linkUrl ?? "") : "";
  notaEls.modal.classList.remove("hidden");
}

if (notaEls.btnNova) notaEls.btnNova.addEventListener("click", () => abrirModalNota(null));

if (notaEls.quickForm) {
  notaEls.quickForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const raw = notaEls.quickTitulo.value.trim();
    if (!raw) return;
    const urlMatch = raw.match(/https?:\/\/\S+/i);
    const linkDetectado = urlMatch ? urlMatch[0] : "";
    let cat = notaEls.quickCat ? notaEls.quickCat.value : "GERAL";
    if (linkDetectado && cat === "GERAL") cat = "LINK";
    try {
      await apiRequest(API_NOTAS, {
        method: "POST",
        body: JSON.stringify({
          titulo: raw.length > 60 ? raw.slice(0, 60) + "..." : raw,
          conteudo: raw.length > 60 ? raw : "",
          categoria: cat,
          linkUrl: linkDetectado,
        }),
      });
      notaEls.quickTitulo.value = "";
      await carregarNotas();
      showToast("Nota salva!", "success");
    } catch (err) {
      showToast(`Erro ao salvar (${err.message})`, "error");
    }
  });
}

if (notaEls.form) {
  notaEls.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = notaEls.inId.value.trim();
    const payload = {
      titulo: notaEls.inTitulo.value.trim(),
      categoria: notaEls.inCat.value,
      conteudo: notaEls.inConteudo.value.trim(),
      linkUrl: notaEls.inLink.value.trim(),
    };
    try {
      await apiRequest(id ? `${API_NOTAS}/${id}` : API_NOTAS, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      fecharModais();
      await carregarNotas();
      showToast(id ? "Nota atualizada!" : "Nota criada!", "success");
    } catch (err) {
      showToast(`Erro ao salvar (${err.message})`, "error");
    }
  });
}

document.querySelectorAll(".nota-filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.notaFiltroCat = btn.dataset.notaCat;
    document.querySelectorAll(".nota-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderNotas();
  });
});

if (notaEls.buscaInput) {
  notaEls.buscaInput.addEventListener("input", () => {
    state.notaBusca = notaEls.buscaInput.value;
    renderNotas();
  });
}

// ================= NEXUS IA (/api/ia/perguntar + HISTÓRICO DE CONVERSAS) =================
const btnTopbarIa = document.getElementById("btn-topbar-ia");
const iaWorkspace = document.getElementById("ia-workspace");
const btnIaToggleSidebar = document.getElementById("btn-ia-toggle-sidebar");
const iaSidebarSearch = document.getElementById("ia-sidebar-search");
const iaSecFavoritas = document.getElementById("ia-sec-favoritas");
const iaListaFavoritas = document.getElementById("ia-lista-favoritas");
const iaListaRecentes = document.getElementById("ia-lista-recentes");
const btnIaNova = document.getElementById("btn-ia-nova");
const btnIaNovaMini = document.getElementById("btn-ia-nova-mini");
const btnIaLimpar = document.getElementById("btn-ia-limpar");
const iaActiveTitleWrap = document.getElementById("ia-active-title-wrap");
const iaActiveTitleBtn = document.getElementById("ia-active-title-btn");
const iaChatHeaderActions = document.getElementById("ia-chat-header-actions");
const btnIaHeaderFav = document.getElementById("btn-ia-header-fav");
const btnIaHeaderRename = document.getElementById("btn-ia-header-rename");
const btnIaHeaderDelete = document.getElementById("btn-ia-header-delete");
const iaChatLog = document.getElementById("ia-chat-log");
const formIaPrompt = document.getElementById("form-ia-prompt");
const iaPromptInput = document.getElementById("ia-prompt-input");
const btnIaEnviar = document.getElementById("btn-ia-enviar");

let iaCarregando = false;
let iaConversas = [];
let iaConversaAtivaId = null;
let iaEditandoConversaId = null;
let iaBuscaConversa = "";

if (btnTopbarIa) {
  btnTopbarIa.addEventListener("click", () => aplicarNavegacao("ia"));
}

if (btnIaToggleSidebar && iaWorkspace) {
  btnIaToggleSidebar.addEventListener("click", () => {
    iaWorkspace.classList.toggle("sidebar-collapsed");
  });
}

function formatarTempoRelativoIa(isoStr) {
  if (!isoStr) return "";
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - dt.getTime()) / 1000));
  if (diffSec < 60) return "agora";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 30) return `${diffD}d`;
  const diffMo = Math.floor(diffD / 30);
  if (diffMo < 12) return `${diffMo}mês`;
  return `${Math.floor(diffMo / 12)}a`;
}

function obterConversaAtivaIa() {
  return iaConversas.find((c) => Number(c.id) === Number(iaConversaAtivaId)) || null;
}

function atualizarHeaderConversaIa() {
  const ativa = obterConversaAtivaIa();
  if (iaActiveTitleWrap) {
    iaActiveTitleWrap.innerHTML = "";
    const btn = document.createElement("button");
    btn.id = "ia-active-title-btn";
    btn.className = "ia-active-title-btn";
    btn.type = "button";
    btn.textContent = ativa ? ativa.titulo : "Nova conversa";
    btn.title = ativa ? "Clique para renomear a conversa" : "Envie uma mensagem para iniciar";
    if (ativa) {
      btn.addEventListener("click", () => iniciarRenomearHeaderIa());
    }
    iaActiveTitleWrap.appendChild(btn);
  }
  if (iaChatHeaderActions) {
    iaChatHeaderActions.classList.toggle("hidden", !ativa);
  }
  if (btnIaHeaderFav && ativa) {
    const isFav = Boolean(ativa.favorita);
    btnIaHeaderFav.textContent = isFav ? "★" : "☆";
    btnIaHeaderFav.classList.toggle("fav-on", isFav);
    btnIaHeaderFav.title = isFav ? "Remover dos favoritos" : "Favoritar conversa";
  }
}

function renderizarWelcomeIa() {
  if (!iaChatLog) return;
  iaChatLog.innerHTML = `
    <div class="ia-welcome-empty">
      <div class="ia-welcome-badge">✦ NEXUS IA</div>
      <h3>Como posso te ajudar hoje?</h3>
      <p>Faça qualquer pergunta abaixo — por exemplo: <em>"Quanto minha carteira rende até 2028 aportando R$ 1.750/mês?"</em> ou <em>"Quais jogos eu tenho abaixo de R$ 50?"</em></p>
    </div>
  `;
}

function iniciarNovaConversaIa() {
  iaConversaAtivaId = null;
  iaEditandoConversaId = null;
  renderizarWelcomeIa();
  atualizarHeaderConversaIa();
  renderizarListaConversasIa();
  if (iaPromptInput) iaPromptInput.focus();
}

function criarItemConversaEl(conv) {
  const isAtiva = Number(conv.id) === Number(iaConversaAtivaId);
  const isEditando = Number(conv.id) === Number(iaEditandoConversaId);
  const isFav = Boolean(conv.favorita);

  const row = document.createElement("div");
  row.className = `ia-conv-item${isAtiva ? " active" : ""}`;
  row.dataset.convId = String(conv.id);

  if (isEditando) {
    const input = document.createElement("input");
    input.type = "text";
    input.className = "ia-conv-rename-input";
    input.value = conv.titulo || "";
    input.maxLength = 160;
    let finalizado = false;
    const salvar = async () => {
      if (finalizado) return;
      finalizado = true;
      const novo = input.value.trim();
      iaEditandoConversaId = null;
      if (novo && novo !== conv.titulo) {
        await salvarRenomearConversaIa(conv.id, novo);
      } else {
        renderizarListaConversasIa();
      }
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        salvar();
      } else if (e.key === "Escape") {
        e.preventDefault();
        finalizado = true;
        iaEditandoConversaId = null;
        renderizarListaConversasIa();
      }
    });
    input.addEventListener("blur", salvar);
    input.addEventListener("click", (e) => e.stopPropagation());
    row.appendChild(input);
    requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
    return row;
  }

  const main = document.createElement("div");
  main.className = "ia-conv-item-main";
  if (isFav) {
    const star = document.createElement("span");
    star.className = "ia-conv-star-badge";
    star.textContent = "★";
    main.appendChild(star);
  }
  const titleSpan = document.createElement("span");
  titleSpan.className = "ia-conv-title";
  titleSpan.textContent = conv.titulo || "Conversa sem título";
  titleSpan.title = conv.titulo || "";
  main.appendChild(titleSpan);

  const timeSpan = document.createElement("span");
  timeSpan.className = "ia-conv-time";
  timeSpan.textContent = formatarTempoRelativoIa(conv.atualizadaEm || conv.criadaEm);

  const actions = document.createElement("div");
  actions.className = "ia-conv-actions";

  const btnFav = document.createElement("button");
  btnFav.type = "button";
  btnFav.className = `ia-conv-act-btn${isFav ? " fav-on" : ""}`;
  btnFav.textContent = isFav ? "★" : "☆";
  btnFav.title = isFav ? "Remover dos favoritos" : "Favoritar conversa";
  btnFav.addEventListener("click", (e) => {
    e.stopPropagation();
    alternarFavoritaConversaIa(conv.id);
  });

  const btnRename = document.createElement("button");
  btnRename.type = "button";
  btnRename.className = "ia-conv-act-btn";
  btnRename.textContent = "✎";
  btnRename.title = "Editar nome da conversa";
  btnRename.addEventListener("click", (e) => {
    e.stopPropagation();
    iaEditandoConversaId = conv.id;
    renderizarListaConversasIa();
  });

  const btnDel = document.createElement("button");
  btnDel.type = "button";
  btnDel.className = "ia-conv-act-btn danger";
  btnDel.textContent = "🗑";
  btnDel.title = "Excluir conversa";
  btnDel.addEventListener("click", (e) => {
    e.stopPropagation();
    excluirConversaIa(conv.id);
  });

  actions.append(btnFav, btnRename, btnDel);
  row.append(main, timeSpan, actions);

  row.addEventListener("click", () => {
    abrirConversaIa(conv.id);
  });
  row.addEventListener("dblclick", (e) => {
    e.stopPropagation();
    iaEditandoConversaId = conv.id;
    renderizarListaConversasIa();
  });

  return row;
}

function renderizarListaConversasIa() {
  if (!iaListaRecentes || !iaListaFavoritas || !iaSecFavoritas) return;
  const termo = iaBuscaConversa.trim().toLowerCase();
  const filtradas = termo
    ? iaConversas.filter((c) => String(c.titulo || "").toLowerCase().includes(termo))
    : iaConversas;

  const favoritas = filtradas.filter((c) => Boolean(c.favorita));
  const recentes = filtradas.filter((c) => !c.favorita);

  iaListaFavoritas.innerHTML = "";
  if (favoritas.length > 0) {
    iaSecFavoritas.classList.remove("hidden");
    favoritas.forEach((c) => iaListaFavoritas.appendChild(criarItemConversaEl(c)));
  } else {
    iaSecFavoritas.classList.add("hidden");
  }

  iaListaRecentes.innerHTML = "";
  if (recentes.length > 0) {
    recentes.forEach((c) => iaListaRecentes.appendChild(criarItemConversaEl(c)));
  } else {
    const empty = document.createElement("div");
    empty.className = "ia-conv-empty";
    empty.textContent = termo
      ? "Nenhuma conversa encontrada."
      : favoritas.length > 0
      ? "Outras conversas aparecerão aqui."
      : "Nenhuma conversa salva ainda.";
    iaListaRecentes.appendChild(empty);
  }
}

async function carregarConversasIa() {
  try {
    const lista = await apiRequest("/api/ia/conversas");
    iaConversas = Array.isArray(lista) ? lista : [];
    renderizarListaConversasIa();
    atualizarHeaderConversaIa();
  } catch (err) {
    // silencioso se usuário ainda não estiver autenticado
  }
}

async function abrirConversaIa(conversaId) {
  if (!conversaId) return;
  iaConversaAtivaId = Number(conversaId);
  iaEditandoConversaId = null;
  renderizarListaConversasIa();
  atualizarHeaderConversaIa();

  if (iaChatLog) {
    iaChatLog.innerHTML = `<div class="ia-conv-empty" style="margin:auto;">Carregando conversa...</div>`;
  }

  try {
    const data = await apiRequest(`/api/ia/conversas/${conversaId}/mensagens`);
    if (Number(iaConversaAtivaId) !== Number(conversaId)) return;
    if (data && data.conversa) {
      upsertConversaLocalIa(data.conversa);
    }
    const msgs = Array.isArray(data && data.mensagens) ? data.mensagens : [];
    if (!iaChatLog) return;
    iaChatLog.innerHTML = "";
    if (msgs.length === 0) {
      renderizarWelcomeIa();
    } else {
      msgs.forEach((m) => {
        const html = m.role === "assistant"
          ? formatarMarkdownSeguroIa(m.conteudo)
          : escapeHtml(m.conteudo);
        adicionarBolhaIa(m.role === "user" ? "user" : "assistant", html, m.meta || "");
      });
    }
    atualizarHeaderConversaIa();
  } catch (err) {
    showToast(err.message || "Não foi possível carregar a conversa.", "error");
    renderizarWelcomeIa();
  }
}

function upsertConversaLocalIa(conv) {
  if (!conv || conv.id == null) return;
  const idx = iaConversas.findIndex((c) => Number(c.id) === Number(conv.id));
  if (idx >= 0) {
    iaConversas[idx] = conv;
  } else {
    iaConversas.unshift(conv);
  }
  iaConversas.sort((a, b) => {
    const favDiff = (b.favorita ? 1 : 0) - (a.favorita ? 1 : 0);
    if (favDiff !== 0) return favDiff;
    return new Date(b.atualizadaEm || b.criadaEm || 0) - new Date(a.atualizadaEm || a.criadaEm || 0);
  });
}

async function salvarRenomearConversaIa(conversaId, novoTitulo) {
  try {
    const atualizada = await apiRequest(`/api/ia/conversas/${conversaId}`, {
      method: "PATCH",
      body: JSON.stringify({ titulo: novoTitulo }),
    });
    upsertConversaLocalIa(atualizada);
    renderizarListaConversasIa();
    atualizarHeaderConversaIa();
    showToast("Nome da conversa atualizado!", "success");
  } catch (err) {
    showToast(err.message || "Não foi possível renomear a conversa.", "error");
    renderizarListaConversasIa();
    atualizarHeaderConversaIa();
  }
}

async function alternarFavoritaConversaIa(conversaId) {
  const conv = iaConversas.find((c) => Number(c.id) === Number(conversaId));
  if (!conv) return;
  const novoEstado = !Boolean(conv.favorita);
  try {
    const atualizada = await apiRequest(`/api/ia/conversas/${conversaId}`, {
      method: "PATCH",
      body: JSON.stringify({ favorita: novoEstado }),
    });
    upsertConversaLocalIa(atualizada);
    renderizarListaConversasIa();
    atualizarHeaderConversaIa();
    showToast(novoEstado ? "Conversa favoritada!" : "Removida das favoritas.", "info");
  } catch (err) {
    showToast(err.message || "Erro ao atualizar favorita.", "error");
  }
}

async function excluirConversaIa(conversaId) {
  const conv = iaConversas.find((c) => Number(c.id) === Number(conversaId));
  const nome = conv ? conv.titulo : "esta conversa";
  if (!window.confirm(`Excluir "${nome}" e todo o histórico dela?`)) return;
  try {
    await apiRequest(`/api/ia/conversas/${conversaId}`, { method: "DELETE" });
    iaConversas = iaConversas.filter((c) => Number(c.id) !== Number(conversaId));
    if (Number(iaConversaAtivaId) === Number(conversaId)) {
      iniciarNovaConversaIa();
    } else {
      renderizarListaConversasIa();
      atualizarHeaderConversaIa();
    }
    showToast("Conversa excluída.", "info");
  } catch (err) {
    showToast(err.message || "Erro ao excluir conversa.", "error");
  }
}

function iniciarRenomearHeaderIa() {
  const ativa = obterConversaAtivaIa();
  if (!ativa || !iaActiveTitleWrap) return;
  iaActiveTitleWrap.innerHTML = "";
  const input = document.createElement("input");
  input.type = "text";
  input.className = "ia-active-title-input";
  input.value = ativa.titulo || "";
  input.maxLength = 160;
  let finalizado = false;
  const salvar = async () => {
    if (finalizado) return;
    finalizado = true;
    const novo = input.value.trim();
    if (novo && novo !== ativa.titulo) {
      await salvarRenomearConversaIa(ativa.id, novo);
    } else {
      atualizarHeaderConversaIa();
    }
  };
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      salvar();
    } else if (e.key === "Escape") {
      e.preventDefault();
      finalizado = true;
      atualizarHeaderConversaIa();
    }
  });
  input.addEventListener("blur", salvar);
  iaActiveTitleWrap.appendChild(input);
  input.focus();
  input.select();
}

function formatarMarkdownSeguroIa(raw) {
  const escaped = escapeHtml(String(raw || ""));
  const lines = escaped.split(/\r?\n/);
  let html = "";
  let inList = false;
  for (const line of lines) {
    const trimmed = line.trim();
    const isBullet = /^[-*•]\s+/.test(trimmed);
    const formatted = trimmed
      .replace(/^#{1,3}\s+(.+)$/, "<strong>$1</strong>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, '<code class="mono">$1</code>');
    if (isBullet) {
      if (!inList) { html += "<ul>"; inList = true; }
      html += `<li>${formatted.replace(/^[-*•]\s+/, "")}</li>`;
    } else {
      if (inList) { html += "</ul>"; inList = false; }
      if (trimmed === "") html += "<br/>";
      else html += `<div>${formatted}</div>`;
    }
  }
  if (inList) html += "</ul>";
  return html;
}

function adicionarBolhaIa(role, textoHtml, meta = "") {
  if (!iaChatLog) return null;
  const welcome = iaChatLog.querySelector(".ia-welcome-empty");
  if (welcome) welcome.remove();
  const wrap = document.createElement("div");
  wrap.className = `ia-msg ${role}`;
  wrap.innerHTML = `
    <div class="ia-msg-bubble">${textoHtml}</div>
    ${meta ? `<span class="ia-msg-meta">${escapeHtml(meta)}</span>` : ""}
  `;
  iaChatLog.appendChild(wrap);
  iaChatLog.scrollTop = iaChatLog.scrollHeight;
  return wrap;
}

async function enviarPerguntaIa(modo, textoUsuario, rotuloCard = "") {
  if (iaCarregando) return;
  iaCarregando = true;
  if (btnIaEnviar) btnIaEnviar.disabled = true;

  const exibicaoUser = textoUsuario || rotuloCard || "Análise inteligente";
  adicionarBolhaIa("user", escapeHtml(exibicaoUser), "Você");
  const loadingEl = adicionarBolhaIa("assistant", "✦ Analisando seus dados no Nexus K...", "Nexus IA");

  try {
    const res = await apiRequest("/api/ia/perguntar", {
      method: "POST",
      body: JSON.stringify({
        modo,
        pergunta: textoUsuario,
        conversaId: iaConversaAtivaId,
      }),
    });
    if (loadingEl) loadingEl.remove();
    adicionarBolhaIa(
      "assistant",
      formatarMarkdownSeguroIa(res && res.resposta ? res.resposta : "Sem resposta."),
      `Nexus IA • ${res && res.modelo ? res.modelo : "Gemini"}`
    );
    if (res && res.conversa) {
      iaConversaAtivaId = Number(res.conversa.id);
      upsertConversaLocalIa(res.conversa);
      renderizarListaConversasIa();
      atualizarHeaderConversaIa();
    } else if (res && res.conversaId) {
      iaConversaAtivaId = Number(res.conversaId);
      carregarConversasIa();
    }
  } catch (err) {
    if (loadingEl) loadingEl.remove();
    adicionarBolhaIa("assistant", escapeHtml(`Não consegui responder agora: ${err.message}`), "Erro");
  } finally {
    iaCarregando = false;
    if (btnIaEnviar) btnIaEnviar.disabled = false;
  }
}

if (formIaPrompt) {
  formIaPrompt.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = iaPromptInput ? iaPromptInput.value.trim() : "";
    if (!q) return;
    iaPromptInput.value = "";
    enviarPerguntaIa("LIVRE", q);
  });
}

if (btnIaNova) btnIaNova.addEventListener("click", iniciarNovaConversaIa);
if (btnIaNovaMini) btnIaNovaMini.addEventListener("click", iniciarNovaConversaIa);
if (btnIaLimpar) btnIaLimpar.addEventListener("click", iniciarNovaConversaIa);

if (iaSidebarSearch) {
  iaSidebarSearch.addEventListener("input", () => {
    iaBuscaConversa = iaSidebarSearch.value || "";
    renderizarListaConversasIa();
  });
}

if (btnIaHeaderFav) {
  btnIaHeaderFav.addEventListener("click", () => {
    if (iaConversaAtivaId) alternarFavoritaConversaIa(iaConversaAtivaId);
  });
}

if (btnIaHeaderRename) {
  btnIaHeaderRename.addEventListener("click", () => {
    if (iaConversaAtivaId) iniciarRenomearHeaderIa();
  });
}

if (btnIaHeaderDelete) {
  btnIaHeaderDelete.addEventListener("click", () => {
    if (iaConversaAtivaId) excluirConversaIa(iaConversaAtivaId);
  });
}

if (iaActiveTitleBtn) {
  iaActiveTitleBtn.addEventListener("click", () => {
    if (iaConversaAtivaId) iniciarRenomearHeaderIa();
  });
}

// ================= LER PRINT DE INVESTIMENTO COM IA (CONFERIR ANTES DE SALVAR) =================
const iaPrintEls = {
  btnAbrir: document.getElementById("btn-ia-ler-print"),
  modal: document.getElementById("modal-ia-print"),
  fileInput: document.getElementById("ia-print-file"),
  preview: document.getElementById("ia-print-preview"),
  placeholder: document.getElementById("ia-print-placeholder"),
  status: document.getElementById("ia-print-status"),
  lista: document.getElementById("ia-print-itens-list"),
  btnConfirmar: document.getElementById("btn-ia-print-confirmar"),
};
let iaPrintItensExtraidos = [];

function resetModalIaPrint() {
  iaPrintItensExtraidos = [];
  if (iaPrintEls.fileInput) iaPrintEls.fileInput.value = "";
  if (iaPrintEls.preview) { iaPrintEls.preview.src = ""; iaPrintEls.preview.classList.add("hidden"); }
  if (iaPrintEls.placeholder) iaPrintEls.placeholder.classList.remove("hidden");
  if (iaPrintEls.status) { iaPrintEls.status.textContent = ""; iaPrintEls.status.classList.add("hidden"); }
  if (iaPrintEls.lista) iaPrintEls.lista.innerHTML = "";
  if (iaPrintEls.btnConfirmar) iaPrintEls.btnConfirmar.classList.add("hidden");
}

if (iaPrintEls.btnAbrir) {
  iaPrintEls.btnAbrir.addEventListener("click", () => {
    resetModalIaPrint();
    if (iaPrintEls.modal) iaPrintEls.modal.classList.remove("hidden");
  });
}

function comprimirPrintParaBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler imagem"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida"));
      img.onload = () => {
        const maxDim = 1280;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderItensExtraidosPrint(itens) {
  if (!iaPrintEls.lista) return;
  iaPrintEls.lista.innerHTML = "";
  if (!Array.isArray(itens) || itens.length === 0) {
    if (iaPrintEls.btnConfirmar) iaPrintEls.btnConfirmar.classList.add("hidden");
    return;
  }

  itens.forEach((it, idx) => {
    const existente = it.ativoExistenteId != null;
    const acaoInit = it.acaoSugerida || (existente ? "COMPRA" : "NOVO");
    const totalCalc = (Number(it.quantidade) || 0) * (Number(it.precoUnitario) || 0);
    const card = document.createElement("div");
    card.className = "ia-print-item-card";
    card.dataset.idx = String(idx);
    card.innerHTML = `
      <div class="ia-print-item-top">
        <label class="ia-print-check">
          <input type="checkbox" class="iap-sel" checked />
          <span>${escapeHtml(it.ticker)} ${existente ? "(já existe na carteira)" : "(novo ativo)"}</span>
        </label>
        <span class="ia-print-total-pill mono iap-total-lbl">Total: ${formatarMoeda(totalCalc)}</span>
      </div>
      <div class="ia-print-grid">
        <label>
          Ação
          <select class="field-input iap-acao">
            ${existente ? `<option value="COMPRA"${acaoInit === "COMPRA" ? " selected" : ""}>Compra (recalcula PM)</option>` : ""}
            ${existente ? `<option value="VENDA"${acaoInit === "VENDA" ? " selected" : ""}>Venda</option>` : ""}
            <option value="NOVO"${acaoInit === "NOVO" ? " selected" : ""}>Novo Ativo</option>
          </select>
        </label>
        <label>
          Classe
          <select class="field-input iap-cat">
            <option value="ACOES_BR"${it.categoria === "ACOES_BR" ? " selected" : ""}>Ações BR</option>
            <option value="FIIS"${it.categoria === "FIIS" ? " selected" : ""}>FIIs</option>
            <option value="TESOURO_CDI"${it.categoria === "TESOURO_CDI" ? " selected" : ""}>Tesouro / CDI</option>
            <option value="STOCKS_EUA"${it.categoria === "STOCKS_EUA" ? " selected" : ""}>Stocks EUA</option>
            <option value="CRIPTO"${it.categoria === "CRIPTO" ? " selected" : ""}>Cripto</option>
          </select>
        </label>
        <label>
          Ticker
          <input class="field-input mono iap-ticker" type="text" value="${escapeHtml(it.ticker || "")}" />
        </label>
        <label>
          Nome
          <input class="field-input iap-nome" type="text" value="${escapeHtml(it.nome || it.ticker || "")}" />
        </label>
        <label>
          Quantidade
          <input class="field-input mono iap-qtd" type="number" step="any" min="0" value="${Number(it.quantidade || 0)}" />
        </label>
        <label>
          Preço Unitário
          <input class="field-input mono iap-preco" type="number" step="any" min="0" value="${Number(it.precoUnitario || 0)}" />
        </label>
      </div>
    `;
    const qtdEl = card.querySelector(".iap-qtd");
    const prEl = card.querySelector(".iap-preco");
    const totEl = card.querySelector(".iap-total-lbl");
    const recalc = () => {
      const t = (Number(qtdEl.value) || 0) * (Number(prEl.value) || 0);
      totEl.textContent = `Total: ${formatarMoeda(t)}`;
    };
    qtdEl.addEventListener("input", recalc);
    prEl.addEventListener("input", recalc);
    iaPrintEls.lista.appendChild(card);
  });

  if (iaPrintEls.btnConfirmar) {
    iaPrintEls.btnConfirmar.textContent = itens.length > 1 ? `✓ Confirmar e Salvar (${itens.length})` : "✓ Confirmar e Salvar";
    iaPrintEls.btnConfirmar.classList.remove("hidden");
  }
}

async function processarArquivoPrintIa(file) {
  if (!file || !file.type || !file.type.startsWith("image/")) {
    showToast("Envie uma imagem (PNG, JPG ou WebP).", "error");
    return;
  }
  try {
    const dataUrl = await comprimirPrintParaBase64(file);
    if (iaPrintEls.preview) { iaPrintEls.preview.src = dataUrl; iaPrintEls.preview.classList.remove("hidden"); }
    if (iaPrintEls.placeholder) iaPrintEls.placeholder.classList.add("hidden");
    if (iaPrintEls.status) {
      iaPrintEls.status.textContent = "✦ Gemini está lendo o print e montando os valores para sua conferência...";
      iaPrintEls.status.classList.remove("hidden");
    }
    if (iaPrintEls.lista) iaPrintEls.lista.innerHTML = "";
    if (iaPrintEls.btnConfirmar) iaPrintEls.btnConfirmar.classList.add("hidden");

    const res = await apiRequest("/api/ia/ler-print-ativo", {
      method: "POST",
      body: JSON.stringify({ imagemBase64: dataUrl, mimeType: "image/jpeg" }),
    });

    iaPrintItensExtraidos = Array.isArray(res && res.itens) ? res.itens : [];
    if (iaPrintEls.status) {
      iaPrintEls.status.textContent = iaPrintItensExtraidos.length > 0
        ? `✦ ${res.resumo || "Confira os campos abaixo e clique em Confirmar e Salvar."}`
        : `Não encontrei ativos neste print. ${res && res.resumo ? res.resumo : ""}`;
    }
    renderItensExtraidosPrint(iaPrintItensExtraidos);
  } catch (err) {
    if (iaPrintEls.status) {
      iaPrintEls.status.textContent = `Erro ao ler print: ${err.message}`;
      iaPrintEls.status.classList.remove("hidden");
    }
  }
}

if (iaPrintEls.fileInput) {
  iaPrintEls.fileInput.addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) processarArquivoPrintIa(f);
  });
}

// Permite colar print direto com Ctrl + V enquanto o modal estiver aberto!
document.addEventListener("paste", (e) => {
  if (!iaPrintEls.modal || iaPrintEls.modal.classList.contains("hidden")) return;
  const items = e.clipboardData && e.clipboardData.items;
  if (!items) return;
  for (const item of items) {
    if (item.type && item.type.startsWith("image/")) {
      const f = item.getAsFile();
      if (f) {
        e.preventDefault();
        processarArquivoPrintIa(f);
        break;
      }
    }
  }
});

if (iaPrintEls.btnConfirmar) {
  iaPrintEls.btnConfirmar.addEventListener("click", async () => {
    const cards = Array.from(iaPrintEls.lista ? iaPrintEls.lista.querySelectorAll(".ia-print-item-card") : []);
    const selecionados = cards.filter((c) => c.querySelector(".iap-sel")?.checked);
    if (selecionados.length === 0) {
      showToast("Marque pelo menos um item para salvar.", "error");
      return;
    }

    iaPrintEls.btnConfirmar.disabled = true;
    let salvos = 0;
    try {
      for (const card of selecionados) {
        const idx = Number(card.dataset.idx);
        const orig = iaPrintItensExtraidos[idx] || {};
        const acao = card.querySelector(".iap-acao").value;
        const cat = card.querySelector(".iap-cat").value;
        const ticker = card.querySelector(".iap-ticker").value.trim().toUpperCase();
        const nome = card.querySelector(".iap-nome").value.trim() || ticker;
        const qtd = Number(card.querySelector(".iap-qtd").value) || 0;
        const preco = Number(card.querySelector(".iap-preco").value) || 0;
        if (!ticker || qtd <= 0) continue;

        if ((acao === "COMPRA" || acao === "VENDA") && orig.ativoExistenteId) {
          await apiRequest(`${API_CARTEIRA}/${orig.ativoExistenteId}/lancamento`, {
            method: "POST",
            body: JSON.stringify({
              tipo: acao,
              quantidade: qtd,
              precoCompra: preco,
              valorTotal: Math.round(qtd * preco * 100) / 100,
              observacao: "Importado via Print (IA)",
            }),
          });
        } else {
          await apiRequest(API_CARTEIRA, {
            method: "POST",
            body: JSON.stringify({
              ticker,
              nome,
              categoria: cat,
              quantidade: qtd,
              precoMedio: preco,
              precoAtualManual: cat === "TESOURO_CDI" ? preco : null,
            }),
          });
        }
        salvos++;
      }
      fecharModais();
      await carregarCarteira(true);
      showToast(`${salvos} ativo(s) salvo(s) na carteira com sucesso!`, "success");
    } catch (err) {
      showToast(`Erro ao salvar (${err.message})`, "error");
    } finally {
      iaPrintEls.btnConfirmar.disabled = false;
    }
  });
}

verificarSessao();
