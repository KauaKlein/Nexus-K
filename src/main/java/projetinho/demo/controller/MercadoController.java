package projetinho.demo.controller;

import jakarta.annotation.PostConstruct;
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
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/mercado")
public class MercadoController {

    private static final String RSS_URL =
            "https://news.google.com/rss/search?q=(ibovespa+OR+dolar+OR+bitcoin+OR+selic+mercado+financeiro)+when:1d&hl=pt-BR&gl=BR&ceid=BR:pt-419";

    private static final int MAX_NOTICIAS = 15;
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

    private static final Pattern REGEX_IMG_SRC = Pattern.compile("<img[^>]+src=[\"']([^\"']+)[\"']", Pattern.CASE_INSENSITIVE);
    private record NewsCache(List<Map<String, String>> itens, Instant expiraEm) {}
    private final Map<String, NewsCache> cacheNoticiasPorCat = new ConcurrentHashMap<>();
    private final Map<String, NewsCache> cacheFeedBruto = new ConcurrentHashMap<>();

    @PostConstruct
    public void preAquecerNoticias() {
        CompletableFuture.runAsync(() -> {
            try {
                listarNoticias("jogos");
                listarNoticias("investimentos");
                listarNoticias("economia");
                listarNoticias("negocios");
            } catch (Exception ignored) {
            }
        });
    }

    private static final List<String> PALAVRAS_BLOQUEADAS = List.of(
            "turismo", "cavalo", "cavalos", "gastronomia", "culinária", "culinaria", "receita",
            "restaurante", "produtor rural", "produtores rurais", "pecuária", "pecuaria",
            "fazenda", "agronegócio turístico", "horóscopo", "horoscopo", "novela", "bbb",
            "famoso", "celebridade", "mega-sena", "loteria", "previsão do tempo", "cupom",
            "desconto na shopee", "frete grátis", "black friday shopee", "hotel fazenda",
            "marinha", "exército", "aeronáutica", "dia do marinheiro", "prefeitura", "polícia", "bombeiros"
    );

    private static final Map<String, List<String>> PALAVRAS_CHAVE_CAT = Map.of(
            "investimentos", List.of(
                    "ações da bolsa", "ações na bolsa", "ações na b3", "mercado de ações", "bolsa de valores",
                    "bolsa", "ibovespa", "b3", "renda fixa", "tesouro direto", "tesouro selic",
                    "cdb", "lci", "lca", "fii", "fiis", "fundo imobiliário", "fundos imobiliários",
                    "fundos de investimento", "dividendo", "dividendos", "jcp", "cripto", "criptomoeda",
                    "bitcoin", "btc", "ethereum", "solana", "etf", "investidor", "investidores",
                    "investimentos", "carteira recomendada", "small cap", "ipo", "debênture",
                    "selic", "cdi", "wall street", "nasdaq", "s&p 500", "dow jones", "petrobras", "vale", "itaú", "btg"
            ),
            "economia", List.of(
                    "inflação", "inflacao", "ipca", "igp-m", "juros", "selic", "copom", "banco central",
                    "bc ", "dólar", "dolar", "câmbio", "cambio", "euro", "pib", "política monetária",
                    "politica monetaria", "fed", "federal reserve", "fiscal", "arcabouço", "déficit",
                    "deficit", "dívida pública", "desemprego", "emprego", "caged", "recessão",
                    "tarifa", "tarifas", "comércio exterior", "balança comercial", "orçamento", "imposto"
            ),
            "negocios", List.of(
                    "empresa", "empresas", "varejo", "tecnologia", "startup", "startups", "ia ",
                    "inteligência artificial", "empreendedor", "empreendedorismo", "ceo", "fusão",
                    "fusao", "aquisição", "aquisicao", "balanço", "balanco", "lucro", "receita",
                    "faturamento", "indústria", "industria", "mercado", "negócio", "negocios",
                    "negócios", "inovação", "big tech", "apple", "google", "microsoft", "nvidia",
                    "amazon", "meta", "tesla", "nubank", "itaú", "petrobras", "vale", "weg", "bancos"
            )
    );

    private String normalizarCategoriaNoticias(String categoria) {
        if (categoria == null) return "investimentos";
        String c = categoria.trim().toLowerCase();
        return switch (c) {
            case "jogos" -> "jogos";
            case "economia" -> "economia";
            case "negocios", "negócios" -> "negocios";
            case "investimentos", "mercado" -> "investimentos";
            default -> "investimentos";
        };
    }

    private boolean noticiaPertenceCategoria(String titulo, String cat) {
        if ("jogos".equals(cat)) return true;
        String lower = titulo.toLowerCase();
        for (String bad : PALAVRAS_BLOQUEADAS) {
            if (lower.contains(bad)) return false;
        }
        List<String> keywords = PALAVRAS_CHAVE_CAT.get(cat);
        if (keywords == null || keywords.isEmpty()) return true;
        for (String kw : keywords) {
            if (lower.contains(kw)) return true;
        }
        return false;
    }

    @GetMapping("/noticias")
    public List<Map<String, String>> listarNoticias(@RequestParam(defaultValue = "investimentos") String categoria) {
        String cat = normalizarCategoriaNoticias(categoria);
        NewsCache cached = cacheNoticiasPorCat.get(cat);
        if (cached != null && !cached.itens().isEmpty() && Instant.now().isBefore(cached.expiraEm())) {
            return cached.itens();
        }

        List<String[]> feeds = switch (cat) {
            case "jogos" -> List.of(
                    new String[]{"https://br.ign.com/feed.xml", "IGN Brasil"},
                    new String[]{"https://www.eurogamer.pt/feed/news", "Eurogamer"}
            );
            case "economia" -> List.of(
                    new String[]{"https://g1.globo.com/rss/g1/economia/", "G1 Economia"},
                    new String[]{"https://exame.com/feed/", "Exame"},
                    new String[]{"https://rss.uol.com.br/feed/economia.xml", "UOL Economia"}
            );
            case "negocios" -> List.of(
                    new String[]{"https://exame.com/feed/", "Exame"},
                    new String[]{"https://g1.globo.com/rss/g1/economia/", "G1 Negócios"},
                    new String[]{"https://rss.uol.com.br/feed/economia.xml", "UOL Economia"}
            );
            default -> List.of( // investimentos
                    new String[]{"https://exame.com/feed/", "Exame Invest"},
                    new String[]{"https://g1.globo.com/rss/g1/economia/", "G1 Mercados"},
                    new String[]{"https://rss.uol.com.br/feed/economia.xml", "UOL Economia"}
            );
        };

        List<CompletableFuture<List<Map<String, String>>>> tarefas = feeds.stream()
                .map(feed -> CompletableFuture.supplyAsync(() -> {
                    List<Map<String, String>> parcial = new ArrayList<>();
                    buscarFeedRss(feed[0], feed[1], cat, parcial, new HashSet<>());
                    return parcial;
                }))
                .toList();

        List<Map<String, String>> comFoto = new ArrayList<>();
        List<Map<String, String>> semFoto = new ArrayList<>();
        Set<String> titulosVistos = new HashSet<>();

        for (CompletableFuture<List<Map<String, String>>> f : tarefas) {
            try {
                for (Map<String, String> item : f.join()) {
                    String chave = item.getOrDefault("titulo", "").toLowerCase();
                    if (titulosVistos.add(chave)) {
                        String img = item.getOrDefault("imagem", "");
                        if (img != null && !img.isBlank()) comFoto.add(item);
                        else semFoto.add(item);
                    }
                }
            } catch (Exception ignored) {
            }
        }

        List<Map<String, String>> resultado = new ArrayList<>(comFoto);
        for (Map<String, String> item : semFoto) {
            if (resultado.size() >= MAX_NOTICIAS) break;
            resultado.add(item);
        }
        if (resultado.size() > MAX_NOTICIAS) {
            resultado = new ArrayList<>(resultado.subList(0, MAX_NOTICIAS));
        }

        if (!resultado.isEmpty()) {
            cacheNoticiasPorCat.put(cat, new NewsCache(resultado, Instant.now().plus(Duration.ofHours(1))));
            return resultado;
        }
        return cached != null ? cached.itens() : List.of();
    }

    private void buscarFeedRss(String url, String fontePadrao, String catKey,
                               List<Map<String, String>> destino, Set<String> titulosVistos) {
        try {
            List<Map<String, String>> itensBrutos = obterFeedBrutoComCache(url, fontePadrao);
            for (Map<String, String> item : itensBrutos) {
                if (destino.size() >= MAX_NOTICIAS) break;
                String titulo = item.getOrDefault("titulo", "");
                if (titulo.isBlank()) continue;
                if (!noticiaPertenceCategoria(titulo, catKey)) continue;

                String chave = titulo.toLowerCase();
                if (!titulosVistos.add(chave)) continue;

                Map<String, String> copia = new LinkedHashMap<>(item);
                copia.put("categoria", catKey.toUpperCase());
                destino.add(copia);
            }
        } catch (Exception ignored) {
        }
    }

    private List<Map<String, String>> obterFeedBrutoComCache(String url, String fontePadrao) {
        NewsCache cached = cacheFeedBruto.get(url);
        if (cached != null && !cached.itens().isEmpty() && Instant.now().isBefore(cached.expiraEm())) {
            return cached.itens();
        }
        List<Map<String, String>> lista = new ArrayList<>();
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(4))
                    .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36")
                    .GET()
                    .build();

            HttpResponse<InputStream> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofInputStream());
            if (resp.statusCode() != 200) return cached != null ? cached.itens() : lista;

            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            factory.setNamespaceAware(true);
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            Document doc = factory.newDocumentBuilder().parse(resp.body());
            NodeList items = doc.getElementsByTagName("item");

            int limite = Math.min(items.getLength(), 60);
            for (int i = 0; i < limite; i++) {
                Element el = (Element) items.item(i);
                String tituloBruto = getTagText(el, "title").trim();
                String link = getTagText(el, "link").trim();
                if (tituloBruto.isBlank() || link.isBlank()) continue;

                String fonte = getTagText(el, "source").trim();
                String titulo = tituloBruto;
                if (!fonte.isBlank() && tituloBruto.endsWith(" - " + fonte)) {
                    titulo = tituloBruto.substring(0, tituloBruto.length() - (" - " + fonte).length()).trim();
                } else if (fonte.isBlank() && tituloBruto.contains(" - ") && url.contains("news.google.com")) {
                    int idx = tituloBruto.lastIndexOf(" - ");
                    fonte = tituloBruto.substring(idx + 3).trim();
                    titulo = tituloBruto.substring(0, idx).trim();
                }

                Map<String, String> noticia = new LinkedHashMap<>();
                noticia.put("titulo", titulo);
                noticia.put("fonte", fonte.isBlank() ? fontePadrao : fonte);
                noticia.put("link", link);
                noticia.put("data", getTagText(el, "pubDate").trim());
                noticia.put("imagem", extrairImagemRss(el));
                lista.add(noticia);
            }
            if (!lista.isEmpty()) {
                cacheFeedBruto.put(url, new NewsCache(lista, Instant.now().plus(Duration.ofMinutes(20))));
            }
        } catch (Exception ignored) {
        }
        return !lista.isEmpty() ? lista : (cached != null ? cached.itens() : List.of());
    }

    private String extrairImagemRss(Element item) {
        // 1. media:content / media:thumbnail
        for (String tag : List.of("content", "thumbnail")) {
            NodeList list = item.getElementsByTagNameNS("*", tag);
            for (int i = 0; i < list.getLength(); i++) {
                if (list.item(i) instanceof Element el) {
                    String u = el.getAttribute("url");
                    if (u != null && (u.startsWith("https://") || u.startsWith("http://"))) {
                        return u.trim();
                    }
                }
            }
        }
        // 2. enclosure
        NodeList encs = item.getElementsByTagName("enclosure");
        for (int i = 0; i < encs.getLength(); i++) {
            if (encs.item(i) instanceof Element el) {
                String u = el.getAttribute("url");
                String type = el.getAttribute("type");
                if (u != null && (u.startsWith("https://") || u.startsWith("http://"))
                        && (type == null || type.isBlank() || type.startsWith("image/"))) {
                    return u.trim();
                }
            }
        }
        // 3. <img src="..."> dentro de description ou content:encoded
        for (String raw : List.of(getTagText(item, "description"), getTagTextNs(item, "encoded"))) {
            if (raw != null && !raw.isBlank()) {
                Matcher m = REGEX_IMG_SRC.matcher(raw);
                if (m.find()) {
                    String u = m.group(1).trim();
                    if (u.startsWith("https://") || u.startsWith("http://")) {
                        return u;
                    }
                }
            }
        }
        return "";
    }

    private String getTagTextNs(Element parent, String localName) {
        NodeList list = parent.getElementsByTagNameNS("*", localName);
        if (list.getLength() == 0 || list.item(0) == null) return "";
        return list.item(0).getTextContent() != null ? list.item(0).getTextContent() : "";
    }

    private String getTagText(Element parent, String tag) {
        NodeList list = parent.getElementsByTagName(tag);
        if (list.getLength() == 0 || list.item(0) == null) {
            return "";
        }
        return list.item(0).getTextContent() != null ? list.item(0).getTextContent() : "";
    }
}
