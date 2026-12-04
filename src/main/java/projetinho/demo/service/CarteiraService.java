package projetinho.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.Carteira;
import projetinho.demo.repository.CarteiraRepository;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class CarteiraService {

    @Autowired
    CarteiraRepository repository;

    public Carteira salvar(Carteira carteira, Long usuarioId) {
        int totalParcelas = (carteira.getParcelasTotal() != null && carteira.getParcelasTotal() > 1)
                ? Math.min(carteira.getParcelasTotal(), 60)
                : 1;

        if (totalParcelas == 1) {
            carteira.setId(null);
            carteira.setUsuarioId(usuarioId);
            carteira.setParcelasTotal(1);
            carteira.setParcelaAtual(1);
            return repository.save(carteira);
        }

        // Gera todas as parcelas mensais automaticamente
        String grupo = UUID.randomUUID().toString();
        LocalDate dataBase = carteira.getData() != null ? carteira.getData() : LocalDate.now();
        String descBase = carteira.getDescricao() != null ? carteira.getDescricao().trim() : "Parcelado";
        double valorParcela = carteira.getValor() != null ? carteira.getValor() : 0.0;

        List<Carteira> parcelas = new ArrayList<>();
        for (int i = 1; i <= totalParcelas; i++) {
            Carteira p = new Carteira();
            p.setUsuarioId(usuarioId);
            p.setDescricao(descBase + " (" + i + "/" + totalParcelas + ")");
            p.setValor(valorParcela);
            p.setTipo(carteira.getTipo());
            p.setCategoria(carteira.getCategoria());
            p.setData(dataBase.plusMonths(i - 1L));
            p.setParcelasTotal(totalParcelas);
            p.setParcelaAtual(i);
            p.setGrupoParcelamento(grupo);
            parcelas.add(p);
        }
        List<Carteira> salvas = repository.saveAll(parcelas);
        return salvas.get(0);
    }

    public List<Carteira> listarTodos(Long usuarioId) {
        return repository.findByUsuarioId(usuarioId);
    }

    public Carteira atualizar(Long id, Carteira novosDados, Long usuarioId) {
        Carteira existente = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lançamento não encontrado"));

        if (!usuarioId.equals(existente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para alterar este lançamento");
        }

        existente.setDescricao(novosDados.getDescricao());
        existente.setValor(novosDados.getValor());
        existente.setTipo(novosDados.getTipo());
        existente.setCategoria(novosDados.getCategoria());
        existente.setData(novosDados.getData());
        return repository.save(existente);
    }

    public void deletar(Long id, Long usuarioId) {
        Carteira existente = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lançamento não encontrado"));

        if (!usuarioId.equals(existente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para excluir este lançamento");
        }

        repository.deleteById(id);
    }
}
