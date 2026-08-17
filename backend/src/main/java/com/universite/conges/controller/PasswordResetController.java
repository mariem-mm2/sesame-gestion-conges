package com.universite.conges.controller;

import com.universite.conges.dto.ForgotPasswordRequest;
import com.universite.conges.dto.ResetPasswordRequest;
import com.universite.conges.entity.PasswordResetToken;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.repository.PasswordResetTokenRepository;
import com.universite.conges.repository.UtilisateurRepository;
import com.universite.conges.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class PasswordResetController {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public PasswordResetController(UtilisateurRepository utilisateurRepository,
                                   PasswordResetTokenRepository tokenRepository,
                                   EmailService emailService,
                                   PasswordEncoder passwordEncoder) {
        this.utilisateurRepository = utilisateurRepository;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * POST /api/auth/forgot-password
     * Always returns 200 to prevent user enumeration attacks.
     */
    @PostMapping("/forgot-password")
    @Transactional
    public ResponseEntity<Map<String, String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        utilisateurRepository.findByEmail(request.email()).ifPresent(user -> {
            // Delete any existing tokens for this user
            tokenRepository.deleteByUtilisateurId(user.getId());

            // Generate a secure random token
            String token = UUID.randomUUID().toString();
            PasswordResetToken resetToken = new PasswordResetToken(
                    token, user, LocalDateTime.now().plusHours(1));
            tokenRepository.save(resetToken);

            // Build the reset URL
            String resetUrl = frontendUrl + "/reset-password?token=" + token;

            // Send email
            emailService.envoyerEmail(
                    user.getEmail(),
                    "Réinitialisation de votre mot de passe — SESAME",
                    "reset-password",
                    Map.of(
                            "prenom", user.getPrenom(),
                            "nom", user.getNom(),
                            "resetUrl", resetUrl
                    )
            );
        });

        // Always return success to prevent email enumeration
        return ResponseEntity.ok(Map.of("message",
                "Si un compte correspond à cet email, un lien de réinitialisation a été envoyé."));
    }

    /**
     * POST /api/auth/reset-password
     */
    @PostMapping("/reset-password")
    @Transactional
    public ResponseEntity<Map<String, String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        PasswordResetToken resetToken = tokenRepository.findByToken(request.token())
                .orElseThrow(() -> new IllegalArgumentException("Lien de réinitialisation invalide."));

        if (resetToken.estExpire()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Ce lien a expiré ou a déjà été utilisé. Faites une nouvelle demande."));
        }

        Utilisateur user = resetToken.getUtilisateur();
        user.setMotDePasse(passwordEncoder.encode(request.nouveauMotDePasse()));
        utilisateurRepository.save(user);

        // Mark token as used
        resetToken.setUtilise(true);
        tokenRepository.save(resetToken);

        return ResponseEntity.ok(Map.of("message", "Mot de passe réinitialisé avec succès."));
    }
}
