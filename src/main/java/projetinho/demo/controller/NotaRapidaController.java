package projetinho.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.NotaRapida;
import projetinho.demo.repository.NotaRapidaRepository;
import projetinho.demo.security.AuthHelper;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/notas")
public class NotaRapidaController {

    private static final Set<String> CATEGORIAS_VALIDAS = Set.of(
            "IDEIA", "ESTUDO", "LINK", "LEMBRETE", "GERAL"
    );

    private final NotaRapidaRepository repository;
    private final AuthHelper authHelper;

    public NotaRapidaController(NotaRapidaRepository repository, AuthHelper authHelper) {
        this.repository = repository;
        this.authHelper = authHelper;
    }

    private String normalizarCategoria(String raw) {
        if (raw == null) return "GERAL";
        String up = raw.trim().toUpperCase();
        return CATEGORIAS_VALIDAS.contains(up) ? up : "GERAL";
    }

    @GetMapping
    public List<NotaRapida> listar() {
        Long uid = authHelper.getUsuarioLogado().getId();
        return repository.findByUsuarioIdOrderByFixadaDescAtualizadaEmDesc(uid);
    }

    @PostMapping
    public NotaRapida criar(@RequestBody NotaRapida req) {
        Long uid = authHelper.getUsuarioLogado().getId();
        String titulo = req.getTitulo() != null ? req.getTitulo().trim() : "";
        String conteudo = req.getConteudo() != null ? req.getConteudo().trim() : "";
        if (titulo.isEmpty() && conteudo.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escreva um título ou conteúdo para a nota.");
        }
        if (titulo.isEmpty()) {
            titulo = conteudo.length() > 48 ? conteudo.substring(0, 48) + "..." : conteudo;
        }
        NotaRapida n = new NotaRapida();
        n.setUsuarioId(uid);
        n.setTitulo(titulo);
        n.setConteudo(conteudo);
        n.setCategoria(normalizarCategoria(req.getCategoria()));
        n.setLinkUrl(req.getLinkUrl() != null ? req.getLinkUrl().trim() : "");
        n.setFixada(Boolean.TRUE.equals(req.getFixada()));
        n.setAtualizadaEm(LocalDateTime.now());
        return repository.save(n);
    }

    @PutMapping("/{id}")
    public NotaRapida atualizar(@PathVariable Long id, @RequestBody NotaRapida req) {
        Long uid = authHelper.getUsuarioLogado().getId();
        NotaRapida existente = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nota não encontrada."));
        if (!uid.equals(existente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para alterar esta nota.");
        }
        if (req.getTitulo() != null && !req.getTitulo().trim().isEmpty()) {
            existente.setTitulo(req.getTitulo().trim());
        }
        if (req.getConteudo() != null) {
            existente.setConteudo(req.getConteudo().trim());
        }
        existente.setCategoria(normalizarCategoria(req.getCategoria()));
        if (req.getLinkUrl() != null) {
            existente.setLinkUrl(req.getLinkUrl().trim());
        }
        if (req.getFixada() != null) {
            existente.setFixada(req.getFixada());
        }
        existente.setAtualizadaEm(LocalDateTime.now());
        return repository.save(existente);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id) {
        Long uid = authHelper.getUsuarioLogado().getId();
        NotaRapida existente = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nota não encontrada."));
        if (!uid.equals(existente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para excluir esta nota.");
        }
        repository.deleteById(id);
    }
}
