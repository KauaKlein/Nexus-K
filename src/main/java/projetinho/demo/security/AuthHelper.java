package projetinho.demo.security;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.Usuario;
import projetinho.demo.repository.UsuarioRepository;

@Component
public class AuthHelper {

    private final UsuarioRepository usuarioRepository;

    public AuthHelper(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public Usuario getUsuarioLogado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Faça login para continuar.");
        }

        String email;
        Object principal = auth.getPrincipal();
        if (principal instanceof OAuth2User oauthUser) {
            email = oauthUser.getAttribute("email");
        } else {
            email = auth.getName();
        }

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sessão inválida.");
        }

        return usuarioRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário não encontrado."));
    }

    public Usuario exigirPermissao(String modulo) {
        Usuario u = getUsuarioLogado();
        if (Boolean.TRUE.equals(u.getAdmin())) {
            return u;
        }
        if (u.getPermissoesList().contains(modulo)) {
            return u;
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Funcionalidade não liberada para este perfil.");
    }
}
