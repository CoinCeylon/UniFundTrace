
package com.unifundtrace.backend.security;

import com.unifundtrace.backend.entity.AccountStatus;
import com.unifundtrace.backend.entity.User;
import com.unifundtrace.backend.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {

            String token = header.substring(7);

            try {
                Claims claims = jwtService.parseClaims(token);
                String email = claims.getSubject();

                if (email == null) {
                    SecurityContextHolder.clearContext();
                    response.sendError(
                            HttpStatus.UNAUTHORIZED.value(),
                            "Invalid authentication token"
                    );
                    return;
                }

                User user = userRepository.findByEmail(email)
                        .orElse(null);

                if (user == null
                        || user.getAccountStatus() != AccountStatus.APPROVED) {

                    SecurityContextHolder.clearContext();

                    response.sendError(
                            HttpStatus.FORBIDDEN.value(),
                            "Your account is not approved or is currently inactive."
                    );
                    return;
                }

                var auth = new UsernamePasswordAuthenticationToken(
                        user.getEmail(),
                        null,
                        List.of(new SimpleGrantedAuthority(
                                "ROLE_" + user.getRole().name()
                        ))
                );

                SecurityContextHolder.getContext()
                        .setAuthentication(auth);

            } catch (JwtException ignored) {

                SecurityContextHolder.clearContext();

                response.sendError(
                        HttpStatus.UNAUTHORIZED.value(),
                        "Invalid or expired authentication token"
                );
                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}
