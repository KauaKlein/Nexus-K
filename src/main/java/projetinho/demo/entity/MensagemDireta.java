package projetinho.demo.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "social_mensagens")
public class MensagemDireta {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(name = "remetente_id", nullable = false)
    private Long remetenteId;

    @Column(name = "destinatario_id", nullable = false)
    private Long destinatarioId;

    @Column(length = 1000)
    private String texto;

    @Column(length = 400)
    private String noticiaTitulo;

    @Column(length = 600)
    private String noticiaLink;

    @Column(length = 600)
    private String noticiaImagem;

    @Column(length = 120)
    private String noticiaFonte;

    @Column(length = 40)
    private String noticiaCategoria; // JOGOS | MERCADO

    private Boolean lida = false;

    private Boolean editada = false;

    private LocalDateTime criadoEm;

    @PrePersist
    public void prePersist() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
        if (this.lida == null) {
            this.lida = false;
        }
        if (this.editada == null) {
            this.editada = false;
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getRemetenteId() { return remetenteId; }
    public void setRemetenteId(Long remetenteId) { this.remetenteId = remetenteId; }

    public Long getDestinatarioId() { return destinatarioId; }
    public void setDestinatarioId(Long destinatarioId) { this.destinatarioId = destinatarioId; }

    public String getTexto() { return texto; }
    public void setTexto(String texto) { this.texto = texto; }

    public String getNoticiaTitulo() { return noticiaTitulo; }
    public void setNoticiaTitulo(String noticiaTitulo) { this.noticiaTitulo = noticiaTitulo; }

    public String getNoticiaLink() { return noticiaLink; }
    public void setNoticiaLink(String noticiaLink) { this.noticiaLink = noticiaLink; }

    public String getNoticiaImagem() { return noticiaImagem; }
    public void setNoticiaImagem(String noticiaImagem) { this.noticiaImagem = noticiaImagem; }

    public String getNoticiaFonte() { return noticiaFonte; }
    public void setNoticiaFonte(String noticiaFonte) { this.noticiaFonte = noticiaFonte; }

    public String getNoticiaCategoria() { return noticiaCategoria; }
    public void setNoticiaCategoria(String noticiaCategoria) { this.noticiaCategoria = noticiaCategoria; }

    public Boolean getLida() { return lida; }
    public void setLida(Boolean lida) { this.lida = lida; }

    public Boolean getEditada() { return editada; }
    public void setEditada(Boolean editada) { this.editada = editada; }

    public LocalDateTime getCriadoEm() { return criadoEm; }
    public void setCriadoEm(LocalDateTime criadoEm) { this.criadoEm = criadoEm; }
}
