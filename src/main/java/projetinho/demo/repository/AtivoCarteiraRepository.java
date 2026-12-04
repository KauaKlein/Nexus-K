package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.AtivoCarteira;

import java.util.List;
import java.util.Optional;

public interface AtivoCarteiraRepository extends JpaRepository<AtivoCarteira, Long> {
    List<AtivoCarteira> findByUsuarioIdOrderByIdDesc(Long usuarioId);
    Optional<AtivoCarteira> findByIdAndUsuarioId(Long id, Long usuarioId);
}
