package projetinho.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.LogErro;
import projetinho.demo.entity.Usuario;
import projetinho.demo.repository.LogErroRepository;
import projetinho.demo.repository.UsuarioRepository;
import projetinho.demo.security.AuthHelper;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private static final Set<String> MODULOS_VALIDOS = Set.of(
            "dashboard", "acoes", "carteira", "rotinas", "comparador", "catalogo", "financas"
    );

    private final UsuarioRepository usuarioRepository;
    private final LogErroRepository logErroRepository;
    private final AuthHelper authHelper;
    private final PasswordEncoder passwordEncoder;

    public AdminController(UsuarioRepository usuarioRepository,
                           LogErroRepository logErroRepository,
                           AuthHelper authHelper,
                           PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.logErroRepository = logErroRepository;
        this.authHelper = authHelper;
        this.passwordEncoder = passwordEncoder;
    }

    private Usuario exigirAdmin() {
        Usuario logado = authHelper.getUsuarioLogado();
        if (!Boolean.TRUE.equals(logado.getAdmin())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Acesso restrito ao administrador.");
        }
        return logado;
    }

    @GetMapping("/usuarios")
    public List<Map<String, Object>> listarUsuarios() {
        exigirAdmin();
        return usuarioRepository.findAll().stream()
                .sorted(Comparator.comparing(Usuario::getId, Comparator.nullsLast(Comparator.naturalOrder())))
                .map(this::toAdminUserDto)
                .collect(Collectors.toList());
    }

    @PutMapping("/usuarios/{id}/permissoes")
    public ResponseEntity<?> atualizarPermissoes(@PathVariable Long id,
                                                 @RequestBody Map<String, Object> body) {
        exigirAdmin();
        Usuario alvo = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado."));

        if (Boolean.TRUE.equals(alvo.getAdmin())) {
            alvo.setPermissoes(Usuario.TODAS_PERMISSOES);
            usuarioRepository.save(alvo);
            return ResponseEntity.ok(toAdminUserDto(alvo));
        }

        Object rawPerms = body.get("permissoes");
        List<String> filtradas = new ArrayList<>();
        if (rawPerms instanceof Collection<?> col) {
            for (Object item : col) {
                if (item != null) {
                    String mod = item.toString().trim().toLowerCase();
                    if (MODULOS_VALIDOS.contains(mod) && !filtradas.contains(mod)) {
                        filtradas.add(mod);
                    }
                }
            }
        }
        if (filtradas.isEmpty()) {
            filtradas.add("dashboard");
        }

        alvo.setPermissoes(String.join(",", filtradas));
        usuarioRepository.save(alvo);
        return ResponseEntity.ok(toAdminUserDto(alvo));
    }

    @PostMapping("/usuarios")
    public ResponseEntity<?> criarUsuario(@RequestBody Map<String, Object> body) {
        exigirAdmin();
        String nome = String.valueOf(body.getOrDefault("nome", "")).trim();
        String email = String.valueOf(body.getOrDefault("email", "")).trim().toLowerCase();
        String senha = String.valueOf(body.getOrDefault("senha", ""));

        if (nome.isBlank() || email.isBlank() || senha.length() < 6) {
            return ResponseEntity.badRequest()
                    .body(Map.of("erro", "Preencha nome, e-mail válido e senha com no mínimo 6 caracteres."));
        }
        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("erro", "Já existe um usuário com este e-mail."));
        }

        List<String> perms = new ArrayList<>();
        Object rawPerms = body.get("permissoes");
        if (rawPerms instanceof Collection<?> col) {
            for (Object item : col) {
                if (item != null) {
                    String mod = item.toString().trim().toLowerCase();
                    if (MODULOS_VALIDOS.contains(mod) && !perms.contains(mod)) {
                        perms.add(mod);
                    }
                }
            }
        }
        if (perms.isEmpty()) {
            perms.addAll(Arrays.asList(Usuario.PERMISSOES_PADRAO.split(",")));
        }

        Usuario novo = new Usuario();
        novo.setNome(nome);
        novo.setEmail(email);
        novo.setSenha(passwordEncoder.encode(senha));
        novo.setProvider("LOCAL");
        novo.setAdmin(false);
        novo.setPermissoes(String.join(",", perms));
        usuarioRepository.save(novo);

        return ResponseEntity.status(HttpStatus.CREATED).body(toAdminUserDto(novo));
    }

    @GetMapping("/logs")
    public List<Map<String, Object>> listarLogs() {
        exigirAdmin();
        return logErroRepository.findTop100ByOrderByDataHoraDesc().stream()
                .map(this::toLogDto)
                .collect(Collectors.toList());
    }

    @DeleteMapping("/logs")
    public ResponseEntity<Map<String, Object>> limparLogs() {
        exigirAdmin();
        long qtd = logErroRepository.count();
        logErroRepository.deleteAll();
        return ResponseEntity.ok(Map.of("ok", true, "removidos", qtd));
    }

    private Map<String, Object> toLogDto(LogErro l) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", l.getId());
        dto.put("dataHora", l.getDataHora() != null ? l.getDataHora().toString() : "");
        dto.put("statusHttp", l.getStatusHttp() != null ? l.getStatusHttp() : 500);
        dto.put("metodo", l.getMetodo() != null ? l.getMetodo() : "");
        dto.put("rota", l.getRota() != null ? l.getRota() : "");
        dto.put("usuarioEmail", l.getUsuarioEmail() != null ? l.getUsuarioEmail() : "");
        dto.put("tipoExcecao", l.getTipoExcecao() != null ? l.getTipoExcecao() : "");
        dto.put("mensagem", l.getMensagem() != null ? l.getMensagem() : "");
        dto.put("stackResumo", l.getStackResumo() != null ? l.getStackResumo() : "");
        return dto;
    }

    private Map<String, Object> toAdminUserDto(Usuario u) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", u.getId());
        dto.put("nome", u.getNome());
        dto.put("email", u.getEmail());
        dto.put("fotoUrl", u.getFotoUrl() != null ? u.getFotoUrl() : "");
        dto.put("provider", u.getProvider() != null ? u.getProvider() : "LOCAL");
        dto.put("admin", Boolean.TRUE.equals(u.getAdmin()));
        dto.put("permissoes", u.getPermissoesList());
        dto.put("criadoEm", u.getCriadoEm() != null ? u.getCriadoEm().toString() : "");
        return dto;
    }
}
