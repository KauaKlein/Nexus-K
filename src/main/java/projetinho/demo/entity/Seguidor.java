package projetinho.demo.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "social_seguidores",
    uniqueConstraints = @UniqueConstraint(columnNames = {"seguidor_id", "seguido_id"})
)
public class Seguidor {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(name = "seguidor_id", nullable = false)
    private Long seguidorId;

    @Column(name = "seguido_id", nullable = false)
    private Long seguidoId;

    private LocalDateTime criadoEm;

    @PrePersist
    public void prePersist() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getSeguidorId() { return seguidorId; }
    public void setSeguidorId(Long seguidorId) { this.seguidorId = seguidorId; }

    public Long getSeguidoId() { return seguidoId; }
    public void setSeguidoId(Long seguidoId) { this.seguidoId = seguidoId; }

    public LocalDateTime getCriadoEm() { return criadoEm; }
    public void setCriadoEm(LocalDateTime criadoEm) { this.criadoEm = criadoEm; }
}
