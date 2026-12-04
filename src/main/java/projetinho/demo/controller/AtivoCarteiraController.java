package projetinho.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.AtivoCarteira;
import projetinho.demo.entity.Usuario;
import projetinho.demo.repository.AtivoCarteiraRepository;
import projetinho.demo.security.AuthHelper;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/carteira")
public class AtivoCarteiraController {

    private static final Set<String> CATEGORIAS_VALIDAS = Set.of(
            "ACOES_BR", "STOCKS_EUA", "CRIPTO", "TESOURO_CDI"
    );

    private static final Pattern REGEX_MARKET_PRICE = Pattern.compile("\"regularMarketPrice\"\\s*:\\s*([0-9]+(?:\\.[0-9]+)?)");

    private record CotacaoCache(Double preco, Instant expiraEm) {}

    private final AtivoCarteiraRepository repository;
    private final AuthHelper authHelper;
    private final Map<String, CotacaoCache> cacheCotacoes = new ConcurrentHashMap<>();

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    public AtivoCarteiraController(AtivoCarteiraRepository repository, AuthHelper authHelper) {
        this.repository = repository;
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
        return repository.save(ativo);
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

        double qtdNova = body.get("quantidade") != null ? Double.parseDouble(String.valueOf(body.get("quantidade"))) : 0.0;
        double precoCompra = body.get("precoCompra") != null ? Double.parseDouble(String.valueOf(body.get("precoCompra"))) : 0.0;
        if (qtdNova <= 0 || precoCompra < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe quantidade e preço válidos.");
        }

        double qtdAtual = ativo.getQuantidade() != null ? ativo.getQuantidade() : 0.0;
        double pmAtual = ativo.getPrecoMedio() != null ? ativo.getPrecoMedio() : 0.0;
        double novaQtdTotal = qtdAtual + qtdNova;
        double novoPm = novaQtdTotal > 0 ? ((qtdAtual * pmAtual) + (qtdNova * precoCompra)) / novaQtdTotal : precoCompra;

        ativo.setQuantidade(novaQtdTotal);
        ativo.setPrecoMedio(Math.round(novoPm * 100.0) / 100.0);
        return repository.save(ativo);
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
            case "ACOES_BR" -> {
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
