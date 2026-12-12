package projetinho.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "logs_erro")
public class LogErro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "data_hora", nullable = false)
    private LocalDateTime dataHora = LocalDateTime.now();

    @Column(name = "status_http", nullable = false)
    private Integer statusHttp = 500;

    @Column(length = 12)
    private String metodo;

    @Column(length = 300)
    private String rota;

    @Column(name = "usuario_email", length = 180)
    private String usuarioEmail;

    @Column(name = "tipo_excecao", length = 180)
    private String tipoExcecao;

    @Column(columnDefinition = "TEXT")
    private String mensagem;

    @Column(name = "stack_resumo", columnDefinition = "TEXT")
    private String stackResumo;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDateTime getDataHora() { return dataHora; }
    public void setDataHora(LocalDateTime dataHora) { this.dataHora = dataHora; }

    public Integer getStatusHttp() { return statusHttp; }
    public void setStatusHttp(Integer statusHttp) { this.statusHttp = statusHttp; }

    public String getMetodo() { return metodo; }
    public void setMetodo(String metodo) { this.metodo = metodo; }

    public String getRota() { return rota; }
    public void setRota(String rota) { this.rota = rota; }

    public String getUsuarioEmail() { return usuarioEmail; }
    public void setUsuarioEmail(String usuarioEmail) { this.usuarioEmail = usuarioEmail; }

    public String getTipoExcecao() { return tipoExcecao; }
    public void setTipoExcecao(String tipoExcecao) { this.tipoExcecao = tipoExcecao; }

    public String getMensagem() { return mensagem; }
    public void setMensagem(String mensagem) { this.mensagem = mensagem; }

    public String getStackResumo() { return stackResumo; }
    public void setStackResumo(String stackResumo) { this.stackResumo = stackResumo; }
}
