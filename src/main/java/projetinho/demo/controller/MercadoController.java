package projetinho.demo.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

import javax.xml.parsers.DocumentBuilderFactory;
import java.io.InputStream;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/mercado")
public class MercadoController {

    private static final String RSS_URL =
            "https://news.google.com/rss/search?q=(ibovespa+OR+dolar+OR+bitcoin+OR+selic+mercado+financeiro)+when:1d&hl=pt-BR&gl=BR&ceid=BR:pt-419";

    private static final int MAX_NOTICIAS = 6;
    private static final Pattern REGEX_PRICE = Pattern.compile("\"regularMarketPrice\"\\s*:\\s*([0-9]+(?:\\.[0-9]+)?)");
    private static final Pattern REGEX_PREV = Pattern.compile("\"chartPreviousClose\"\\s*:\\s*([0-9]+(?:\\.[0-9]+)?)");
    private static final Pattern REGEX_PREV_ALT = Pattern.compile("\"previousClose\"\\s*:\\s*([0-9]+(?:\\.[0-9]+)?)");
    private static final Pattern REGEX_CURRENCY = Pattern.compile("\"currency\"\\s*:\\s*\"([A-Z]+)\"");

    private record QuoteCache(Map<String, Object> data, Instant expiraEm) {}

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    private final Map<String, QuoteCache> cacheCotacoes = new ConcurrentHashMap<>();
    private List<Map<String, String>> cacheNoticias = List.of();
    private Instant cacheExpiraEm = Instant.EPOCH;

    @GetMapping("/cotacoes")
    public Map<String, Map<String, Object>> listarCotacoes(@RequestParam(defaultValue = "") String symbols) {
        if (symbols == null || symbols.isBlank()) {
            return Map.of();
        }
        List<String> lista = Arrays.stream(symbols.split(","))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .distinct()
                .limit(30)
                .toList();

        List<CompletableFuture<Map.Entry<String, Map<String, Object>>>> futures = lista.stream()
                .map(sym -> CompletableFuture.supplyAsync(() -> Map.entry(sym, buscarCotacaoDetalhada(sym))))
                .toList();

        Map<String, Map<String, Object>> resultado = new LinkedHashMap<>();
        for (CompletableFuture<Map.Entry<String, Map<String, Object>>> f : futures) {
            try {
                Map.Entry<String, Map<String, Object>> entry = f.join();
                if (entry.getValue() != null && !entry.getValue().isEmpty()) {
                    resultado.put(entry.getKey(), entry.getValue());
                }
            } catch (Exception ignored) {
            }
        }
        return resultado;
    }

    private Map<String, Object> buscarCotacaoDetalhada(String tvSymbol) {
        String key = tvSymbol.trim().toUpperCase();
        QuoteCache cached = cacheCotacoes.get(key);
        if (cached != null && Instant.now().isBefore(cached.expiraEm())) {
            return cached.data();
        }

        String yahooSym = converterParaYahoo(key);
        try {
            String url = "https://query1.finance.yahoo.com/v8/finance/chart/"
                    + URLEncoder.encode(yahooSym, StandardCharsets.UTF_8)
                    + "?interval=1d&range=1d";
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(4))
                    .header("User-Agent", "Mozilla/5.0 (NexusK)")
                    .GET()
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() == 200 && resp.body() != null) {
                String body = resp.body();
                Matcher mp = REGEX_PRICE.matcher(body);
                if (mp.find()) {
                    double preco = Double.parseDouble(mp.group(1));
                    double prev = preco;
                    Matcher mPrev = REGEX_PREV.matcher(body);
                    if (mPrev.find()) {
                        prev = Double.parseDouble(mPrev.group(1));
                    } else {
                        Matcher mAlt = REGEX_PREV_ALT.matcher(body);
                        if (mAlt.find()) {
                            prev = Double.parseDouble(mAlt.group(1));
                        }
                    }
                    String moeda = yahooSym.endsWith(".SA") ? "BRL" : "USD";
                    Matcher mCur = REGEX_CURRENCY.matcher(body);
                    if (mCur.find()) {
                        moeda = mCur.group(1);
                    }
                    double variacao = preco - prev;
                    double variacaoPct = prev > 0 ? (variacao / prev) * 100.0 : 0.0;

                    Map<String, Object> dto = new LinkedHashMap<>();
                    dto.put("symbol", tvSymbol);
                    dto.put("preco", preco);
                    dto.put("variacao", variacao);
                    dto.put("variacaoPct", variacaoPct);
                    dto.put("moeda", moeda);

                    cacheCotacoes.put(key, new QuoteCache(dto, Instant.now().plus(Duration.ofSeconds(60))));
                    return dto;
                }
            }
        } catch (Exception ignored) {
        }
        return cached != null ? cached.data() : Map.of();
    }

    private String converterParaYahoo(String tvSymbol) {
        if (tvSymbol.startsWith("BMFBOVESPA:")) {
            String t = tvSymbol.substring("BMFBOVESPA:".length());
            return "IBOV".equals(t) ? "^BVSP" : (t.endsWith(".SA") ? t : t + ".SA");
        }
        if (tvSymbol.startsWith("BINANCE:")) {
            String t = tvSymbol.substring("BINANCE:".length()).replace("USDT", "").replace("USD", "");
            return t + "-USD";
        }
        if (tvSymbol.startsWith("FX_IDC:")) {
            return tvSymbol.substring("FX_IDC:".length()) + "=X";
        }
        if (tvSymbol.contains(":")) {
            return tvSymbol.substring(tvSymbol.indexOf(':') + 1);
        }
        if (tvSymbol.matches("^[A-Z]{4}[0-9]{1,2}$")) {
            return tvSymbol + ".SA";
        }
        return tvSymbol;
    }

    @GetMapping("/noticias")
    public synchronized List<Map<String, String>> listarNoticias() {
        if (!cacheNoticias.isEmpty() && Instant.now().isBefore(cacheExpiraEm)) {
            return cacheNoticias;
        }

        List<Map<String, String>> resultado = new ArrayList<>();
        Instant limite24h = Instant.now().minus(Duration.ofHours(24));

        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(RSS_URL))
                    .timeout(Duration.ofSeconds(8))
                    .header("User-Agent", "Mozilla/5.0 (NexusK)")
                    .GET()
                    .build();

            HttpResponse<InputStream> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofInputStream());
            if (resp.statusCode() == 200) {
                DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
                factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
                Document doc = factory.newDocumentBuilder().parse(resp.body());
                NodeList items = doc.getElementsByTagName("item");

                for (int i = 0; i < items.getLength() && resultado.size() < MAX_NOTICIAS; i++) {
                    Element el = (Element) items.item(i);
                    String pubDate = getTagText(el, "pubDate").trim();

                    // Filtra rigorosamente notícias das últimas 24h
                    if (!pubDate.isBlank()) {
                        try {
                            Instant dataNoticia = ZonedDateTime.parse(pubDate, DateTimeFormatter.RFC_1123_DATE_TIME).toInstant();
                            if (dataNoticia.isBefore(limite24h)) {
                                continue;
                            }
                        } catch (Exception ignored) {
                        }
                    }

                    String tituloBruto = getTagText(el, "title");
                    String link = getTagText(el, "link");
                    String fonte = getTagText(el, "source");

                    String titulo = tituloBruto;
                    if (!fonte.isBlank() && tituloBruto.endsWith(" - " + fonte)) {
                        titulo = tituloBruto.substring(0, tituloBruto.length() - (" - " + fonte).length());
                    } else if (fonte.isBlank() && tituloBruto.contains(" - ")) {
                        int idx = tituloBruto.lastIndexOf(" - ");
                        fonte = tituloBruto.substring(idx + 3);
                        titulo = tituloBruto.substring(0, idx);
                    }

                    Map<String, String> noticia = new LinkedHashMap<>();
                    noticia.put("titulo", titulo.trim());
                    noticia.put("fonte", fonte.isBlank() ? "Mercado" : fonte.trim());
                    noticia.put("link", link.trim());
                    noticia.put("data", pubDate);
                    resultado.add(noticia);
                }

                if (!resultado.isEmpty()) {
                    cacheNoticias = resultado;
                    cacheExpiraEm = Instant.now().plus(Duration.ofMinutes(5));
                }
            }
        } catch (Exception ignored) {
        }

        return !resultado.isEmpty() ? resultado : cacheNoticias;
    }

    private String getTagText(Element parent, String tag) {
        NodeList list = parent.getElementsByTagName(tag);
        if (list.getLength() == 0 || list.item(0) == null) {
            return "";
        }
        return list.item(0).getTextContent() != null ? list.item(0).getTextContent() : "";
    }
}
