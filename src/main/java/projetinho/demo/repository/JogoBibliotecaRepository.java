package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.JogoBiblioteca;

import java.util.List;

public interface JogoBibliotecaRepository extends JpaRepository<JogoBiblioteca, Long> {
    List<JogoBiblioteca> findByUsuarioIdOrderByIdDesc(Long usuarioId);
}
