package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.IaConversa;

import java.util.List;
import java.util.Optional;

public interface IaConversaRepository extends JpaRepository<IaConversa, Long> {
    List<IaConversa> findByUsuarioIdOrderByFavoritaDescAtualizadaEmDesc(Long usuarioId);
    Optional<IaConversa> findByIdAndUsuarioId(Long id, Long usuarioId);
}
