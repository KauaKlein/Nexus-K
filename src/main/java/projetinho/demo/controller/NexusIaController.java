package projetinho.demo.controller;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.*;
import projetinho.demo.repository.*;
import projetinho.demo.security.AuthHelper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/ia")
public class NexusIaController {

    private static final List<String> MODELOS_GEMINI = List.of(
            "gemini-3.5-flash-lite",
            "gemini-3.8-flash"
    );

    @Value("${GEMINI_API_KEY:}")
    private String geminiApiKey;

    private final AuthHelper authHelper;
    private final AtivoCarteiraRepository carteiraRepo;
    private final AssinaturaRepository assinaturaRepo;
    private final ItemCadastradoRepository itemRepo;
    private final JogoBibliotecaRepository bibliotecaRepo;
    private final NotaRapidaRepository notaRepo;
    private final MercadoController mercadoController;

    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(8))
            .build();

    public NexusIaController(AuthHelper authHelper,
                             AtivoCarteiraRepository carteiraRepo,
                             AssinaturaRepository assinaturaRepo,
                             ItemCadastradoRepository itemRepo,
                             JogoBibliotecaRepository bibliotecaRepo,
                             NotaRapidaRepository notaRepo,
                             MercadoController mercadoController) {
        this.authHelper = authHelper;
        this.carteiraRepo = carteiraRepo;
        this.assinaturaRepo = assinaturaRepo;
        this.itemRepo = itemRepo;
        this.bibliotecaRepo = bibliotecaRepo;
        this.notaRepo = notaRepo;
        this.mercadoController = mercadoController;
    }

    @PostMapping("/perguntar")
    public Map<String, Object> perguntar(@RequestBody Map<String, Object> body) {
        Usuario user = authHelper.getUsuarioLogado();

        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chave GEMINI_API_KEY não configurada no servidor."
            );
        }

        String modo = String.valueOf(body.getOrDefault("modo", "LIVRE")).trim().toUpperCase();
        String pergunta = String.valueOf(body.getOrDefault("pergunta", "")).trim();
        if (pergunta.isEmpty()) {
            pergunta = promptPadraoPorModo(modo);
        }

        String primeiroNome = user.getNome() != null && !user.getNome().isBlank()
                ? user.getNome().trim().split("\\s+")[0]
                : "Usuário";

        String contexto = montarContexto(user.getId(), modo);
        String instrucaoSistema = """
                Você é o Nexus IA, assistente pessoal inteligente do painel Nexus K para %s.
                Hoje é %s.
                Regras importantes:
                - Responda SEMPRE em português do Brasil, de forma clara, direta, útil e bem organizada com tópicos curtos e negrito nos números principais.
                - Use EXCLUSIVAMENTE os dados reais fornecidos no contexto abaixo quando falar da carteira, assinaturas, catálogo, biblioteca, notas ou notícias do usuário. Nunca invente ativos, valores ou jogos que não estejam nos dados.
                - Quando o usuário pedir projeção financeira/juros compostos até uma data, faça a conta de forma transparente explicando a taxa assumida (ex.: 10%% a.a. conservador / 12%% a.a. moderado) e mostre o patrimônio estimado.
                - Seja objetivo e acionável, sem textos enormes desnecessários.

                === DADOS REAIS DO USUÁRIO ===
                %s
                """.formatted(primeiroNome, LocalDate.now(), contexto);

        String fullPrompt = instrucaoSistema + "\n=== SOLICITAÇÃO DO USUÁRIO ===\n" + pergunta;

        Map<String, String> res = chamarGemini(fullPrompt);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("modo", modo);
        out.put("modelo", res.get("modelo"));
        out.put("resposta", res.get("texto"));
        return out;
    }

    @PostMapping("/ler-print-ativo")
    public Map<String, Object> lerPrintAtivo(@RequestBody Map<String, Object> body) {
        Usuario user = authHelper.exigirPermissao("carteira");

        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chave GEMINI_API_KEY não configurada no servidor."
            );
        }

        String rawImg = String.valueOf(body.getOrDefault("imagemBase64", "")).trim();
        String mime = String.valueOf(body.getOrDefault("mimeType", "image/jpeg")).trim().toLowerCase();
        if (rawImg.startsWith("data:")) {
            int comma = rawImg.indexOf(',');
            if (comma > 0) {
                String meta = rawImg.substring(5, comma);
                int semi = meta.indexOf(';');
                if (semi > 0) mime = meta.substring(0, semi).toLowerCase();
                rawImg = rawImg.substring(comma + 1);
            }
        }
        if (rawImg.isEmpty() || rawImg.length() > 5_500_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie uma imagem válida (até 4 MB).");
        }
        if (!Set.of("image/jpeg", "image/jpg", "image/png", "image/webp").contains(mime)) {
            mime = "image/jpeg";
        }
        if ("image/jpg".equals(mime)) mime = "image/jpeg";

        String promptExtracao = """
                Você é um extrator preciso de dados financeiros de prints de corretoras brasileiras e internacionais (Nubank, BTG, Clear, XP, Rico, Inter, Mercado Bitcoin, Binance, Avenue, Notas de Corretagem, Tesouro Direto).
                Analise a imagem enviada e extraia TODOS os ativos ou operações de compra/venda visíveis.
                Retorne EXCLUSIVAMENTE um JSON válido neste formato exato:
                {
                  "resumo": "Frase curta em português descrevendo o que foi identificado no print",
                  "itens": [
                    {
                      "ticker": "PETR4",
                      "nome": "Petrobras PN",
                      "categoria": "ACOES_BR",
                      "tipoOperacao": "COMPRA",
                      "quantidade": 100,
                      "precoUnitario": 38.50,
                      "valorTotal": 3850.00,
                      "moeda": "BRL"
                    }
                  ]
                }
                Regras estritas:
                - categoria DEVE ser uma destas exatamente: ACOES_BR, FIIS, TESOURO_CDI, STOCKS_EUA, CRIPTO.
                - tipoOperacao DEVE ser: COMPRA, VENDA ou POSICAO.
                - Para ações B3 use o ticker sem .SA (ex: BBAS3, PETR4, WEGE3). Para FIIs use o ticker (ex: HGLG11, MXRF11). Para cripto use a sigla curta (ex: BTC, ETH, SOL). Para Tesouro/CDB/Caixinha use um ticker curto sem espaços (ex: TESOURO-SELIC, CAIXINHA-NUBANK) com quantidade=1 e precoUnitario=valorTotal se não houver quantidade de cotas.
                - Converta valores no formato brasileiro (1.234,56) para número decimal JSON (1234.56).
                - Se só aparecer valorTotal e quantidade, calcule precoUnitario = valorTotal / quantidade.
                - Se só aparecer precoUnitario e quantidade, calcule valorTotal = precoUnitario * quantidade.
                - Se não houver nenhum ativo/investimento na imagem, retorne itens: [] e explique no resumo.
                """;

        Map<String, String> res = chamarGeminiMultimodalJson(promptExtracao, mime, rawImg);
        String jsonStr = res.get("texto").trim();
        if (jsonStr.startsWith("```")) {
            jsonStr = jsonStr.replaceAll("^```[a-zA-Z]*\\s*", "").replaceAll("\\s*```$", "").trim();
        }

        // Mapa de ativos existentes do usuário para sugerir Compra/Venda (recalcula PM) automaticamente
        Map<String, AtivoCarteira> existentesPorTicker = new HashMap<>();
        for (AtivoCarteira a : carteiraRepo.findByUsuarioIdOrderByIdDesc(user.getId())) {
            if (a.getTicker() != null) {
                existentesPorTicker.put(a.getTicker().trim().toUpperCase(), a);
            }
        }

        List<Map<String, Object>> itensOut = new ArrayList<>();
        String resumo = "Leitura concluída.";
        try {
            JsonNode parsed = mapper.readTree(jsonStr);
            if (parsed.has("resumo") && !parsed.get("resumo").asText().isBlank()) {
                resumo = parsed.get("resumo").asText();
            }
            JsonNode arr = parsed.path("itens");
            if (arr.isArray()) {
                Set<String> catsValidas = Set.of("ACOES_BR", "FIIS", "TESOURO_CDI", "STOCKS_EUA", "CRIPTO");
                for (JsonNode it : arr) {
                    String ticker = it.path("ticker").asText("").trim().toUpperCase().replace(".SA", "");
                    if (ticker.isBlank()) continue;
                    String nome = it.path("nome").asText(ticker).trim();
                    String cat = it.path("categoria").asText("ACOES_BR").trim().toUpperCase();
                    if (!catsValidas.contains(cat)) cat = "ACOES_BR";
                    String tipoOp = it.path("tipoOperacao").asText("COMPRA").trim().toUpperCase();
                    if (!Set.of("COMPRA", "VENDA", "POSICAO").contains(tipoOp)) tipoOp = "COMPRA";

                    double qtd = it.path("quantidade").asDouble(0.0);
                    double precoUnit = it.path("precoUnitario").asDouble(0.0);
                    double valTotal = it.path("valorTotal").asDouble(0.0);
                    if (qtd <= 0 && valTotal > 0 && precoUnit > 0) qtd = valTotal / precoUnit;
                    if (qtd <= 0 && valTotal > 0) { qtd = 1.0; precoUnit = valTotal; }
                    if (precoUnit <= 0 && qtd > 0 && valTotal > 0) precoUnit = valTotal / qtd;
                    if (valTotal <= 0 && qtd > 0 && precoUnit > 0) valTotal = qtd * precoUnit;

                    AtivoCarteira existente = existentesPorTicker.get(ticker);
                    Map<String, Object> dto = new LinkedHashMap<>();
                    dto.put("ticker", ticker);
                    dto.put("nome", nome);
                    dto.put("categoria", existente != null ? existente.getCategoria() : cat);
                    dto.put("tipoOperacao", tipoOp);
                    dto.put("quantidade", qtd);
                    dto.put("precoUnitario", Math.round(precoUnit * 10000.0) / 10000.0);
                    dto.put("valorTotal", Math.round(valTotal * 100.0) / 100.0);
                    dto.put("moeda", it.path("moeda").asText("BRL").trim().toUpperCase());
                    dto.put("ativoExistenteId", existente != null ? existente.getId() : null);
                    dto.put("acaoSugerida", existente != null ? ("VENDA".equals(tipoOp) ? "VENDA" : "COMPRA") : "NOVO");
                    itensOut.add(dto);
                }
            }
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Não consegui interpretar os valores desse print. Tente um print mais nítido.");
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("resumo", resumo);
        out.put("modelo", res.get("modelo"));
        out.put("itens", itensOut);
        return out;
    }

    private String promptPadraoPorModo(String modo) {
        return switch (modo) {
            case "RESUMO_NOTICIAS" -> "Faça um resumo diário objetivo das principais notícias de hoje separando em 'Mercado Financeiro' e 'Mundo Gamer', destacando os 3 a 5 pontos mais importantes.";
            case "FINANCEIRO" -> "Analise minha carteira de investimentos atual (distribuição, principais posições e resultado) e faça uma projeção de quanto meu patrimônio pode render nos próximos 12 meses e em 3 anos considerando juros compostos.";
            case "GASTOS" -> "Analise minhas assinaturas recorrentes e despesas do catálogo: mostre quanto gasto por mês e por ano, quais serviços pesam mais no orçamento e sugira possíveis economias.";
            case "JOGOS" -> "Com base na minha biblioteca pessoal (zerados, notas, gêneros favoritos e fila) e no meu catálogo, recomende 3 jogos para eu jogar em seguida explicando o porquê de cada escolha.";
            case "SEMANAL" -> "Gere um Resumo Semanal executivo completo do meu Nexus K com 4 blocos curtos: 1) Finanças & Assinaturas, 2) Notas & Lembretes pendentes, 3) Status Gamer (Biblioteca & Catálogo) e 4) Principais novidades de Mercado e Games.";
            case "PESQUISA" -> "Faça um panorama rápido de tudo o que tenho cadastrado hoje (carteira, assinaturas, jogos e notas).";
            default -> "Como você pode me ajudar hoje com base nos meus dados do Nexus K?";
        };
    }

    private String montarContexto(Long uid, String modo) {
        StringBuilder sb = new StringBuilder();

        boolean incluirCarteira = !modo.equals("RESUMO_NOTICIAS") && !modo.equals("JOGOS");
        boolean incluirAssinaturas = !modo.equals("RESUMO_NOTICIAS") && !modo.equals("JOGOS");
        boolean incluirJogos = !modo.equals("RESUMO_NOTICIAS") && !modo.equals("FINANCEIRO");
        boolean incluirNotas = modo.equals("SEMANAL") || modo.equals("PESQUISA") || modo.equals("LIVRE");
        boolean incluirNoticias = modo.equals("RESUMO_NOTICIAS") || modo.equals("SEMANAL") || modo.equals("LIVRE");

        if (incluirCarteira) {
            List<AtivoCarteira> ativos = carteiraRepo.findByUsuarioIdOrderByIdDesc(uid);
            double investido = 0;
            double atualTotal = 0;
            Map<String, Double> porClasse = new LinkedHashMap<>();
            StringBuilder listaAtivos = new StringBuilder();
            for (AtivoCarteira a : ativos) {
                double q = a.getQuantidade() != null ? a.getQuantidade() : 0;
                double pm = a.getPrecoMedio() != null ? a.getPrecoMedio() : 0;
                double pa = a.getPrecoAtualManual() != null && a.getPrecoAtualManual() > 0 ? a.getPrecoAtualManual() : pm;
                double inv = q * pm;
                double val = q * pa;
                investido += inv;
                atualTotal += val;
                String cat = a.getCategoria() != null ? a.getCategoria() : "OUTRO";
                porClasse.merge(cat, val, Double::sum);
                listaAtivos.append(String.format("- %s (%s | %s): qtd=%.4f, PM=R$%.2f, ref=R$%.2f, total=R$%.2f\n",
                        a.getTicker(), a.getNome(), cat, q, pm, pa, val));
            }
            sb.append(String.format("CARTEIRA (%d ativos | Investido: R$ %.2f | Ref. Atual: R$ %.2f):\n", ativos.size(), investido, atualTotal));
            porClasse.forEach((k, v) -> sb.append(String.format("  * %s: R$ %.2f\n", k, v)));
            if (ativos.size() <= 40) sb.append(listaAtivos);
            sb.append("\n");
        }

        if (incluirAssinaturas) {
            List<Assinatura> ass = assinaturaRepo.findByUsuarioIdOrderByAtivaDescValorDesc(uid);
            double mensal = 0;
            sb.append("ASSINATURAS RECORRENTES (").append(ass.size()).append("):\n");
            for (Assinatura a : ass) {
                double v = a.getValor() != null ? a.getValor() : 0;
                double vm = "ANUAL".equalsIgnoreCase(a.getCiclo()) ? v / 12.0 : v;
                if (!Boolean.FALSE.equals(a.getAtiva())) mensal += vm;
                sb.append(String.format("- %s [%s | %s | dia %d]: R$ %.2f/%s (%s)\n",
                        a.getNome(), a.getCategoria(), Boolean.FALSE.equals(a.getAtiva()) ? "PAUSADA" : "ATIVA",
                        a.getDiaCobranca() != null ? a.getDiaCobranca() : 1,
                        v, "ANUAL".equalsIgnoreCase(a.getCiclo()) ? "ano" : "mês",
                        a.getObservacao() != null ? a.getObservacao() : ""));
            }
            sb.append(String.format("Total mensal ativo: R$ %.2f | Projeção anual: R$ %.2f\n\n", mensal, mensal * 12));
        }

        if (incluirJogos) {
            List<JogoBiblioteca> bib = bibliotecaRepo.findByUsuarioIdOrderByIdDesc(uid);
            sb.append("BIBLIOTECA PESSOAL DE JOGOS (").append(bib.size()).append("):\n");
            for (JogoBiblioteca j : bib) {
                sb.append(String.format("- %s [%s | %s | %s | duracao=%s | %.1fh | nota=%s]\n",
                        j.getNome(), j.getStatus(), j.getPlataforma(), j.getGenero(), j.getDuracao(),
                        j.getHorasJogadas() != null ? j.getHorasJogadas() : 0.0,
                        j.getNota() != null ? j.getNota().toString() : "sem nota"));
            }
            sb.append("\n");

            List<ItemCadastrado> cat = itemRepo.findByUsuarioId(uid);
            double pagoContabil = 0;
            double vendaTotal = 0;
            int emEstoque = 0, vendidos = 0, chegando = 0;
            StringBuilder itensSb = new StringBuilder();
            for (ItemCadastrado i : cat) {
                String sit = i.getSituacao();
                double vp = i.getValorPago() != null ? i.getValorPago() : 0;
                double vv = i.getValorVenda() != null ? i.getValorVenda() : 0;
                if ("CHEGANDO".equals(sit)) {
                    chegando++;
                } else {
                    pagoContabil += vp;
                    if ("VENDIDO".equals(sit)) { vendidos++; vendaTotal += vv; }
                    else emEstoque++;
                }
                itensSb.append(String.format("- %s [%s]: pago=R$%.2f, venda=R$%.2f\n", i.getNome(), sit, vp, vv));
            }
            sb.append(String.format("CATÁLOGO ESTOQUE & VENDAS (%d total | %d estoque, %d vendidos, %d chegando | Investido contabilizado: R$%.2f | Faturado: R$%.2f):\n",
                    cat.size(), emEstoque, vendidos, chegando, pagoContabil, vendaTotal));
            if (cat.size() <= 60) sb.append(itensSb);
            sb.append("\n");
        }

        if (incluirNotas) {
            List<NotaRapida> notas = notaRepo.findByUsuarioIdOrderByFixadaDescAtualizadaEmDesc(uid);
            sb.append("NOTAS & LEMBRETES (").append(notas.size()).append("):\n");
            int lim = Math.min(notas.size(), 25);
            for (int i = 0; i < lim; i++) {
                NotaRapida n = notas.get(i);
                sb.append(String.format("- [%s%s] %s: %s %s\n",
                        n.getCategoria(), Boolean.TRUE.equals(n.getFixada()) ? " FIXADA" : "",
                        n.getTitulo(),
                        n.getConteudo() != null ? n.getConteudo() : "",
                        n.getLinkUrl() != null && !n.getLinkUrl().isBlank() ? "(" + n.getLinkUrl() + ")" : ""));
            }
            sb.append("\n");
        }

        if (incluirNoticias) {
            try {
                List<Map<String, String>> nj = mercadoController.listarNoticias("jogos");
                sb.append("NOTÍCIAS DE JOGOS DE HOJE:\n");
                nj.stream().limit(8).forEach(n -> sb.append("- [").append(n.getOrDefault("fonte", "Games")).append("] ")
                        .append(n.getOrDefault("titulo", "")).append("\n"));
                List<Map<String, String>> nm = mercadoController.listarNoticias("mercado");
                sb.append("NOTÍCIAS DO MERCADO FINANCEIRO DE HOJE:\n");
                nm.stream().limit(8).forEach(n -> sb.append("- [").append(n.getOrDefault("fonte", "Mercado")).append("] ")
                        .append(n.getOrDefault("titulo", "")).append("\n"));
            } catch (Exception ignored) {
            }
        }

        return sb.toString();
    }

    private Map<String, String> chamarGemini(String prompt) {
        Map<String, Object> payload = Map.of(
                "contents", List.of(Map.of(
                        "role", "user",
                        "parts", List.of(Map.of("text", prompt))
                )),
                "generationConfig", Map.of(
                        "temperature", 0.5,
                        "maxOutputTokens", 1400
                )
        );

        String lastErr = "Serviço de IA temporariamente indisponível.";
        for (String modelo : MODELOS_GEMINI) {
            try {
                String jsonBody = mapper.writeValueAsString(payload);
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/" + modelo + ":generateContent"))
                        .timeout(Duration.ofSeconds(25))
                        .header("Content-Type", "application/json")
                        .header("x-goog-api-key", geminiApiKey.trim())
                        .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() == 200) {
                    JsonNode root = mapper.readTree(resp.body());
                    JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
                    if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                        return Map.of("modelo", modelo, "texto", textNode.asText().trim());
                    }
                } else {
                    lastErr = "HTTP " + resp.statusCode();
                }
            } catch (Exception ex) {
                lastErr = "timeout ou falha de conexão";
            }
        }
        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Serviço de IA temporariamente indisponível (" + lastErr + "). Tente novamente em instantes.");
    }

    private Map<String, String> chamarGeminiMultimodalJson(String prompt, String mimeType, String base64Data) {
        Map<String, Object> payload = Map.of(
                "contents", List.of(Map.of(
                        "role", "user",
                        "parts", List.of(
                                Map.of("text", prompt),
                                Map.of("inlineData", Map.of(
                                        "mimeType", mimeType,
                                        "data", base64Data
                                ))
                        )
                )),
                "generationConfig", Map.of(
                        "temperature", 0.1,
                        "maxOutputTokens", 1800,
                        "responseMimeType", "application/json"
                )
        );

        String lastErr = "indisponível";
        for (String modelo : MODELOS_GEMINI) {
            try {
                String jsonBody = mapper.writeValueAsString(payload);
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/" + modelo + ":generateContent"))
                        .timeout(Duration.ofSeconds(30))
                        .header("Content-Type", "application/json")
                        .header("x-goog-api-key", geminiApiKey.trim())
                        .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() == 200) {
                    JsonNode root = mapper.readTree(resp.body());
                    JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
                    if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                        return Map.of("modelo", modelo, "texto", textNode.asText().trim());
                    }
                } else {
                    lastErr = "HTTP " + resp.statusCode();
                }
            } catch (Exception ex) {
                lastErr = "timeout ou falha de conexão";
            }
        }
        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível analisar o print agora (" + lastErr + ").");
    }
}
