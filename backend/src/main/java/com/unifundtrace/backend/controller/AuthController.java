
package com.unifundtrace.backend.controller;

import com.unifundtrace.backend.dto.ApiDtos.*;
import com.unifundtrace.backend.entity.AccountStatus;
import com.unifundtrace.backend.entity.Role;
import com.unifundtrace.backend.entity.User;
import com.unifundtrace.backend.repository.UserRepository;
import com.unifundtrace.backend.security.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${app.officer-code:}")
    private String officerCode;

    public record RegistrationResponse(
            String message,
            AccountStatus accountStatus,
            UserDto user
    ) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RegistrationResponse register(
            @Valid @RequestBody RegisterRequest req) {

        if (req.role() != Role.VOLUNTEER
                && req.role() != Role.TREASURER
                && req.role() != Role.OFFICER) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid registration role"
            );
        }

        if (req.role() == Role.OFFICER
                && (officerCode.isBlank()
                || !officerCode.equals(req.officerCode()))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Invalid officer access code"
            );
        }

        String normalizedEmail =
                req.email().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        AccountStatus status = req.role() == Role.OFFICER
                ? AccountStatus.APPROVED
                : AccountStatus.PENDING;

        User user = userRepository.save(
                User.builder()
                        .name(req.name().trim())
                        .email(normalizedEmail)
                        .passwordHash(
                                passwordEncoder.encode(req.password()))
                        .role(req.role())
                        .clubName(req.clubName())
                        .walletAddress(req.walletAddress())
                        .accountStatus(status)
                        .build()
        );

        String message = status == AccountStatus.PENDING
                ? "Registration submitted. Wait for University Officer approval."
                : "Officer account created successfully.";

        return new RegistrationResponse(
                message,
                user.getAccountStatus(),
                UserDto.from(user)
        );
    }

    @PostMapping("/login")
    public AuthResponse login(
            @Valid @RequestBody LoginRequest req) {

        User user = userRepository.findByEmail(
                        req.email().trim().toLowerCase())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Invalid credentials"
                        ));

        if (!passwordEncoder.matches(
                req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid credentials"
            );
        }

        if (user.getAccountStatus() != AccountStatus.APPROVED) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account is not approved or is currently inactive."
            );
        }

        return new AuthResponse(
                jwtService.generateToken(user),
                UserDto.from(user)
        );
    }
}
