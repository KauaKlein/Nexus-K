package projetinho.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import projetinho.demo.entity.IaMensagem;

import java.util.List;

public interface IaMensagemRepository extends JpaRepository<IaMensagem, Long> {
    List<IaMensagem> findByConversaIdOrderByIdAsc(Long conversaId);
    void deleteByConversaId(Long conversaId);
}
