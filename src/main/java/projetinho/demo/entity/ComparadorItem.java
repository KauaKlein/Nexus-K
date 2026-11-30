package projetinho.demo.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "comparador_itens")
public class ComparadorItem {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(nullable = false)
    private String nome;

    private String categoria;

    @Column(columnDefinition = "TEXT")
    private String foto; // URL ou imagem em base64

    private Double precoReferencia; // Preço loja 1 / mercado

    private String lojaReferencia;

    private Double precoEncontrado; // Melhor preço / loja 2

    private String lojaEncontrada;

    private Double precoVenda; // Opcional (se já vendeu ou pretende revender)

    @Column(nullable = false)
    private String status = "PESQUISANDO"; // PESQUISANDO | COMPRADO | VENDIDO

    @Column(length = 1000)
    private String link;

    @Column(length = 1000)
    private String observacao;

    private LocalDateTime criadoEm;

    @PrePersist
    public void prePersist() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
        if (this.status == null || this.status.isBlank()) {
            this.status = "PESQUISANDO";
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public String getFoto() {
        return foto;
    }

    public void setFoto(String foto) {
        this.foto = foto;
    }

    public Double getPrecoReferencia() {
        return precoReferencia;
    }

    public void setPrecoReferencia(Double precoReferencia) {
        this.precoReferencia = precoReferencia;
    }

    public String getLojaReferencia() {
        return lojaReferencia;
    }

    public void setLojaReferencia(String lojaReferencia) {
        this.lojaReferencia = lojaReferencia;
    }

    public Double getPrecoEncontrado() {
        return precoEncontrado;
    }

    public void setPrecoEncontrado(Double precoEncontrado) {
        this.precoEncontrado = precoEncontrado;
    }

    public String getLojaEncontrada() {
        return lojaEncontrada;
    }

    public void setLojaEncontrada(String lojaEncontrada) {
        this.lojaEncontrada = lojaEncontrada;
    }

    public Double getPrecoVenda() {
        return precoVenda;
    }

    public void setPrecoVenda(Double precoVenda) {
        this.precoVenda = precoVenda;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getLink() {
        return link;
    }

    public void setLink(String link) {
        this.link = link;
    }

    public String getObservacao() {
        return observacao;
    }

    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }
}
