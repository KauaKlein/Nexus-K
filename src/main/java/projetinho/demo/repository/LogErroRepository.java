package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.LogErro;

import java.util.List;

public interface LogErroRepository extends JpaRepository<LogErro, Long> {
    List<LogErro> findTop100ByOrderByDataHoraDesc();
}
