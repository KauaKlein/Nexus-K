package projetinho.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "assinaturas")
public class Assinatura {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(nullable = false, length = 120)
    private String nome;

    @Column(nullable = false, length = 30)
    private String categoria = "STREAMING"; // STREAMING, GAMES, MUSICA, SOFTWARE, CASA, SAUDE, OUTRO

    @Column(nullable = false)
    private Double valor = 0.0;

    @Column(nullable = false, length = 16)
    private String ciclo = "MENSAL"; // MENSAL, ANUAL

    @Column(name = "dia_cobranca")
    private Integer diaCobranca = 1;

    @Column(nullable = false)
    private Boolean ativa = true;

    @Column(length = 240)
    private String observacao;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }

    public Double getValor() { return valor; }
    public void setValor(Double valor) { this.valor = valor; }

    public String getCiclo() { return ciclo; }
    public void setCiclo(String ciclo) { this.ciclo = ciclo; }

    public Integer getDiaCobranca() { return diaCobranca; }
    public void setDiaCobranca(Integer diaCobranca) { this.diaCobranca = diaCobranca; }

    public Boolean getAtiva() { return ativa; }
    public void setAtiva(Boolean ativa) { this.ativa = ativa; }

    public String getObservacao() { return observacao; }
    public void setObservacao(String observacao) { this.observacao = observacao; }
}
