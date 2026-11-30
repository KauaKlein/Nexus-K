package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.ComparadorItem;

import java.util.List;
import java.util.Optional;

public interface ComparadorItemRepository extends JpaRepository<ComparadorItem, Long> {
    List<ComparadorItem> findByUsuarioIdOrderByIdDesc(Long usuarioId);
    Optional<ComparadorItem> findByIdAndUsuarioId(Long id, Long usuarioId);
}
