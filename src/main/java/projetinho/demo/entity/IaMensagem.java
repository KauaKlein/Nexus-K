package projetinho.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ia_mensagens")
public class IaMensagem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "conversa_id", nullable = false)
    private Long conversaId;

    @Column(nullable = false, length = 16)
    private String role; // "user" ou "assistant"

    @Column(columnDefinition = "TEXT", nullable = false)
    private String conteudo;

    @Column(length = 120)
    private String meta;

    @Column(name = "criada_em", nullable = false)
    private LocalDateTime criadaEm = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getConversaId() { return conversaId; }
    public void setConversaId(Long conversaId) { this.conversaId = conversaId; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getConteudo() { return conteudo; }
    public void setConteudo(String conteudo) { this.conteudo = conteudo; }

    public String getMeta() { return meta; }
    public void setMeta(String meta) { this.meta = meta; }

    public LocalDateTime getCriadaEm() { return criadaEm; }
    public void setCriadaEm(LocalDateTime criadaEm) { this.criadaEm = criadaEm; }
}
