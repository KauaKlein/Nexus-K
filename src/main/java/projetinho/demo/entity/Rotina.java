package projetinho.demo.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "rotinas")
public class Rotina {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(nullable = false)
    private String titulo;

    @Column(nullable = false)
    private String tipo; // CRIPTO | POLITICA_BR | INVESTIMENTOS_BR | EMPRESAS_IBOV

    private String horario; // Ex: 08:00

    private String frequencia; // DIARIA | SEMANAL | MANUAL

    private Boolean mostrarNaHome = true;

    private Boolean enviarEmail = false;

    private Boolean ativa = true;

    private String empresaTicker; // Ex: BMFBOVESPA:PETR4 (para EMPRESAS_IBOV)

    private String empresaNome;

    @Column(length = 300)
    private String palavrasChave; // Filtro extra opcional (ex: dividendos, selic, IA)

    private Integer periodoDias = 1; // 1 = últimas 24h, 7 = últimos 7 dias

    private LocalDateTime ultimaExecucao;

    private LocalDateTime criadoEm;

    @PrePersist
    public void prePersist() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
        if (this.ativa == null) {
            this.ativa = true;
        }
        if (this.mostrarNaHome == null) {
            this.mostrarNaHome = true;
        }
        if (this.enviarEmail == null) {
            this.enviarEmail = false;
        }
        if (this.frequencia == null || this.frequencia.isBlank()) {
            this.frequencia = "DIARIA";
        }
        if (this.horario == null || this.horario.isBlank()) {
            this.horario = "08:00";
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

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public String getHorario() {
        return horario;
    }

    public void setHorario(String horario) {
        this.horario = horario;
    }

    public String getFrequencia() {
        return frequencia;
    }

    public void setFrequencia(String frequencia) {
        this.frequencia = frequencia;
    }

    public Boolean getMostrarNaHome() {
        return Boolean.TRUE.equals(mostrarNaHome);
    }

    public void setMostrarNaHome(Boolean mostrarNaHome) {
        this.mostrarNaHome = Boolean.TRUE.equals(mostrarNaHome);
    }

    public Boolean getEnviarEmail() {
        return Boolean.TRUE.equals(enviarEmail);
    }

    public void setEnviarEmail(Boolean enviarEmail) {
        this.enviarEmail = Boolean.TRUE.equals(enviarEmail);
    }

    public Boolean getAtiva() {
        return Boolean.TRUE.equals(ativa);
    }

    public void setAtiva(Boolean ativa) {
        this.ativa = Boolean.TRUE.equals(ativa);
    }

    public String getEmpresaTicker() {
        return empresaTicker;
    }

    public void setEmpresaTicker(String empresaTicker) {
        this.empresaTicker = empresaTicker;
    }

    public String getEmpresaNome() {
        return empresaNome;
    }

    public void setEmpresaNome(String empresaNome) {
        this.empresaNome = empresaNome;
    }

    public String getPalavrasChave() {
        return palavrasChave;
    }

    public void setPalavrasChave(String palavrasChave) {
        this.palavrasChave = palavrasChave;
    }

    public Integer getPeriodoDias() {
        return periodoDias != null && periodoDias > 0 ? periodoDias : 1;
    }

    public void setPeriodoDias(Integer periodoDias) {
        this.periodoDias = (periodoDias != null && periodoDias > 0) ? periodoDias : 1;
    }

    public LocalDateTime getUltimaExecucao() {
        return ultimaExecucao;
    }

    public void setUltimaExecucao(LocalDateTime ultimaExecucao) {
        this.ultimaExecucao = ultimaExecucao;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }
}
