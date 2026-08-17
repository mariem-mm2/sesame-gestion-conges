package com.universite.conges.controller;

import com.universite.conges.dto.LoginResponse;
import com.universite.conges.dto.ProfilUpdateRequest;
import com.universite.conges.entity.Enseignant;
import com.universite.conges.entity.Personnel;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.exception.NotFoundException;
import com.universite.conges.repository.UtilisateurRepository;
import com.universite.conges.security.JwtService;
import com.universite.conges.service.UtilisateurService;
import jakarta.validation.Valid;
import org.hibernate.Hibernate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/profil")
public class ProfilController {

    private final UtilisateurRepository utilisateurRepository;
    private final UtilisateurService utilisateurService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public ProfilController(UtilisateurRepository utilisateurRepository,
                            UtilisateurService utilisateurService,
                            PasswordEncoder passwordEncoder,
                            JwtService jwtService) {
        this.utilisateurRepository = utilisateurRepository;
        this.utilisateurService = utilisateurService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    /** GET /api/profil — retourne les infos de l'utilisateur connecté */
    @GetMapping
    public ResponseEntity<?> getProfil(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        Utilisateur u = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("Utilisateur introuvable."));
        return ResponseEntity.ok(utilisateurService.toLoginResponse(u));
    }

    /** PUT /api/profil — modifie nom, prénom, email et optionnellement le mot de passe */
    @PutMapping
    public ResponseEntity<?> updateProfil(@Valid @RequestBody ProfilUpdateRequest request,
                                          Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        Utilisateur u = (Utilisateur) Hibernate.unproxy(
                utilisateurRepository.findById(userId)
                        .orElseThrow(() -> new NotFoundException("Utilisateur introuvable.")));

        // Change password if requested
        if (request.nouveauMotDePasse() != null && !request.nouveauMotDePasse().isBlank()) {
            String stored = u.getMotDePasse();
            boolean ok = stored == null
                    ? u.getIdentifiant().equals(request.ancienMotDePasse())
                    : passwordEncoder.matches(request.ancienMotDePasse(), stored);
            if (!ok) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("message", "Ancien mot de passe incorrect."));
            }
            u.setMotDePasse(passwordEncoder.encode(request.nouveauMotDePasse()));
        }

        u.setNom(request.nom());
        u.setPrenom(request.prenom());
        u.setEmail(request.email());
        utilisateurRepository.save(u);

        // Return fresh token with updated info
        LoginResponse resp = utilisateurService.toLoginResponse(u);
        return ResponseEntity.ok(resp);
    }
}
