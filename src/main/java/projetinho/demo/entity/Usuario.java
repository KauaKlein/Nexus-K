package projetinho.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Entity
@Table(name = "usuarios")
public class Usuario {

    public static final String TODAS_PERMISSOES = "dashboard,acoes,carteira,rotinas,comparador,catalogo,financas";
    public static final String PERMISSOES_PADRAO = "dashboard,acoes,carteira,rotinas,comparador";

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String nome;

    @JsonIgnore
    @Column(nullable = false)
    private String senha;

    @Column(columnDefinition = "TEXT")
    private String fotoUrl;

    private String provider; // LOCAL ou GOOGLE

    private Boolean admin = false;

    @Column(length = 500)
    private String permissoes = PERMISSOES_PADRAO;

    private LocalDateTime criadoEm;

    @PrePersist
    public void prePersist() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
        if (this.permissoes == null || this.permissoes.isBlank()) {
            this.permissoes = Boolean.TRUE.equals(this.admin) ? TODAS_PERMISSOES : PERMISSOES_PADRAO;
        }
        if (this.admin == null) {
            this.admin = false;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getSenha() {
        return senha;
    }

    public void setSenha(String senha) {
        this.senha = senha;
    }

    public String getFotoUrl() {
        return fotoUrl;
    }

    public void setFotoUrl(String fotoUrl) {
        this.fotoUrl = fotoUrl;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public Boolean getAdmin() {
        return Boolean.TRUE.equals(admin);
    }

    public void setAdmin(Boolean admin) {
        this.admin = Boolean.TRUE.equals(admin);
    }

    public String getPermissoes() {
        return permissoes;
    }

    public void setPermissoes(String permissoes) {
        this.permissoes = permissoes;
    }

    public List<String> getPermissoesList() {
        if (Boolean.TRUE.equals(this.admin)) {
            return Arrays.asList(TODAS_PERMISSOES.split(","));
        }
        String raw = (this.permissoes == null || this.permissoes.isBlank()) ? PERMISSOES_PADRAO : this.permissoes;
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .distinct()
                .collect(Collectors.toList());
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }
}
