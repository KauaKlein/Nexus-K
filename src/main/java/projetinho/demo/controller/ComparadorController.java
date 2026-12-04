package projetinho.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.ComparadorItem;
import projetinho.demo.entity.Usuario;
import projetinho.demo.repository.ComparadorItemRepository;
import projetinho.demo.security.AuthHelper;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/comparador")
public class ComparadorController {

    private static final Set<String> STATUS_VALIDOS = Set.of(
            "PESQUISANDO", "QUERO_COMPRAR", "PRETENDO_VENDER", "COMPRADO", "VENDIDO"
    );

    private final ComparadorItemRepository repository;
    private final AuthHelper authHelper;

    public ComparadorController(ComparadorItemRepository repository, AuthHelper authHelper) {
        this.repository = repository;
        this.authHelper = authHelper;
    }

    @GetMapping
    public List<ComparadorItem> listar() {
        Usuario u = authHelper.exigirPermissao("comparador");
        return repository.findByUsuarioIdOrderByIdDesc(u.getId());
    }

    @PostMapping
    public ComparadorItem criar(@RequestBody ComparadorItem payload) {
        Usuario u = authHelper.exigirPermissao("comparador");
        ComparadorItem item = new ComparadorItem();
        item.setUsuarioId(u.getId());
        aplicarCampos(item, payload);
        return repository.save(item);
    }

    @PutMapping("/{id}")
    public ComparadorItem atualizar(@PathVariable Long id, @RequestBody ComparadorItem payload) {
        Usuario u = authHelper.exigirPermissao("comparador");
        ComparadorItem existente = repository.findByIdAndUsuarioId(id, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado."));
        aplicarCampos(existente, payload);
        return repository.save(existente);
    }

    @DeleteMapping("/{id}")
    public void deletar(@PathVariable Long id) {
        Usuario u = authHelper.exigirPermissao("comparador");
        ComparadorItem existente = repository.findByIdAndUsuarioId(id, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado."));
        repository.delete(existente);
    }

    private void aplicarCampos(ComparadorItem destino, ComparadorItem origem) {
        destino.setNome(origem.getNome() != null ? origem.getNome().trim() : "Produto sem nome");
        destino.setCategoria(origem.getCategoria() != null && !origem.getCategoria().isBlank() ? origem.getCategoria().trim() : "Outros");
        destino.setFoto(origem.getFoto());
        destino.setPrecoReferencia(origem.getPrecoReferencia());
        destino.setLojaReferencia(origem.getLojaReferencia() != null ? origem.getLojaReferencia().trim() : "");
        destino.setPrecoEncontrado(origem.getPrecoEncontrado());
        destino.setLojaEncontrada(origem.getLojaEncontrada() != null ? origem.getLojaEncontrada().trim() : "");
        destino.setPrecoVenda(origem.getPrecoVenda());
        String status = origem.getStatus() != null ? origem.getStatus().trim().toUpperCase() : "PESQUISANDO";
        destino.setStatus(STATUS_VALIDOS.contains(status) ? status : "PESQUISANDO");
        destino.setLink(origem.getLink() != null ? origem.getLink().trim() : "");
        destino.setObservacao(origem.getObservacao() != null ? origem.getObservacao().trim() : "");
    }
}
