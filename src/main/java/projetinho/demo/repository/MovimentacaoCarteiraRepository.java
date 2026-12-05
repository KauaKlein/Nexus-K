package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.MovimentacaoCarteira;

import java.util.List;
import java.util.Optional;

public interface MovimentacaoCarteiraRepository extends JpaRepository<MovimentacaoCarteira, Long> {
    List<MovimentacaoCarteira> findByUsuarioIdOrderByDataOperacaoDescIdDesc(Long usuarioId);
    List<MovimentacaoCarteira> findByUsuarioIdOrderByDataOperacaoAscIdAsc(Long usuarioId);
    Optional<MovimentacaoCarteira> findByIdAndUsuarioId(Long id, Long usuarioId);
}
