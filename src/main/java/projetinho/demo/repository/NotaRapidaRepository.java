package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.NotaRapida;

import java.util.List;

public interface NotaRapidaRepository extends JpaRepository<NotaRapida, Long> {
    List<NotaRapida> findByUsuarioIdOrderByFixadaDescAtualizadaEmDesc(Long usuarioId);
}
