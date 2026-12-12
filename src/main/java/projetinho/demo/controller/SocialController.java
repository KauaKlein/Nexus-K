package projetinho.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.MensagemDireta;
import projetinho.demo.entity.Seguidor;
import projetinho.demo.entity.Usuario;
import projetinho.demo.repository.MensagemDiretaRepository;
import projetinho.demo.repository.SeguidorRepository;
import projetinho.demo.repository.UsuarioRepository;
import projetinho.demo.security.AuthHelper;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/social")
public class SocialController {

    private final UsuarioRepository usuarioRepository;
    private final SeguidorRepository seguidorRepository;
    private final MensagemDiretaRepository mensagemRepository;
    private final AuthHelper authHelper;

    public SocialController(UsuarioRepository usuarioRepository,
                            SeguidorRepository seguidorRepository,
                            MensagemDiretaRepository mensagemRepository,
                            AuthHelper authHelper) {
        this.usuarioRepository = usuarioRepository;
        this.seguidorRepository = seguidorRepository;
        this.mensagemRepository = mensagemRepository;
        this.authHelper = authHelper;
    }

    @GetMapping("/perfil")
    public Map<String, Object> meuPerfil() {
        Usuario u = authHelper.getUsuarioLogado();
        long seguindo = seguidorRepository.countBySeguidorId(u.getId());
        long seguidores = seguidorRepository.countBySeguidoId(u.getId());
        long naoLidas = mensagemRepository.countByDestinatarioIdAndLidaFalse(u.getId());

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("id", u.getId());
        resp.put("nome", u.getNome());
        resp.put("fotoUrl", u.getFotoUrl() != null ? u.getFotoUrl() : "");
        resp.put("seguindo", seguindo);
        resp.put("seguidores", seguidores);
        resp.put("naoLidas", naoLidas);
        return resp;
    }

    @GetMapping("/usuarios")
    public List<Map<String, Object>> buscarUsuarios(@RequestParam(defaultValue = "") String q) {
        Usuario eu = authHelper.getUsuarioLogado();
        String termo = q == null ? "" : q.trim().toLowerCase();

        Set<Long> seguindoIds = seguidorRepository.findBySeguidorId(eu.getId()).stream()
                .map(Seguidor::getSeguidoId)
                .collect(Collectors.toSet());

        return usuarioRepository.findAll().stream()
                .filter(u -> !Objects.equals(u.getId(), eu.getId()))
                .filter(u -> termo.isEmpty() || (u.getNome() != null && u.getNome().toLowerCase().contains(termo)))
                .sorted(Comparator.comparing(u -> u.getNome() != null ? u.getNome().toLowerCase() : ""))
                .limit(30)
                .map(u -> {
                    // Nunca expõe e-mail, senha ou permissões de terceiros!
                    Map<String, Object> dto = new LinkedHashMap<>();
                    dto.put("id", u.getId());
                    dto.put("nome", u.getNome() != null ? u.getNome() : "Usuário");
                    dto.put("fotoUrl", u.getFotoUrl() != null ? u.getFotoUrl() : "");
                    dto.put("seguindo", seguindoIds.contains(u.getId()));
                    return dto;
                })
                .toList();
    }

    @PostMapping("/seguir/{alvoId}")
    public Map<String, Object> alternarSeguir(@PathVariable Long alvoId) {
        Usuario eu = authHelper.getUsuarioLogado();
        if (Objects.equals(eu.getId(), alvoId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Você não pode seguir a si mesmo.");
        }
        usuarioRepository.findById(alvoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado."));

        Optional<Seguidor> existente = seguidorRepository.findBySeguidorIdAndSeguidoId(eu.getId(), alvoId);
        boolean agoraSeguindo;
        if (existente.isPresent()) {
            seguidorRepository.delete(existente.get());
            agoraSeguindo = false;
        } else {
            Seguidor novo = new Seguidor();
            novo.setSeguidorId(eu.getId());
            novo.setSeguidoId(alvoId);
            seguidorRepository.save(novo);
            agoraSeguindo = true;
        }

        return Map.of(
                "alvoId", alvoId,
                "seguindo", agoraSeguindo,
                "totalSeguindo", seguidorRepository.countBySeguidorId(eu.getId())
        );
    }

    @GetMapping("/conversas")
    public List<Map<String, Object>> listarConversas() {
        Usuario eu = authHelper.getUsuarioLogado();
        List<MensagemDireta> todas = mensagemRepository.findTodasDoUsuario(eu.getId());
        Set<Long> seguindoIds = seguidorRepository.findBySeguidorId(eu.getId()).stream()
                .map(Seguidor::getSeguidoId)
                .collect(Collectors.toSet());

        Map<Long, MensagemDireta> ultimaPorPessoa = new LinkedHashMap<>();
        Map<Long, Integer> naoLidasPorPessoa = new HashMap<>();

        for (MensagemDireta m : todas) {
            Long outroId = Objects.equals(m.getRemetenteId(), eu.getId()) ? m.getDestinatarioId() : m.getRemetenteId();
            ultimaPorPessoa.putIfAbsent(outroId, m);
            if (Objects.equals(m.getDestinatarioId(), eu.getId()) && !Boolean.TRUE.equals(m.getLida())) {
                naoLidasPorPessoa.merge(outroId, 1, Integer::sum);
            }
        }

        // Inclui pessoas seguidas mesmo que ainda não tenham mensagens
        LinkedHashSet<Long> contatosIds = new LinkedHashSet<>(ultimaPorPessoa.keySet());
        contatosIds.addAll(seguindoIds);

        if (contatosIds.isEmpty()) {
            return List.of();
        }

        Map<Long, Usuario> usuariosMap = usuarioRepository.findAllById(contatosIds).stream()
                .collect(Collectors.toMap(Usuario::getId, u -> u));

        List<Map<String, Object>> resp = new ArrayList<>();
        for (Long cid : contatosIds) {
            Usuario outro = usuariosMap.get(cid);
            if (outro == null) continue;
            MensagemDireta ult = ultimaPorPessoa.get(cid);
            Map<String, Object> dto = new LinkedHashMap<>();
            dto.put("usuarioId", outro.getId());
            dto.put("nome", outro.getNome() != null ? outro.getNome() : "Usuário");
            dto.put("fotoUrl", outro.getFotoUrl() != null ? outro.getFotoUrl() : "");
            dto.put("seguindo", seguindoIds.contains(outro.getId()));
            dto.put("naoLidas", naoLidasPorPessoa.getOrDefault(cid, 0));
            if (ult != null) {
                String preview = (ult.getNoticiaTitulo() != null && !ult.getNoticiaTitulo().isBlank())
                        ? "📰 " + ult.getNoticiaTitulo()
                        : (ult.getTexto() != null ? ult.getTexto() : "");
                dto.put("ultimaMensagem", preview);
                dto.put("ultimaData", ult.getCriadoEm() != null ? ult.getCriadoEm().toString() : "");
            } else {
                dto.put("ultimaMensagem", "Iniciar conversa");
                dto.put("ultimaData", "");
            }
            resp.add(dto);
        }
        return resp;
    }

    @GetMapping("/mensagens/{outroId}")
    public List<Map<String, Object>> listarMensagens(@PathVariable Long outroId) {
        Usuario eu = authHelper.getUsuarioLogado();
        List<MensagemDireta> lista = mensagemRepository.findConversa(eu.getId(), outroId);

        List<MensagemDireta> paraMarcarLida = new ArrayList<>();
        for (MensagemDireta m : lista) {
            if (Objects.equals(m.getDestinatarioId(), eu.getId()) && !Boolean.TRUE.equals(m.getLida())) {
                m.setLida(true);
                paraMarcarLida.add(m);
            }
        }
        if (!paraMarcarLida.isEmpty()) {
            mensagemRepository.saveAll(paraMarcarLida);
        }

        return lista.stream().map(m -> toMsgDto(m, eu.getId())).toList();
    }

    @PostMapping("/mensagens")
    public Map<String, Object> enviarMensagem(@RequestBody Map<String, Object> body) {
        Usuario eu = authHelper.getUsuarioLogado();
        if (body.get("destinatarioId") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o destinatário.");
        }
        Long destId = Long.parseLong(String.valueOf(body.get("destinatarioId")));
        if (Objects.equals(eu.getId(), destId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não é possível enviar mensagem para si mesmo.");
        }
        usuarioRepository.findById(destId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Destinatário não encontrado."));

        String texto = body.get("texto") != null ? String.valueOf(body.get("texto")).trim() : "";
        String noticiaTitulo = body.get("noticiaTitulo") != null ? String.valueOf(body.get("noticiaTitulo")).trim() : "";
        String noticiaLink = body.get("noticiaLink") != null ? String.valueOf(body.get("noticiaLink")).trim() : "";
        String noticiaImagem = body.get("noticiaImagem") != null ? String.valueOf(body.get("noticiaImagem")).trim() : "";
        String noticiaFonte = body.get("noticiaFonte") != null ? String.valueOf(body.get("noticiaFonte")).trim() : "";
        String noticiaCategoria = body.get("noticiaCategoria") != null ? String.valueOf(body.get("noticiaCategoria")).trim().toUpperCase() : "";

        if (texto.isBlank() && noticiaTitulo.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Digite uma mensagem ou encaminhe uma notícia.");
        }

        // Sanitiza URLs para aceitar apenas http/https
        if (!noticiaLink.isBlank() && !(noticiaLink.startsWith("https://") || noticiaLink.startsWith("http://"))) {
            noticiaLink = "";
        }
        if (!noticiaImagem.isBlank() && !(noticiaImagem.startsWith("https://") || noticiaImagem.startsWith("http://"))) {
            noticiaImagem = "";
        }

        MensagemDireta m = new MensagemDireta();
        m.setRemetenteId(eu.getId());
        m.setDestinatarioId(destId);
        m.setTexto(texto.length() > 950 ? texto.substring(0, 950) : texto);
        m.setNoticiaTitulo(noticiaTitulo.length() > 380 ? noticiaTitulo.substring(0, 380) : noticiaTitulo);
        m.setNoticiaLink(noticiaLink.length() > 580 ? noticiaLink.substring(0, 580) : noticiaLink);
        m.setNoticiaImagem(noticiaImagem.length() > 580 ? noticiaImagem.substring(0, 580) : noticiaImagem);
        m.setNoticiaFonte(noticiaFonte.length() > 110 ? noticiaFonte.substring(0, 110) : noticiaFonte);
        m.setNoticiaCategoria(noticiaCategoria);
        m.setLida(false);

        MensagemDireta salva = mensagemRepository.save(m);
        return toMsgDto(salva, eu.getId());
    }

    @PutMapping("/mensagens/{id}")
    public Map<String, Object> editarMensagem(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Usuario eu = authHelper.getUsuarioLogado();
        MensagemDireta m = mensagemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mensagem não encontrada."));
        if (!Objects.equals(m.getRemetenteId(), eu.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você só pode editar suas próprias mensagens.");
        }
        String novoTexto = body.getOrDefault("texto", "").trim();
        boolean temNoticia = m.getNoticiaTitulo() != null && !m.getNoticiaTitulo().isBlank();
        if (novoTexto.isBlank() && !temNoticia) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A mensagem não pode ficar vazia.");
        }
        m.setTexto(novoTexto.length() > 950 ? novoTexto.substring(0, 950) : novoTexto);
        m.setEditada(true);
        return toMsgDto(mensagemRepository.save(m), eu.getId());
    }

    @DeleteMapping("/mensagens/{id}")
    public void apagarMensagem(@PathVariable Long id) {
        Usuario eu = authHelper.getUsuarioLogado();
        MensagemDireta m = mensagemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mensagem não encontrada."));
        if (!Objects.equals(m.getRemetenteId(), eu.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você só pode apagar suas próprias mensagens.");
        }
        mensagemRepository.delete(m);
    }

    private Map<String, Object> toMsgDto(MensagemDireta m, Long meuId) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", m.getId());
        dto.put("minha", Objects.equals(m.getRemetenteId(), meuId));
        dto.put("remetenteId", m.getRemetenteId());
        dto.put("destinatarioId", m.getDestinatarioId());
        dto.put("texto", m.getTexto() != null ? m.getTexto() : "");
        dto.put("noticiaTitulo", m.getNoticiaTitulo() != null ? m.getNoticiaTitulo() : "");
        dto.put("noticiaLink", m.getNoticiaLink() != null ? m.getNoticiaLink() : "");
        dto.put("noticiaImagem", m.getNoticiaImagem() != null ? m.getNoticiaImagem() : "");
        dto.put("noticiaFonte", m.getNoticiaFonte() != null ? m.getNoticiaFonte() : "");
        dto.put("noticiaCategoria", m.getNoticiaCategoria() != null ? m.getNoticiaCategoria() : "");
        dto.put("lida", Boolean.TRUE.equals(m.getLida()));
        dto.put("editada", Boolean.TRUE.equals(m.getEditada()));
        dto.put("criadoEm", m.getCriadoEm() != null ? m.getCriadoEm().toString() : "");
        return dto;
    }
}
