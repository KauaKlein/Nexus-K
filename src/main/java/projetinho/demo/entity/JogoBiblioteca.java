package projetinho.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "biblioteca_jogos")
public class JogoBiblioteca {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(nullable = false, length = 180)
    private String nome;

    @Column(nullable = false, length = 24)
    private String status = "QUERO_JOGAR"; // QUERO_JOGAR, JOGANDO, ZERADO, PLATINADO

    @Column(length = 40)
    private String plataforma = "PS5";

    @Column(length = 60)
    private String genero = "Ação / Aventura";

    @Column(length = 20)
    private String duracao = "MEDIO"; // CURTO, MEDIO, LONGO

    @Column(name = "horas_jogadas")
    private Double horasJogadas = 0.0;

    private Double nota; // 0.0 a 10.0 (opcional)

    @Column(length = 600)
    private String img;

    @Column(name = "concluido_em")
    private LocalDate concluidoEm;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPlataforma() { return plataforma; }
    public void setPlataforma(String plataforma) { this.plataforma = plataforma; }

    public String getGenero() { return genero; }
    public void setGenero(String genero) { this.genero = genero; }

    public String getDuracao() { return duracao; }
    public void setDuracao(String duracao) { this.duracao = duracao; }

    public Double getHorasJogadas() { return horasJogadas; }
    public void setHorasJogadas(Double horasJogadas) { this.horasJogadas = horasJogadas; }

    public Double getNota() { return nota; }
    public void setNota(Double nota) { this.nota = nota; }

    public String getImg() { return img; }
    public void setImg(String img) { this.img = img; }

    public LocalDate getConcluidoEm() { return concluidoEm; }
    public void setConcluidoEm(LocalDate concluidoEm) { this.concluidoEm = concluidoEm; }
}
