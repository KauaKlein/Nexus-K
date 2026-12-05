package projetinho.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.AtivoCarteira;
import projetinho.demo.entity.MovimentacaoCarteira;
import projetinho.demo.entity.Usuario;
import projetinho.demo.repository.AtivoCarteiraRepository;
import projetinho.demo.repository.MovimentacaoCarteiraRepository;
import projetinho.demo.security.AuthHelper;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/carteira")
public class AtivoCarteiraController {

    private static final Set<String> CATEGORIAS_VALIDAS = Set.of(
            "ACOES_BR", "FIIS", "STOCKS_EUA", "CRIPTO", "TESOURO_CDI"
    );

    private static final Pattern REGEX_MARKET_PRICE = Pattern.compile("\"regularMarketPrice\"\\s*:\\s*([0-9]+(?:\\.[0-9]+)?)");

    private record CotacaoCache(Double preco, Instant expiraEm) {}

    private final AtivoCarteiraRepository repository;
    private final MovimentacaoCarteiraRepository movRepository;
    private final AuthHelper authHelper;
    private final Map<String, CotacaoCache> cacheCotacoes = new ConcurrentHashMap<>();

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    public AtivoCarteiraController(AtivoCarteiraRepository repository,
                                   MovimentacaoCarteiraRepository movRepository,
                                   AuthHelper authHelper) {
        this.repository = repository;
        this.movRepository = movRepository;
        this.authHelper = authHelper;
    }

    @GetMapping
    public List<Map<String, Object>> listar(@RequestParam(defaultValue = "true") boolean comCotacao) {
        Usuario u = authHelper.exigirPermissao("carteira");
        List<AtivoCarteira> ativos = repository.findByUsuarioIdOrderByIdDesc(u.getId());
        Double dolarBrl = comCotacao ? buscarCotacaoYahoo("USDBRL=X") : null;
        if (dolarBrl == null || dolarBrl <= 0) {
            dolarBrl = 5.65;
        }

        List<Map<String, Object>> resposta = new ArrayList<>();
        for (AtivoCarteira a : ativos) {
            Map<String, Object> dto = new LinkedHashMap<>();
            dto.put("id", a.getId());
            dto.put("ticker", a.getTicker());
            dto.put("nome", a.getNome());
            dto.put("categoria", a.getCategoria());
            dto.put("quantidade", a.getQuantidade());
            dto.put("precoMedio", a.getPrecoMedio());
            dto.put("precoAtualManual", a.getPrecoAtualManual());
            dto.put("precoTeto", a.getPrecoTeto());
            dto.put("acaoMeta", a.getAcaoMeta());
            dto.put("logoUrl", a.getLogoUrl() != null ? a.getLogoUrl() : "");
            dto.put("observacao", a.getObservacao() != null ? a.getObservacao() : "");

            Double cotacaoAoVivo = null;
            if (comCotacao && !"TESOURO_CDI".equals(a.getCategoria())) {
                cotacaoAoVivo = buscarCotacaoAtivo(a.getTicker(), a.getCategoria(), dolarBrl);
            }
            Double precoAtual = cotacaoAoVivo != null
                    ? cotacaoAoVivo
                    : (a.getPrecoAtualManual() != null && a.getPrecoAtualManual() > 0 ? a.getPrecoAtualManual() : a.getPrecoMedio());

            dto.put("cotacaoAoVivo", cotacaoAoVivo);
            dto.put("precoAtual", precoAtual);
            dto.put("dolarBrl", dolarBrl);
            resposta.add(dto);
        }
        return resposta;
    }

    @PostMapping
    public AtivoCarteira criar(@RequestBody AtivoCarteira payload) {
        Usuario u = authHelper.exigirPermissao("carteira");
        AtivoCarteira ativo = new AtivoCarteira();
        ativo.setUsuarioId(u.getId());
        aplicarCampos(ativo, payload);
        AtivoCarteira salvo = repository.save(ativo);

        if (salvo.getQuantidade() != null && salvo.getQuantidade() > 0 && salvo.getPrecoMedio() != null && salvo.getPrecoMedio() > 0) {
            MovimentacaoCarteira mov = new MovimentacaoCarteira();
            mov.setUsuarioId(u.getId());
            mov.setAtivoId(salvo.getId());
            mov.setTicker(salvo.getTicker());
            mov.setCategoria(salvo.getCategoria());
            mov.setTipo("COMPRA");
            mov.setQuantidade(salvo.getQuantidade());
            mov.setPrecoUnitario(salvo.getPrecoMedio());
            mov.setValorTotal(Math.round(salvo.getQuantidade() * salvo.getPrecoMedio() * 100.0) / 100.0);
            mov.setDataOperacao(LocalDate.now());
            mov.setObservacao("Posição inicial");
            movRepository.save(mov);
        }
        return salvo;
    }

    @PutMapping("/{id}")
    public AtivoCarteira atualizar(@PathVariable Long id, @RequestBody AtivoCarteira payload) {
        Usuario u = authHelper.exigirPermissao("carteira");
        AtivoCarteira existente = repository.findByIdAndUsuarioId(id, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ativo não encontrado."));
        aplicarCampos(existente, payload);
        return repository.save(existente);
    }

    @PostMapping("/{id}/aporte")
    public AtivoCarteira registrarAporte(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Usuario u = authHelper.exigirPermissao("carteira");
        AtivoCarteira ativo = repository.findByIdAndUsuarioId(id, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ativo não encontrado."));

        String tipo = body.get("tipo") != null ? String.valueOf(body.get("tipo")).trim().toUpperCase() : "COMPRA";
        double qtdNova = parseDoubleSafe(body.get("quantidade"), 0.0);
        double precoCompra = parseDoubleSafe(body.get("precoCompra"), -1.0);
        double valorTotal = parseDoubleSafe(body.get("valorTotal"), -1.0);
        LocalDate dataOp = parseDateSafe(body.get("dataOperacao"));
        String obs = body.get("observacao") != null ? String.valueOf(body.get("observacao")).trim() : "";

        // Registro de Dividendo / JCP (não altera quantidade nem PM)
        if ("DIVIDENDO".equals(tipo) || "JCP".equals(tipo)) {
            double valorProvento = valorTotal > 0 ? valorTotal : (precoCompra > 0 ? precoCompra : 0.0);
            if (valorProvento <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o valor recebido do provento.");
            }
            MovimentacaoCarteira mov = new MovimentacaoCarteira();
            mov.setUsuarioId(u.getId());
            mov.setAtivoId(ativo.getId());
            mov.setTicker(ativo.getTicker());
            mov.setCategoria(ativo.getCategoria());
            mov.setTipo(tipo);
            mov.setQuantidade(ativo.getQuantidade() != null ? ativo.getQuantidade() : 0.0);
            mov.setPrecoUnitario(0.0);
            mov.setValorTotal(Math.round(valorProvento * 100.0) / 100.0);
            mov.setDataOperacao(dataOp);
            mov.setObservacao(obs);
            movRepository.save(mov);
            return ativo;
        }

        if (qtdNova <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe uma quantidade válida.");
        }
        if (precoCompra < 0 && valorTotal >= 0) {
            precoCompra = valorTotal / qtdNova;
        }
        if (!"VENDA".equals(tipo) && precoCompra < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o preço unitário ou valor total válido.");
        }

        double qtdAtual = ativo.getQuantidade() != null ? ativo.getQuantidade() : 0.0;
        double pmAtual = ativo.getPrecoMedio() != null ? ativo.getPrecoMedio() : 0.0;

        if ("VENDA".equals(tipo)) {
            if (qtdNova > qtdAtual + 1e-8) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantidade de venda maior que a posição atual.");
            }
            double novaQtdTotal = Math.max(0.0, Math.round((qtdAtual - qtdNova) * 1e8) / 1e8);
            ativo.setQuantidade(novaQtdTotal);
            AtivoCarteira salvo = repository.save(ativo);

            double totalVenda = valorTotal > 0 ? valorTotal : (precoCompra > 0 ? qtdNova * precoCompra : 0.0);
            double precoVendaUnit = totalVenda > 0 ? totalVenda / qtdNova : Math.max(0.0, precoCompra);
            Double lucroRealizado = totalVenda > 0
                    ? Math.round((totalVenda - (qtdNova * pmAtual)) * 100.0) / 100.0
                    : null;

            MovimentacaoCarteira mov = new MovimentacaoCarteira();
            mov.setUsuarioId(u.getId());
            mov.setAtivoId(salvo.getId());
            mov.setTicker(salvo.getTicker());
            mov.setCategoria(salvo.getCategoria());
            mov.setTipo("VENDA");
            mov.setQuantidade(qtdNova);
            mov.setPrecoUnitario(Math.round(precoVendaUnit * 100.0) / 100.0);
            mov.setValorTotal(Math.round(totalVenda * 100.0) / 100.0);
            mov.setLucroRealizado(lucroRealizado);
            mov.setDataOperacao(dataOp);
            mov.setObservacao(obs);
            movRepository.save(mov);
            return salvo;
        }

        double novaQtdTotal = Math.round((qtdAtual + qtdNova) * 1e8) / 1e8;
        double custoNovo = valorTotal >= 0 ? valorTotal : (qtdNova * precoCompra);
        double novoPm = novaQtdTotal > 0 ? ((qtdAtual * pmAtual) + custoNovo) / novaQtdTotal : precoCompra;

        ativo.setQuantidade(novaQtdTotal);
        ativo.setPrecoMedio(Math.round(novoPm * 100.0) / 100.0);
        AtivoCarteira salvo = repository.save(ativo);

        MovimentacaoCarteira mov = new MovimentacaoCarteira();
        mov.setUsuarioId(u.getId());
        mov.setAtivoId(salvo.getId());
        mov.setTicker(salvo.getTicker());
        mov.setCategoria(salvo.getCategoria());
        mov.setTipo("COMPRA");
        mov.setQuantidade(qtdNova);
        mov.setPrecoUnitario(Math.round((custoNovo / qtdNova) * 100.0) / 100.0);
        mov.setValorTotal(Math.round(custoNovo * 100.0) / 100.0);
        mov.setDataOperacao(dataOp);
        mov.setObservacao(obs);
        movRepository.save(mov);
        return salvo;
    }

    @GetMapping("/movimentacoes")
    public Map<String, Object> listarMovimentacoes() {
        Usuario u = authHelper.exigirPermissao("carteira");
        List<MovimentacaoCarteira> lista = movRepository.findByUsuarioIdOrderByDataOperacaoDescIdDesc(u.getId());
        YearMonth mesAtual = YearMonth.now();

        double proventosMes = 0.0;
        double proventosTotal = 0.0;
        double lucroRealizadoTotal = 0.0;

        for (MovimentacaoCarteira m : lista) {
            if ("DIVIDENDO".equals(m.getTipo()) || "JCP".equals(m.getTipo())) {
                double val = m.getValorTotal() != null ? m.getValorTotal() : 0.0;
                proventosTotal += val;
                if (m.getDataOperacao() != null && YearMonth.from(m.getDataOperacao()).equals(mesAtual)) {
                    proventosMes += val;
                }
            } else if ("VENDA".equals(m.getTipo()) && m.getLucroRealizado() != null) {
                lucroRealizadoTotal += m.getLucroRealizado();
            }
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("itens", lista);
        resp.put("proventosMes", Math.round(proventosMes * 100.0) / 100.0);
        resp.put("proventosTotal", Math.round(proventosTotal * 100.0) / 100.0);
        resp.put("lucroRealizadoTotal", Math.round(lucroRealizadoTotal * 100.0) / 100.0);
        return resp;
    }

    @DeleteMapping("/movimentacoes/{movId}")
    public void deletarMovimentacao(@PathVariable Long movId) {
        Usuario u = authHelper.exigirPermissao("carteira");
        MovimentacaoCarteira existente = movRepository.findByIdAndUsuarioId(movId, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Movimentação não encontrada."));
        movRepository.delete(existente);
    }

    @GetMapping("/exportar")
    public Map<String, Object> exportarCarteira() {
        Usuario u = authHelper.exigirPermissao("carteira");
        List<Map<String, Object>> ativosDto = repository.findByUsuarioIdOrderByIdDesc(u.getId()).stream().map(a -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("ticker", a.getTicker());
            m.put("nome", a.getNome());
            m.put("categoria", a.getCategoria());
            m.put("quantidade", a.getQuantidade());
            m.put("precoMedio", a.getPrecoMedio());
            m.put("precoAtualManual", a.getPrecoAtualManual());
            m.put("precoTeto", a.getPrecoTeto());
            m.put("acaoMeta", a.getAcaoMeta());
            m.put("logoUrl", a.getLogoUrl());
            m.put("observacao", a.getObservacao());
            return m;
        }).toList();

        List<Map<String, Object>> movsDto = movRepository.findByUsuarioIdOrderByDataOperacaoAscIdAsc(u.getId()).stream().map(mv -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("ticker", mv.getTicker());
            m.put("categoria", mv.getCategoria());
            m.put("tipo", mv.getTipo());
            m.put("quantidade", mv.getQuantidade());
            m.put("precoUnitario", mv.getPrecoUnitario());
            m.put("valorTotal", mv.getValorTotal());
            m.put("lucroRealizado", mv.getLucroRealizado());
            m.put("dataOperacao", mv.getDataOperacao() != null ? mv.getDataOperacao().toString() : null);
            m.put("observacao", mv.getObservacao());
            return m;
        }).toList();

        Map<String, Object> backup = new LinkedHashMap<>();
        backup.put("versao", "nexus-k-backup-v1");
        backup.put("exportadoEm", Instant.now().toString());
        backup.put("ativos", ativosDto);
        backup.put("movimentacoes", movsDto);
        return backup;
    }

    @PostMapping("/importar")
    @SuppressWarnings("unchecked")
    public Map<String, Object> importarCarteira(@RequestBody Map<String, Object> body) {
        Usuario u = authHelper.exigirPermissao("carteira");
        List<Map<String, Object>> ativosRaw = body.get("ativos") instanceof List<?> list
                ? (List<Map<String, Object>>) list : List.of();
        List<Map<String, Object>> movsRaw = body.get("movimentacoes") instanceof List<?> list
                ? (List<Map<String, Object>>) list : List.of();

        List<AtivoCarteira> existentes = repository.findByUsuarioIdOrderByIdDesc(u.getId());
        Map<String, AtivoCarteira> porChave = new HashMap<>();
        for (AtivoCarteira e : existentes) {
            porChave.put((e.getTicker() + "|" + e.getCategoria()).toUpperCase(), e);
        }

        int criados = 0;
        int atualizados = 0;
        for (Map<String, Object> item : ativosRaw) {
            String ticker = item.get("ticker") != null ? String.valueOf(item.get("ticker")).trim().toUpperCase() : "";
            String cat = item.get("categoria") != null ? String.valueOf(item.get("categoria")).trim().toUpperCase() : "ACOES_BR";
            if (ticker.isBlank() || !CATEGORIAS_VALIDAS.contains(cat)) continue;

            AtivoCarteira alvo = porChave.get(ticker + "|" + cat);
            if (alvo == null) {
                alvo = new AtivoCarteira();
                alvo.setUsuarioId(u.getId());
                criados++;
            } else {
                atualizados++;
            }
            alvo.setTicker(ticker);
            alvo.setNome(item.get("nome") != null && !String.valueOf(item.get("nome")).isBlank() ? String.valueOf(item.get("nome")).trim() : ticker);
            alvo.setCategoria(cat);
            alvo.setQuantidade(parseDoubleSafe(item.get("quantidade"), 0.0));
            alvo.setPrecoMedio(parseDoubleSafe(item.get("precoMedio"), 0.0));
            double pManual = parseDoubleSafe(item.get("precoAtualManual"), -1.0);
            alvo.setPrecoAtualManual(pManual >= 0 ? pManual : null);
            double pTeto = parseDoubleSafe(item.get("precoTeto"), -1.0);
            alvo.setPrecoTeto(pTeto > 0 ? pTeto : null);
            alvo.setAcaoMeta(item.get("acaoMeta") != null ? String.valueOf(item.get("acaoMeta")).trim().toUpperCase() : "VENDER");
            alvo.setLogoUrl(item.get("logoUrl") != null ? String.valueOf(item.get("logoUrl")).trim() : "");
            alvo.setObservacao(item.get("observacao") != null ? String.valueOf(item.get("observacao")).trim() : "");
            repository.save(alvo);
        }

        int movsImportadas = 0;
        for (Map<String, Object> mv : movsRaw) {
            String ticker = mv.get("ticker") != null ? String.valueOf(mv.get("ticker")).trim().toUpperCase() : "";
            String tipo = mv.get("tipo") != null ? String.valueOf(mv.get("tipo")).trim().toUpperCase() : "COMPRA";
            if (ticker.isBlank()) continue;
            MovimentacaoCarteira nova = new MovimentacaoCarteira();
            nova.setUsuarioId(u.getId());
            nova.setTicker(ticker);
            String cat = mv.get("categoria") != null ? String.valueOf(mv.get("categoria")).trim().toUpperCase() : "ACOES_BR";
            nova.setCategoria(CATEGORIAS_VALIDAS.contains(cat) ? cat : "ACOES_BR");
            nova.setTipo(tipo);
            nova.setQuantidade(parseDoubleSafe(mv.get("quantidade"), 0.0));
            nova.setPrecoUnitario(parseDoubleSafe(mv.get("precoUnitario"), 0.0));
            nova.setValorTotal(parseDoubleSafe(mv.get("valorTotal"), 0.0));
            if (mv.get("lucroRealizado") != null) {
                nova.setLucroRealizado(parseDoubleSafe(mv.get("lucroRealizado"), 0.0));
            }
            nova.setDataOperacao(parseDateSafe(mv.get("dataOperacao")));
            nova.setObservacao(mv.get("observacao") != null ? String.valueOf(mv.get("observacao")).trim() : "");
            movRepository.save(nova);
            movsImportadas++;
        }

        return Map.of("criados", criados, "atualizados", atualizados, "movimentacoes", movsImportadas);
    }

    private double parseDoubleSafe(Object raw, double fallback) {
        if (raw == null) return fallback;
        String s = String.valueOf(raw).trim();
        if (s.isBlank() || "null".equalsIgnoreCase(s)) return fallback;
        try {
            return Double.parseDouble(s.replace(",", "."));
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private LocalDate parseDateSafe(Object raw) {
        if (raw == null) return LocalDate.now();
        String s = String.valueOf(raw).trim();
        if (s.isBlank() || "null".equalsIgnoreCase(s)) return LocalDate.now();
        try {
            return LocalDate.parse(s.substring(0, Math.min(10, s.length())));
        } catch (Exception e) {
            return LocalDate.now();
        }
    }

    @DeleteMapping("/{id}")
    public void deletar(@PathVariable Long id) {
        Usuario u = authHelper.exigirPermissao("carteira");
        AtivoCarteira existente = repository.findByIdAndUsuarioId(id, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ativo não encontrado."));
        repository.delete(existente);
    }

    private void aplicarCampos(AtivoCarteira destino, AtivoCarteira origem) {
        String ticker = origem.getTicker() != null ? origem.getTicker().trim().toUpperCase() : "ATIVO";
        destino.setTicker(ticker);
        destino.setNome(origem.getNome() != null && !origem.getNome().isBlank() ? origem.getNome().trim() : ticker);
        String cat = origem.getCategoria() != null ? origem.getCategoria().trim().toUpperCase() : "ACOES_BR";
        destino.setCategoria(CATEGORIAS_VALIDAS.contains(cat) ? cat : "ACOES_BR");
        destino.setQuantidade(origem.getQuantidade() != null ? origem.getQuantidade() : 0.0);
        destino.setPrecoMedio(origem.getPrecoMedio() != null ? origem.getPrecoMedio() : 0.0);
        destino.setPrecoAtualManual(origem.getPrecoAtualManual());
        destino.setPrecoTeto(origem.getPrecoTeto());
        destino.setAcaoMeta(origem.getAcaoMeta() != null && !origem.getAcaoMeta().isBlank() ? origem.getAcaoMeta().trim().toUpperCase() : "VENDER");
        destino.setLogoUrl(origem.getLogoUrl() != null ? origem.getLogoUrl().trim() : "");
        destino.setObservacao(origem.getObservacao() != null ? origem.getObservacao().trim() : "");
    }

    private Double buscarCotacaoAtivo(String ticker, String categoria, double dolarBrl) {
        if (ticker == null || ticker.isBlank()) return null;
        String clean = ticker.trim().toUpperCase();
        if (clean.contains(":")) {
            clean = clean.substring(clean.indexOf(":") + 1);
        }

        return switch (categoria) {
            case "ACOES_BR", "FIIS" -> {
                String yahooSym = clean.endsWith(".SA") ? clean : clean + ".SA";
                yield buscarCotacaoYahoo(yahooSym);
            }
            case "STOCKS_EUA" -> {
                Double usd = buscarCotacaoYahoo(clean);
                yield usd != null ? Math.round(usd * dolarBrl * 100.0) / 100.0 : null;
            }
            case "CRIPTO" -> {
                String base = clean.replace("USDT", "").replace("USD", "").replace("-BRL", "").replace("-USD", "");
                Double brl = buscarCotacaoYahoo(base + "-BRL");
                if (brl != null) yield brl;
                Double usd = buscarCotacaoYahoo(base + "-USD");
                yield usd != null ? Math.round(usd * dolarBrl * 100.0) / 100.0 : null;
            }
            default -> null;
        };
    }

    private Double buscarCotacaoYahoo(String symbol) {
        CotacaoCache cached = cacheCotacoes.get(symbol);
        if (cached != null && Instant.now().isBefore(cached.expiraEm())) {
            return cached.preco();
        }
        try {
            String url = "https://query1.finance.yahoo.com/v8/finance/chart/"
                    + URLEncoder.encode(symbol, StandardCharsets.UTF_8)
                    + "?interval=1d&range=1d";
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(4))
                    .header("User-Agent", "Mozilla/5.0 (NexusK)")
                    .GET()
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() == 200 && resp.body() != null) {
                Matcher m = REGEX_MARKET_PRICE.matcher(resp.body());
                if (m.find()) {
                    double price = Double.parseDouble(m.group(1));
                    cacheCotacoes.put(symbol, new CotacaoCache(price, Instant.now().plus(Duration.ofMinutes(3))));
                    return price;
                }
            }
        } catch (Exception ignored) {
        }
        return cached != null ? cached.preco() : null;
    }
}
