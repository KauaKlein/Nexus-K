package projetinho.demo.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import projetinho.demo.entity.Carteira;
import projetinho.demo.entity.ItemCadastrado;
import projetinho.demo.entity.Usuario;
import projetinho.demo.repository.CarteiraRepository;
import projetinho.demo.repository.ItemCadastradoRepository;
import projetinho.demo.repository.UsuarioRepository;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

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

    public DataSeeder(ItemCadastradoRepository itemRepository,
                      CarteiraRepository carteiraRepository,
                      UsuarioRepository usuarioRepository,
                      PasswordEncoder passwordEncoder) {
        this.itemRepository = itemRepository;
        this.carteiraRepository = carteiraRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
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
            if (owner != null && (!Boolean.TRUE.equals(owner.getAdmin()) || !Usuario.TODAS_PERMISSOES.equals(owner.getPermissoes()))) {
                owner.setAdmin(true);
                owner.setPermissoes(Usuario.TODAS_PERMISSOES);
                usuarioRepository.save(owner);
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
                secund.setPermissoes("dashboard,acoes,rotinas,comparador,financas");
                return usuarioRepository.save(secund);
            });
        }

        // 1c. Backfill de permissões para usuários antigos sem permissões definidas
        List<Usuario> todosUsuarios = usuarioRepository.findAll();
        List<Usuario> usuariosAtualizar = new ArrayList<>();
        for (Usuario u : todosUsuarios) {
            if (u.getPermissoes() == null || u.getPermissoes().isBlank()) {
                u.setPermissoes(Boolean.TRUE.equals(u.getAdmin()) ? Usuario.TODAS_PERMISSOES : Usuario.PERMISSOES_PADRAO);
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

        // 2. Vincula jogos e finanças antigos (usuarioId == null) à conta do admin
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

        // 3. Importa seed-jogos.csv na conta do admin se ainda não existir nenhum jogo no banco
        ClassPathResource resource = new ClassPathResource("seed-jogos.csv");
        if (!resource.exists()) {
            return;
        }

        List<ItemCadastrado> itensCsv = new ArrayList<>();
        Map<String, String> capasPorNome = new HashMap<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {

            String linha = reader.readLine();
            while ((linha = reader.readLine()) != null) {
                if (linha.isBlank()) {
                    continue;
                }
                String[] partes = linha.split(";", 6);
                if (partes.length < 5) {
                    continue;
                }

                String nome = partes[1].trim();
                String img = partes.length >= 6 ? partes[5].trim() : "";

                if (!img.isBlank()) {
                    capasPorNome.putIfAbsent(nome.toLowerCase(), img);
                }

                ItemCadastrado item = new ItemCadastrado();
                item.setIdLote(Long.parseLong(partes[0].trim()));
                item.setNome(nome);
                item.setValorPago(Double.parseDouble(partes[2].trim()));
                item.setValorVenda(partes[3].isBlank() ? null : Double.parseDouble(partes[3].trim()));
                item.setStatus(Boolean.parseBoolean(partes[4].trim()));
                item.setImg(img);
                item.setUsuarioId(ownerId);

                itensCsv.add(item);
            }
        }

        if (itemRepository.count() == 0) {
            itemRepository.saveAll(itensCsv);
            return;
        }

        List<ItemCadastrado> existentes = itemRepository.findByUsuarioId(ownerId);
        List<ItemCadastrado> paraAtualizar = new ArrayList<>();
        for (ItemCadastrado item : existentes) {
            if (item.getImg() == null || item.getImg().isBlank()) {
                String capa = capasPorNome.get(item.getNome() == null ? "" : item.getNome().trim().toLowerCase());
                if (capa != null && !capa.isBlank()) {
                    item.setImg(capa);
                    paraAtualizar.add(item);
                }
            }
        }
        if (!paraAtualizar.isEmpty()) {
            itemRepository.saveAll(paraAtualizar);
        }
    }
}
