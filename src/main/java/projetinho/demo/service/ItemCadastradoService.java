package projetinho.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.ItemCadastrado;
import projetinho.demo.repository.ItemCadastradoRepository;

import java.util.List;

@Service
public class ItemCadastradoService {

    @Autowired
    ItemCadastradoRepository itemRepository;

    private String normalizarSituacao(ItemCadastrado item) {
        String raw = item.getSituacao();
        if (raw != null && !raw.isBlank()) {
            String up = raw.trim().toUpperCase();
            if ("VENDIDO".equals(up) || "CHEGANDO".equals(up) || "ESTOQUE".equals(up)) {
                return up;
            }
        }
        return Boolean.TRUE.equals(item.getStatus()) ? "VENDIDO" : "ESTOQUE";
    }

    public ItemCadastrado salvar(ItemCadastrado item, Long usuarioId) {
        item.setId(null);
        item.setUsuarioId(usuarioId);
        String sit = normalizarSituacao(item);
        item.setSituacao(sit);
        item.setStatus("VENDIDO".equals(sit));
        return itemRepository.save(item);
    }

    public List<ItemCadastrado> listarTodos(Long usuarioId) {
        return itemRepository.findByUsuarioId(usuarioId);
    }

    public ItemCadastrado atualizar(Long id, ItemCadastrado novosDados, Long usuarioId) {
        ItemCadastrado itemExistente = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item não encontrado"));

        if (!usuarioId.equals(itemExistente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para alterar este item");
        }

        if (novosDados.getIdLote() != null) {
            itemExistente.setIdLote(novosDados.getIdLote());
        }
        itemExistente.setNome(novosDados.getNome());
        itemExistente.setImg(novosDados.getImg());
        itemExistente.setValorPago(novosDados.getValorPago());
        itemExistente.setValorVenda(novosDados.getValorVenda());
        String sit = normalizarSituacao(novosDados);
        itemExistente.setSituacao(sit);
        itemExistente.setStatus("VENDIDO".equals(sit));
        return itemRepository.save(itemExistente);
    }

    public void deletar(Long id, Long usuarioId) {
        ItemCadastrado itemExistente = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item não encontrado"));

        if (!usuarioId.equals(itemExistente.getUsuarioId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para excluir este item");
        }

        itemRepository.deleteById(id);
    }

    public void limparTodos(Long usuarioId) {
        List<ItemCadastrado> itens = itemRepository.findByUsuarioId(usuarioId);
        if (!itens.isEmpty()) {
            itemRepository.deleteAll(itens);
        }
    }
}
