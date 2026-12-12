package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.Seguidor;

import java.util.List;
import java.util.Optional;

public interface SeguidorRepository extends JpaRepository<Seguidor, Long> {
    List<Seguidor> findBySeguidorId(Long seguidorId);
    List<Seguidor> findBySeguidoId(Long seguidoId);
    Optional<Seguidor> findBySeguidorIdAndSeguidoId(Long seguidorId, Long seguidoId);
    long countBySeguidorId(Long seguidorId);
    long countBySeguidoId(Long seguidoId);
}
