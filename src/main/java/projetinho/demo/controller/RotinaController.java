package projetinho.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;
import projetinho.demo.entity.Rotina;
import projetinho.demo.entity.Usuario;
import projetinho.demo.repository.RotinaRepository;
import projetinho.demo.repository.UsuarioRepository;
import projetinho.demo.security.AuthHelper;

import javax.xml.parsers.DocumentBuilderFactory;
import java.io.InputStream;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/rotinas")
public class RotinaController {

    private final RotinaRepository rotinaRepository;
    private final UsuarioRepository usuarioRepository;
    private final AuthHelper authHelper;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailFrom;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(6))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    private record CacheEntry(List<Map<String, String>> noticias, Instant expiraEm) {}
    private final Map<String, CacheEntry> rssCache = new ConcurrentHashMap<>();

    public RotinaController(RotinaRepository rotinaRepository,
                            UsuarioRepository usuarioRepository,
                            AuthHelper authHelper) {
        this.rotinaRepository = rotinaRepository;
        this.usuarioRepository = usuarioRepository;
        this.authHelper = authHelper;
    }

    @GetMapping
    public List<Rotina> listar() {
        Usuario u = authHelper.exigirPermissao("rotinas");
        return rotinaRepository.findByUsuarioIdOrderByIdDesc(u.getId());
    }

    @PostMapping
    public Rotina criar(@RequestBody Rotina payload) {
        Usuario u = authHelper.exigirPermissao("rotinas");
        Rotina r = new Rotina();
        r.setUsuarioId(u.getId());
        aplicarCampos(r, payload);
        return rotinaRepository.save(r);
    }

    @PutMapping("/{id}")
    public Rotina atualizar(@PathVariable Long id, @RequestBody Rotina payload) {
        Usuario u = authHelper.exigirPermissao("rotinas");
        Rotina existente = rotinaRepository.findByIdAndUsuarioId(id, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rotina não encontrada."));
        aplicarCampos(existente, payload);
        return rotinaRepository.save(existente);
    }

    @DeleteMapping("/{id}")
    public void deletar(@PathVariable Long id) {
        Usuario u = authHelper.exigirPermissao("rotinas");
        Rotina existente = rotinaRepository.findByIdAndUsuarioId(id, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rotina não encontrada."));
        rotinaRepository.delete(existente);
    }

    @PostMapping("/{id}/executar")
    public Map<String, Object> executar(@PathVariable Long id,
                                        @RequestParam(defaultValue = "false") boolean forcarEmail) {
        Usuario u = authHelper.exigirPermissao("rotinas");
        Rotina r = rotinaRepository.findByIdAndUsuarioId(id, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rotina não encontrada."));

        List<Map<String, String>> noticias = buscarNoticiasPorRotina(r, 6);
        r.setUltimaExecucao(LocalDateTime.now());
        rotinaRepository.save(r);

        Map<String, Object> resultado = new LinkedHashMap<>();
        resultado.put("rotina", r);
        resultado.put("noticias", noticias);
        resultado.put("geradoEm", r.getUltimaExecucao().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")));
        resultado.put("destinatarioEmail", u.getEmail());

        String textoEmail = montarTextoEmail(r, noticias);
        resultado.put("textoResumo", textoEmail);

        boolean deveEnviar = forcarEmail || Boolean.TRUE.equals(r.getEnviarEmail());
        if (deveEnviar) {
            String statusEnvio = enviarEmailBriefing(u.getEmail(), r.getTitulo(), textoEmail);
            resultado.put("emailStatus", statusEnvio);
        } else {
            resultado.put("emailStatus", "NAO_SOLICITADO");
        }

        return resultado;
    }

    @GetMapping("/briefings-home")
    public List<Map<String, Object>> briefingsHome() {
        Usuario u = authHelper.exigirPermissao("rotinas");
        List<Rotina> rotinasHome = rotinaRepository.findByUsuarioIdAndAtivaTrueAndMostrarNaHomeTrueOrderByIdDesc(u.getId());
        List<Map<String, Object>> resposta = new ArrayList<>();

        for (Rotina r : rotinasHome) {
            Map<String, Object> card = new LinkedHashMap<>();
            card.put("rotina", r);
            card.put("noticias", buscarNoticiasPorRotina(r, 4));
            resposta.add(card);
        }
        return resposta;
    }

    // Disparo automático das rotinas no horário configurado (horário de Brasília)
    @Scheduled(fixedRate = 60000)
    public void dispararRotinasAgendadas() {
        if (mailSender == null || mailFrom == null || mailFrom.isBlank()) {
            return;
        }
        ZonedDateTime agora = ZonedDateTime.now(ZoneId.of("America/Sao_Paulo"));
        String horaAtual = agora.format(DateTimeFormatter.ofPattern("HH:mm"));
        LocalDate hoje = agora.toLocalDate();

        List<Rotina> candidatas = rotinaRepository.findByAtivaTrueAndEnviarEmailTrue();
        for (Rotina r : candidatas) {
            if ("MANUAL".equalsIgnoreCase(r.getFrequencia())) continue;
            if (!horaAtual.equals(r.getHorario())) continue;
            if (r.getUltimaExecucao() != null && r.getUltimaExecucao().toLocalDate().equals(hoje)) continue;
            if ("SEMANAL".equalsIgnoreCase(r.getFrequencia()) && agora.getDayOfWeek() != DayOfWeek.MONDAY) continue;

            usuarioRepository.findById(r.getUsuarioId()).ifPresent(u -> {
                List<Map<String, String>> noticias = buscarNoticiasPorRotina(r, 6);
                String texto = montarTextoEmail(r, noticias);
                String st = enviarEmailBriefing(u.getEmail(), r.getTitulo(), texto);
                if ("ENVIADO".equals(st)) {
                    r.setUltimaExecucao(LocalDateTime.now());
                    rotinaRepository.save(r);
                }
            });
        }
    }

    private void aplicarCampos(Rotina destino, Rotina origem) {
        String tipo = origem.getTipo() != null ? origem.getTipo().trim().toUpperCase() : "CRIPTO";
        destino.setTipo(tipo);
        String titulo = (origem.getTitulo() != null && !origem.getTitulo().isBlank())
                ? origem.getTitulo().trim()
                : tituloPadrao(tipo, origem.getEmpresaTicker());
        destino.setTitulo(titulo);
        destino.setHorario(origem.getHorario() != null && !origem.getHorario().isBlank() ? origem.getHorario().trim() : "08:00");
        destino.setFrequencia(origem.getFrequencia() != null && !origem.getFrequencia().isBlank() ? origem.getFrequencia().trim().toUpperCase() : "DIARIA");
        destino.setMostrarNaHome(origem.getMostrarNaHome());
        destino.setEnviarEmail(origem.getEnviarEmail());
        destino.setAtiva(origem.getAtiva());
        destino.setPalavrasChave(origem.getPalavrasChave() != null ? origem.getPalavrasChave().trim() : "");
        destino.setPeriodoDias(origem.getPeriodoDias());

        if ("EMPRESAS_IBOV".equals(tipo)) {
            String ticker = (origem.getEmpresaTicker() != null && !origem.getEmpresaTicker().isBlank())
                    ? origem.getEmpresaTicker().trim().toUpperCase()
                    : "BMFBOVESPA:PETR4";
            if (!ticker.contains(":")) {
                ticker = "BMFBOVESPA:" + ticker;
            }
            destino.setEmpresaTicker(ticker);
            destino.setEmpresaNome(origem.getEmpresaNome() != null ? origem.getEmpresaNome().trim() : ticker.replace("BMFBOVESPA:", ""));
        } else {
            destino.setEmpresaTicker(null);
            destino.setEmpresaNome(null);
        }
    }

    private String tituloPadrao(String tipo, String empresaTicker) {
        return switch (tipo) {
            case "CRIPTO" -> "Como está o Mundo Cripto";
            case "POLITICA_BR" -> "Como está a Política do Brasil";
            case "INVESTIMENTOS_BR" -> "Como estão os Investimentos no Brasil";
            case "DIVIDENDOS_FIIS" -> "Dividendos & Fundos Imobiliários";
            case "BIG_TECHS" -> "Big Techs & Stocks EUA";
            case "EMPRESAS_IBOV" -> "Empresa vs Ibovespa" + (empresaTicker != null && !empresaTicker.isBlank() ? " (" + empresaTicker + ")" : "");
            default -> "Rotina do Mercado";
        };
    }

    private List<Map<String, String>> buscarNoticiasPorRotina(Rotina r, int limite) {
        String baseQuery = switch (r.getTipo() != null ? r.getTipo() : "CRIPTO") {
            case "CRIPTO" -> "(bitcoin OR ethereum OR solana OR criptomoedas mercado cripto)";
            case "POLITICA_BR" -> "(politica brasil congresso governo economia brasilia)";
            case "INVESTIMENTOS_BR" -> "(selic OR tesouro direto OR investimentos brasil ibovespa renda fixa)";
            case "DIVIDENDOS_FIIS" -> "(dividendos b3 OR fundos imobiliarios fiis ifix)";
            case "BIG_TECHS" -> "(nvidia OR apple OR microsoft OR nasdaq wall street acoes eua)";
            case "EMPRESAS_IBOV" -> {
                String codigo = r.getEmpresaTicker() != null ? r.getEmpresaTicker().replace("BMFBOVESPA:", "").replace("NASDAQ:", "").replace("NYSE:", "") : "PETR4";
                String nome = (r.getEmpresaNome() != null && !r.getEmpresaNome().isBlank()) ? r.getEmpresaNome() : codigo;
                yield "(" + codigo + " OR " + nome + ") (acoes OR ibovespa OR b3)";
            }
            default -> "(mercado financeiro brasil ibovespa)";
        };

        String extras = (r.getPalavrasChave() != null && !r.getPalavrasChave().isBlank())
                ? " " + r.getPalavrasChave().trim()
                : "";
        int dias = r.getPeriodoDias();
        String query = baseQuery + extras + " when:" + dias + "d";

        String cacheKey = query + "|" + limite;
        CacheEntry cached = rssCache.get(cacheKey);
        if (cached != null && Instant.now().isBefore(cached.expiraEm())) {
            return cached.noticias();
        }

        String rssUrl = "https://news.google.com/rss/search?q="
                + URLEncoder.encode(query, StandardCharsets.UTF_8)
                + "&hl=pt-BR&gl=BR&ceid=BR:pt-419";

        List<Map<String, String>> resultado = new ArrayList<>();
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(rssUrl))
                    .timeout(Duration.ofSeconds(7))
                    .header("User-Agent", "Mozilla/5.0 (NexusK)")
                    .GET()
                    .build();

            HttpResponse<InputStream> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofInputStream());
            if (resp.statusCode() == 200) {
                DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
                factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
                Document doc = factory.newDocumentBuilder().parse(resp.body());
                NodeList items = doc.getElementsByTagName("item");

                int max = Math.min(items.getLength(), limite);
                for (int i = 0; i < max; i++) {
                    Element el = (Element) items.item(i);
                    String tituloBruto = getTagText(el, "title");
                    String link = getTagText(el, "link");
                    String pubDate = getTagText(el, "pubDate");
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
                    noticia.put("fonte", fonte.isBlank() ? "Notícias" : fonte.trim());
                    noticia.put("link", link.trim());
                    noticia.put("data", pubDate.trim());
                    resultado.add(noticia);
                }

                if (!resultado.isEmpty()) {
                    rssCache.put(cacheKey, new CacheEntry(resultado, Instant.now().plus(Duration.ofMinutes(5))));
                }
            }
        } catch (Exception ignored) {
            if (cached != null) {
                return cached.noticias();
            }
        }
        return resultado;
    }

    private String montarTextoEmail(Rotina r, List<Map<String, String>> noticias) {
        StringBuilder sb = new StringBuilder();
        sb.append("NEXUS K — Briefing da Rotina: ").append(r.getTitulo()).append("\n");
        sb.append("Gerado em: ").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))).append("\n");
        if (r.getPalavrasChave() != null && !r.getPalavrasChave().isBlank()) {
            sb.append("Palavras-chave: ").append(r.getPalavrasChave()).append("\n");
        }
        sb.append("\n");
        if (noticias.isEmpty()) {
            sb.append("Nenhuma notícia encontrada neste período.\n");
        } else {
            for (int i = 0; i < noticias.size(); i++) {
                Map<String, String> n = noticias.get(i);
                sb.append(i + 1).append(". ").append(n.get("titulo"))
                        .append(" (").append(n.get("fonte")).append(")\n")
                        .append("   ").append(n.get("link")).append("\n\n");
            }
        }
        return sb.toString();
    }

    private String enviarEmailBriefing(String destinatario, String titulo, String corpo) {
        if (mailSender == null || mailFrom == null || mailFrom.isBlank()) {
            return "SMTP_NAO_CONFIGURADO";
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(mailFrom);
            msg.setTo(destinatario);
            msg.setSubject("[Nexus K] " + titulo);
            msg.setText(corpo);
            mailSender.send(msg);
            return "ENVIADO";
        } catch (Exception ex) {
            return "ERRO_ENVIO";
        }
    }

    private String getTagText(Element parent, String tag) {
        NodeList list = parent.getElementsByTagName(tag);
        if (list.getLength() == 0 || list.item(0) == null) {
            return "";
        }
        return list.item(0).getTextContent() != null ? list.item(0).getTextContent() : "";
    }
}
