package projetinho.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.Assinatura;
import projetinho.demo.repository.AssinaturaRepository;
import projetinho.demo.security.AuthHelper;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/assinaturas")
public class AssinaturaController {

    private static final Set<String> CATEGORIAS_VALIDAS = Set.of(
            "STREAMING", "GAMES", "MUSICA", "SOFTWARE", "CASA", "SAUDE", "OUTRO"
    );

    private final AssinaturaRepository repository;
    private final AuthHelper authHelper;

    public AssinaturaController(AssinaturaRepository repository, AuthHelper authHelper) {
        this.repository = repository;
        this.authHelper = authHelper;
    }

    private String normalizarCategoria(String raw) {
        if (raw == null) return "STREAMING";
        String up = raw.trim().toUpperCase();
        return CATEGORIAS_VALIDAS.contains(up) ? up : "OUTRO";
    }

    private String normalizarCiclo(String raw) {
        return raw != null && "ANUAL".equalsIgnoreCase(raw.trim()) ? "ANUAL" : "MENSAL";
    }

    private Integer normalizarDia(Integer dia) {
        if (dia == null) return 1;
        return Math.max(1, Math.min(31, dia));
    }

    @GetMapping
    public List<Assinatura> listar() {
        Long uid = authHelper.getUsuarioLogado().getId();
        return repository.findByUsuarioIdOrderByAtivaDescValorDesc(uid);
    }

    @PostMapping
    public Assinatura criar(@RequestBody Assinatura req) {
        Long uid = authHelper.getUsuarioLogado().getId();
        if (req.getNome() == null || req.getNome().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o nome da assinatura.");
        }
        Assinatura a = new Assinatura();
        a.setUsuarioId(uid);
        a.setNome(req.getNome().trim());
        a.setCategoria(normalizarCategoria(req.getCategoria()));
        a.setValor(req.getValor() != null && req.getValor() >= 0 ? req.getValor() : 0.0);
        a.setCiclo(normalizarCiclo(req.getCiclo()));
        a.setDiaCobranca(normalizarDia(req.getDiaCobranca()));
        a.setAtiva(req.getAtiva() == null || Boolean.TRUE.equals(req.getAtiva()));
        a.setObservacao(req.getObservacao() != null ? req.getObservacao().trim() : "");
        return repository.save(a);
    }

    @PutMapping("/{id}")
    public Assinatura atualizar(@PathVariable Long id, @RequestBody Assinatura req) {
        Long uid = authHelper.getUsuarioLogado().getId();
        Assinatura existente = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assinatura não encontrada."));
        if (!uid.equals(existente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para alterar esta assinatura.");
        }
        if (req.getNome() != null && !req.getNome().trim().isEmpty()) {
            existente.setNome(req.getNome().trim());
        }
        existente.setCategoria(normalizarCategoria(req.getCategoria()));
        existente.setValor(req.getValor() != null && req.getValor() >= 0 ? req.getValor() : 0.0);
        existente.setCiclo(normalizarCiclo(req.getCiclo()));
        existente.setDiaCobranca(normalizarDia(req.getDiaCobranca()));
        if (req.getAtiva() != null) {
            existente.setAtiva(req.getAtiva());
        }
        existente.setObservacao(req.getObservacao() != null ? req.getObservacao().trim() : "");
        return repository.save(existente);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id) {
        Long uid = authHelper.getUsuarioLogado().getId();
        Assinatura existente = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assinatura não encontrada."));
        if (!uid.equals(existente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para excluir esta assinatura.");
        }
        repository.deleteById(id);
    }
}
