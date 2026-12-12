package projetinho.demo.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import projetinho.demo.entity.Carteira;
import projetinho.demo.entity.ItemCadastrado;
import projetinho.demo.entity.Usuario;
import projetinho.demo.repository.CarteiraRepository;
import projetinho.demo.repository.ItemCadastradoRepository;
import projetinho.demo.repository.UsuarioRepository;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Value("${SEED_OWNER_EMAIL:}")
    private String ownerEmail;

    @Value("${SEED_OWNER_NAME:Admin}")
    private String ownerName;

    @Value("${SEED_OWNER_PASSWORD:}")
    private String ownerInitialPass;

    @Value("${SEED_DAD_EMAIL:}")
    private String dadEmail;

    @Value("${SEED_DAD_NAME:Rafael}")
    private String dadName;

    @Value("${SEED_DAD_PASSWORD:}")
    private String dadInitialPass;

    private final ItemCadastradoRepository itemRepository;
    private final CarteiraRepository carteiraRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    public DataSeeder(ItemCadastradoRepository itemRepository,
                      CarteiraRepository carteiraRepository,
                      UsuarioRepository usuarioRepository,
                      PasswordEncoder passwordEncoder,
                      JdbcTemplate jdbcTemplate) {
        this.itemRepository = itemRepository;
        this.carteiraRepository = carteiraRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        // 0. Garante que usuarios.foto_url seja TEXT no PostgreSQL (corrige erro 500 ao salvar foto base64)
        try {
            jdbcTemplate.execute("ALTER TABLE usuarios ALTER COLUMN foto_url TYPE TEXT");
        } catch (Exception ignored) {
        }

        // 1. Garante a conta do administrador (se configurada no .env / variáveis de ambiente)
        Usuario owner = null;
        if (ownerEmail != null && !ownerEmail.isBlank()) {
            String normalizedOwner = ownerEmail.trim().toLowerCase();
            owner = usuarioRepository.findByEmailIgnoreCase(normalizedOwner).orElseGet(() -> {
                if (ownerInitialPass == null || ownerInitialPass.isBlank()) {
                    return null;
                }
                Usuario novo = new Usuario();
                novo.setEmail(normalizedOwner);
                novo.setNome(ownerName != null && !ownerName.isBlank() ? ownerName.trim() : "Admin");
                novo.setSenha(passwordEncoder.encode(ownerInitialPass));
                novo.setProvider("LOCAL");
                novo.setAdmin(true);
                novo.setPermissoes(Usuario.TODAS_PERMISSOES);
                return usuarioRepository.save(novo);
            });
            if (owner != null) {
                boolean changed = false;
                if (!Boolean.TRUE.equals(owner.getAdmin()) || !Usuario.TODAS_PERMISSOES.equals(owner.getPermissoes())) {
                    owner.setAdmin(true);
                    owner.setPermissoes(Usuario.TODAS_PERMISSOES);
                    changed = true;
                }
                if (ownerName != null && !ownerName.isBlank() && (owner.getNome() == null || owner.getNome().contains("Ã"))) {
                    owner.setNome(ownerName.trim());
                    changed = true;
                }
                if (changed) {
                    usuarioRepository.save(owner);
                }
            }
        }

        // 1b. Garante a conta secundária (se configurada no .env / variáveis de ambiente)
        if (dadEmail != null && !dadEmail.isBlank() && dadInitialPass != null && !dadInitialPass.isBlank()) {
            String normalizedDad = dadEmail.trim().toLowerCase();
            usuarioRepository.findByEmailIgnoreCase(normalizedDad).orElseGet(() -> {
                Usuario secund = new Usuario();
                secund.setEmail(normalizedDad);
                secund.setNome(dadName != null && !dadName.isBlank() ? dadName.trim() : "Usuário");
                secund.setSenha(passwordEncoder.encode(dadInitialPass));
                secund.setProvider("LOCAL");
                secund.setAdmin(false);
                secund.setPermissoes("dashboard,acoes,carteira,rotinas,comparador,financas");
                return usuarioRepository.save(secund);
            });
        }

        // 1c. Garante que sempre exista pelo menos 1 administrador
        List<Usuario> todosUsuarios = usuarioRepository.findAll();
        boolean temAdmin = todosUsuarios.stream().anyMatch(u -> Boolean.TRUE.equals(u.getAdmin()));
        if (!temAdmin && !todosUsuarios.isEmpty()) {
            Usuario primeiro = todosUsuarios.stream()
                    .min(Comparator.comparing(Usuario::getId, Comparator.nullsLast(Comparator.naturalOrder())))
                    .orElse(null);
            if (primeiro != null) {
                primeiro.setAdmin(true);
                primeiro.setPermissoes(Usuario.TODAS_PERMISSOES);
                usuarioRepository.save(primeiro);
                if (owner == null) {
                    owner = primeiro;
                }
            }
        }

        // 1d. Backfill de permissões (garante módulo "carteira" para contas já existentes)
        List<Usuario> usuariosAtualizar = new ArrayList<>();
        for (Usuario u : todosUsuarios) {
            if (Boolean.TRUE.equals(u.getAdmin()) && !Usuario.TODAS_PERMISSOES.equals(u.getPermissoes())) {
                u.setPermissoes(Usuario.TODAS_PERMISSOES);
                usuariosAtualizar.add(u);
            } else if (u.getPermissoes() == null || u.getPermissoes().isBlank()) {
                u.setPermissoes(Usuario.PERMISSOES_PADRAO);
                usuariosAtualizar.add(u);
            } else if (!u.getPermissoes().contains("carteira")) {
                u.setPermissoes(u.getPermissoes() + ",carteira");
                usuariosAtualizar.add(u);
            }
        }
        if (!usuariosAtualizar.isEmpty()) {
            usuarioRepository.saveAll(usuariosAtualizar);
        }

        if (owner == null) {
            return;
        }
        final Long ownerId = owner.getId();

        // 2. Vincula registros antigos sem dono ao admin (sem reimportar seed-jogos.csv — catálogo limpo para 2027)
        List<ItemCadastrado> jogosSemDono = itemRepository.findByUsuarioIdIsNull();
        if (!jogosSemDono.isEmpty()) {
            jogosSemDono.forEach(j -> j.setUsuarioId(ownerId));
            itemRepository.saveAll(jogosSemDono);
        }

        List<Carteira> financasSemDono = carteiraRepository.findByUsuarioIdIsNull();
        if (!financasSemDono.isEmpty()) {
            financasSemDono.forEach(f -> f.setUsuarioId(ownerId));
            carteiraRepository.saveAll(financasSemDono);
        }
    }
}
