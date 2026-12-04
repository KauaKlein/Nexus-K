package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.Rotina;

import java.util.List;
import java.util.Optional;

public interface RotinaRepository extends JpaRepository<Rotina, Long> {
    List<Rotina> findByUsuarioIdOrderByIdDesc(Long usuarioId);
    List<Rotina> findByUsuarioIdAndAtivaTrueAndMostrarNaHomeTrueOrderByIdDesc(Long usuarioId);
    List<Rotina> findByAtivaTrueAndEnviarEmailTrue();
    Optional<Rotina> findByIdAndUsuarioId(Long id, Long usuarioId);
}
