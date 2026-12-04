package projetinho.demo.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "carteira_ativos")
public class AtivoCarteira {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(nullable = false)
    private String ticker; // Ex: PETR4, NVDA, BTC, TESOURO SELIC

    private String nome;

    @Column(nullable = false)
    private String categoria; // ACOES_BR | STOCKS_EUA | CRIPTO | TESOURO_CDI

    private Double quantidade = 0.0;

    private Double precoMedio = 0.0;

    private Double precoAtualManual; // Opcional (útil para Tesouro/CDI)

    private Double precoTeto; // Meta / Preço teto

    private String acaoMeta = "VENDER"; // VENDER | MANTER | COMPRAR_MAIS

    @Column(length = 500)
    private String logoUrl;

    @Column(length = 500)
    private String observacao;

    private LocalDateTime criadoEm;

    @PrePersist
    public void prePersist() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
        if (this.acaoMeta == null || this.acaoMeta.isBlank()) {
            this.acaoMeta = "VENDER";
        }
        if (this.quantidade == null) {
            this.quantidade = 0.0;
        }
        if (this.precoMedio == null) {
            this.precoMedio = 0.0;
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

    public String getTicker() {
        return ticker;
    }

    public void setTicker(String ticker) {
        this.ticker = ticker;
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

    public Double getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(Double quantidade) {
        this.quantidade = quantidade;
    }

    public Double getPrecoMedio() {
        return precoMedio;
    }

    public void setPrecoMedio(Double precoMedio) {
        this.precoMedio = precoMedio;
    }

    public Double getPrecoAtualManual() {
        return precoAtualManual;
    }

    public void setPrecoAtualManual(Double precoAtualManual) {
        this.precoAtualManual = precoAtualManual;
    }

    public Double getPrecoTeto() {
        return precoTeto;
    }

    public void setPrecoTeto(Double precoTeto) {
        this.precoTeto = precoTeto;
    }

    public String getAcaoMeta() {
        return acaoMeta;
    }

    public void setAcaoMeta(String acaoMeta) {
        this.acaoMeta = acaoMeta;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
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
