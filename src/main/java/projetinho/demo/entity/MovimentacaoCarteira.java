package projetinho.demo.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "carteira_movimentacoes")
public class MovimentacaoCarteira {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(name = "ativo_id")
    private Long ativoId;

    @Column(nullable = false)
    private String ticker;

    @Column(nullable = false)
    private String categoria;

    @Column(nullable = false)
    private String tipo; // COMPRA | VENDA | DIVIDENDO | JCP

    private Double quantidade = 0.0;

    private Double precoUnitario = 0.0;

    private Double valorTotal = 0.0;

    private Double lucroRealizado; // Preenchido em VENDA

    private LocalDate dataOperacao;

    @Column(length = 400)
    private String observacao;

    private LocalDateTime criadoEm;

    @PrePersist
    public void prePersist() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
        if (this.dataOperacao == null) {
            this.dataOperacao = LocalDate.now();
        }
        if (this.quantidade == null) {
            this.quantidade = 0.0;
        }
        if (this.precoUnitario == null) {
            this.precoUnitario = 0.0;
        }
        if (this.valorTotal == null) {
            this.valorTotal = 0.0;
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }

    public Long getAtivoId() { return ativoId; }
    public void setAtivoId(Long ativoId) { this.ativoId = ativoId; }

    public String getTicker() { return ticker; }
    public void setTicker(String ticker) { this.ticker = ticker; }

    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public Double getQuantidade() { return quantidade; }
    public void setQuantidade(Double quantidade) { this.quantidade = quantidade; }

    public Double getPrecoUnitario() { return precoUnitario; }
    public void setPrecoUnitario(Double precoUnitario) { this.precoUnitario = precoUnitario; }

    public Double getValorTotal() { return valorTotal; }
    public void setValorTotal(Double valorTotal) { this.valorTotal = valorTotal; }

    public Double getLucroRealizado() { return lucroRealizado; }
    public void setLucroRealizado(Double lucroRealizado) { this.lucroRealizado = lucroRealizado; }

    public LocalDate getDataOperacao() { return dataOperacao; }
    public void setDataOperacao(LocalDate dataOperacao) { this.dataOperacao = dataOperacao; }

    public String getObservacao() { return observacao; }
    public void setObservacao(String observacao) { this.observacao = observacao; }

    public LocalDateTime getCriadoEm() { return criadoEm; }
    public void setCriadoEm(LocalDateTime criadoEm) { this.criadoEm = criadoEm; }
}
