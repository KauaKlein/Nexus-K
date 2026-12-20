package projetinho.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.JogoBiblioteca;
import projetinho.demo.repository.JogoBibliotecaRepository;
import projetinho.demo.security.AuthHelper;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/biblioteca")
public class BibliotecaJogosController {

    private static final Set<String> STATUS_VALIDOS = Set.of("QUERO_JOGAR", "JOGANDO", "ZERADO", "PLATINADO");
    private static final Set<String> DURACOES_VALIDAS = Set.of("CURTO", "MEDIO", "LONGO");

    private final JogoBibliotecaRepository repository;
    private final AuthHelper authHelper;

    public BibliotecaJogosController(JogoBibliotecaRepository repository, AuthHelper authHelper) {
        this.repository = repository;
        this.authHelper = authHelper;
    }

    private String normalizarStatus(String raw) {
        if (raw == null) return "QUERO_JOGAR";
        String up = raw.trim().toUpperCase();
        return STATUS_VALIDOS.contains(up) ? up : "QUERO_JOGAR";
    }

    private String normalizarDuracao(String raw) {
        if (raw == null) return "MEDIO";
        String up = raw.trim().toUpperCase();
        return DURACOES_VALIDAS.contains(up) ? up : "MEDIO";
    }

    private Double normalizarNota(Double nota) {
        if (nota == null) return null;
        if (nota < 0.0) return 0.0;
        if (nota > 10.0) return 10.0;
        return Math.round(nota * 10.0) / 10.0;
    }

    @GetMapping
    public List<JogoBiblioteca> listar() {
        Long uid = authHelper.exigirPermissao("catalogo").getId();
        return repository.findByUsuarioIdOrderByIdDesc(uid);
    }

    @PostMapping
    public JogoBiblioteca criar(@RequestBody JogoBiblioteca req) {
        Long uid = authHelper.exigirPermissao("catalogo").getId();
        if (req.getNome() == null || req.getNome().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o nome do jogo.");
        }

        JogoBiblioteca jogo = new JogoBiblioteca();
        jogo.setUsuarioId(uid);
        jogo.setNome(req.getNome().trim());
        String status = normalizarStatus(req.getStatus());
        jogo.setStatus(status);
        jogo.setPlataforma(req.getPlataforma() != null && !req.getPlataforma().isBlank() ? req.getPlataforma().trim() : "PS5");
        jogo.setGenero(req.getGenero() != null && !req.getGenero().isBlank() ? req.getGenero().trim() : "Ação / Aventura");
        jogo.setDuracao(normalizarDuracao(req.getDuracao()));
        jogo.setHorasJogadas(req.getHorasJogadas() != null && req.getHorasJogadas() >= 0 ? req.getHorasJogadas() : 0.0);
        jogo.setNota(normalizarNota(req.getNota()));
        jogo.setImg(req.getImg() != null ? req.getImg().trim() : "");
        if ("ZERADO".equals(status) || "PLATINADO".equals(status)) {
            jogo.setConcluidoEm(req.getConcluidoEm() != null ? req.getConcluidoEm() : LocalDate.now());
        }
        return repository.save(jogo);
    }

    @PutMapping("/{id}")
    public JogoBiblioteca atualizar(@PathVariable Long id, @RequestBody JogoBiblioteca req) {
        Long uid = authHelper.exigirPermissao("catalogo").getId();
        JogoBiblioteca existente = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Jogo não encontrado."));
        if (!uid.equals(existente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para alterar este jogo.");
        }
        if (req.getNome() != null && !req.getNome().trim().isEmpty()) {
            existente.setNome(req.getNome().trim());
        }
        String novoStatus = normalizarStatus(req.getStatus());
        existente.setStatus(novoStatus);
        if (req.getPlataforma() != null && !req.getPlataforma().isBlank()) {
            existente.setPlataforma(req.getPlataforma().trim());
        }
        if (req.getGenero() != null && !req.getGenero().isBlank()) {
            existente.setGenero(req.getGenero().trim());
        }
        existente.setDuracao(normalizarDuracao(req.getDuracao()));
        existente.setHorasJogadas(req.getHorasJogadas() != null && req.getHorasJogadas() >= 0 ? req.getHorasJogadas() : 0.0);
        existente.setNota(normalizarNota(req.getNota()));
        existente.setImg(req.getImg() != null ? req.getImg().trim() : "");

        if ("ZERADO".equals(novoStatus) || "PLATINADO".equals(novoStatus)) {
            if (existente.getConcluidoEm() == null) {
                existente.setConcluidoEm(LocalDate.now());
            }
        } else {
            existente.setConcluidoEm(null);
        }

        return repository.save(existente);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id) {
        Long uid = authHelper.exigirPermissao("catalogo").getId();
        JogoBiblioteca existente = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Jogo não encontrado."));
        if (!uid.equals(existente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para remover este jogo.");
        }
        repository.deleteById(id);
    }
}
