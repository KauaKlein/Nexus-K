package projetinho.demo.config;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;
import projetinho.demo.entity.LogErro;
import projetinho.demo.repository.LogErroRepository;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.LocalDateTime;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private final LogErroRepository logErroRepository;

    public GlobalExceptionHandler(LogErroRepository logErroRepository) {
        this.logErroRepository = logErroRepository;
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(ResponseStatusException ex, HttpServletRequest req) {
        int code = ex.getStatusCode().value();
        String rota = req != null ? req.getRequestURI() : "";
        // Não polui log com checagem normal de sessão deslogada em /api/auth/me
        if (!(code == 401 && "/api/auth/me".equals(rota))) {
            registrarErro(code, req, ex);
        }
        String msg = ex.getReason() != null && !ex.getReason().isBlank() ? ex.getReason() : "Erro na requisição.";
        return ResponseEntity.status(code).body(Map.of("erro", msg));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleUnexpected(Exception ex, HttpServletRequest req) {
        registrarErro(HttpStatus.INTERNAL_SERVER_ERROR.value(), req, ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("erro", "Erro interno no servidor. O detalhe foi registrado em Admin → Logs."));
    }

    private void registrarErro(int statusHttp, HttpServletRequest req, Throwable ex) {
        try {
            Throwable root = ex;
            while (root.getCause() != null && root.getCause() != root) {
                root = root.getCause();
            }

            LogErro log = new LogErro();
            log.setDataHora(LocalDateTime.now());
            log.setStatusHttp(statusHttp);
            log.setMetodo(req != null ? req.getMethod() : "N/A");
            log.setRota(req != null ? req.getRequestURI() : "N/A");

            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.isAuthenticated() && auth.getName() != null
                    && !"anonymousUser".equalsIgnoreCase(auth.getName())) {
                log.setUsuarioEmail(auth.getName());
            } else {
                log.setUsuarioEmail("anônimo");
            }

            log.setTipoExcecao(root.getClass().getSimpleName());
            String msg = root.getMessage();
            if (msg == null || msg.isBlank()) msg = ex.getMessage();
            if (msg != null && msg.length() > 1000) msg = msg.substring(0, 1000) + "...";
            log.setMensagem(msg != null ? msg : "Sem mensagem");

            StringWriter sw = new StringWriter();
            ex.printStackTrace(new PrintWriter(sw));
            String fullStack = sw.toString();
            String[] lines = fullStack.split("\\r?\\n");
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < Math.min(lines.length, 16); i++) {
                sb.append(lines[i]).append("\n");
            }
            String resumo = sb.toString().trim();
            if (resumo.length() > 2200) resumo = resumo.substring(0, 2200) + "...";
            log.setStackResumo(resumo);

            logErroRepository.save(log);
        } catch (Exception ignored) {
        }
    }
}
