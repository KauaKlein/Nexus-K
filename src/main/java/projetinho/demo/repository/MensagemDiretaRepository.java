package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import projetinho.demo.entity.MensagemDireta;

import java.util.List;

public interface MensagemDiretaRepository extends JpaRepository<MensagemDireta, Long> {

    @Query("SELECT m FROM MensagemDireta m WHERE (m.remetenteId = :u1 AND m.destinatarioId = :u2) OR (m.remetenteId = :u2 AND m.destinatarioId = :u1) ORDER BY m.criadoEm ASC, m.id ASC")
    List<MensagemDireta> findConversa(@Param("u1") Long u1, @Param("u2") Long u2);

    @Query("SELECT m FROM MensagemDireta m WHERE m.remetenteId = :uid OR m.destinatarioId = :uid ORDER BY m.criadoEm DESC, m.id DESC")
    List<MensagemDireta> findTodasDoUsuario(@Param("uid") Long uid);

    long countByDestinatarioIdAndLidaFalse(Long destinatarioId);
}
