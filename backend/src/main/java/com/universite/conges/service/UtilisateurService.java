package com.universite.conges.service;

import com.universite.conges.dto.CreateUtilisateurRequest;
import com.universite.conges.dto.LoginResponse;
import com.universite.conges.dto.UtilisateurResponse;
import com.universite.conges.dto.UtilisateurUpdateRequest;
import com.universite.conges.entity.Enseignant;
import com.universite.conges.entity.Personnel;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.entity.enums.Role;
import com.universite.conges.entity.enums.StatutUtilisateur;
import com.universite.conges.exception.NotFoundException;
import com.universite.conges.repository.EnseignantRepository;
import com.universite.conges.repository.PersonnelRepository;
import com.universite.conges.repository.UtilisateurRepository;
import com.universite.conges.security.JwtService;
import org.hibernate.Hibernate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final PersonnelRepository personnelRepository;
    private final EnseignantRepository enseignantRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UtilisateurService(UtilisateurRepository utilisateurRepository,
                               PersonnelRepository personnelRepository,
                               EnseignantRepository enseignantRepository,
                               PasswordEncoder passwordEncoder,
                               JwtService jwtService) {
        this.utilisateurRepository = utilisateurRepository;
        this.personnelRepository = personnelRepository;
        this.enseignantRepository = enseignantRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public Optional<LoginResponse> connexion(String identifiant) {
        return utilisateurRepository.findByIdentifiant(identifiant)
                .filter(u -> u.getStatut() == StatutUtilisateur.ACTIF)
                .map(this::toLoginResponse);
    }

    /**
     * Email + BCrypt password login — returns JWT on success.
     */
    public Optional<LoginResponse> connexionParEmail(String email, String password) {
        return utilisateurRepository.findByEmail(email)
                .filter(u -> u.getStatut() == StatutUtilisateur.ACTIF)
                .filter(u -> {
                    String stored = u.getMotDePasse();
                    if (stored == null) {
                        // Fallback for seed data: password == identifiant
                        return u.getIdentifiant().equals(password);
                    }
                    return passwordEncoder.matches(password, stored);
                })
                .map(this::toLoginResponse);
    }

    @Transactional(readOnly = true)
    public Utilisateur trouver(Long id) {
        return utilisateurRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Utilisateur introuvable avec l'identifiant " + id));
    }

    @Transactional(readOnly = true)
    public List<UtilisateurResponse> listerPersonnel() {
        List<UtilisateurResponse> liste = new ArrayList<>();
        personnelRepository.findAll().forEach(p -> liste.add(toUtilisateurResponse(p)));
        return liste;
    }

    @Transactional(readOnly = true)
    public List<UtilisateurResponse> listerEnseignants() {
        List<UtilisateurResponse> liste = new ArrayList<>();
        enseignantRepository.findAll().forEach(e -> liste.add(toUtilisateurResponse(e)));
        return liste;
    }

    @Transactional(readOnly = true)
    public List<UtilisateurResponse> listerTous() {
        List<UtilisateurResponse> liste = new ArrayList<>();
        utilisateurRepository.findAll().forEach(u -> {
            u = (Utilisateur) Hibernate.unproxy(u);
            liste.add(toUtilisateurResponse(u));
        });
        return liste;
    }

    @Transactional(readOnly = true)
    public UtilisateurResponse getById(Long id) {
        Utilisateur u = trouver(id);
        u = (Utilisateur) Hibernate.unproxy(u);
        return toUtilisateurResponse(u);
    }

    @Transactional
    public UtilisateurResponse modifier(Long id, UtilisateurUpdateRequest request) {
        Utilisateur u = trouver(id);
        u = (Utilisateur) Hibernate.unproxy(u);
        u.setNom(request.nom());
        u.setPrenom(request.prenom());
        u.setEmail(request.email());
        if (u instanceof Personnel p) {
            if (request.matricule() != null) p.setMatricule(request.matricule());
            if (request.departement() != null) p.setDepartement(request.departement());
            if (request.fonction() != null) p.setFonction(request.fonction());
        } else if (u instanceof Enseignant e) {
            if (request.matricule() != null) e.setMatricule(request.matricule());
            if (request.departement() != null) e.setDepartement(request.departement());
            if (request.fonction() != null) e.setFonction(request.fonction());
        }
        return toUtilisateurResponse(utilisateurRepository.save(u));
    }

    @Transactional
    public UtilisateurResponse toggleStatut(Long id) {
        Utilisateur u = trouver(id);
        u.setStatut(u.getStatut() == StatutUtilisateur.ACTIF
                ? StatutUtilisateur.INACTIF
                : StatutUtilisateur.ACTIF);
        return toUtilisateurResponse(utilisateurRepository.save(u));
    }

    @Transactional
    public UtilisateurResponse creer(CreateUtilisateurRequest request) {
        if (utilisateurRepository.findByIdentifiant(request.identifiant()).isPresent()) {
            throw new IllegalArgumentException("L'identifiant « " + request.identifiant() + " » est déjà utilisé.");
        }
        Role role = Role.valueOf(request.role());
        LocalDate dateRec = request.dateRecrutement() != null ? LocalDate.parse(request.dateRecrutement()) : LocalDate.now();

        Utilisateur saved;
        if (role == Role.PERSONNEL) {
            Personnel p = new Personnel(
                    request.identifiant(), request.nom(), request.prenom(), request.email(),
                    StatutUtilisateur.ACTIF,
                    request.matricule() != null ? request.matricule() : "",
                    request.departement() != null ? request.departement() : "",
                    request.fonction() != null ? request.fonction() : "",
                    dateRec);
            if (request.password() != null && !request.password().isBlank()) {
                p.setMotDePasse(passwordEncoder.encode(request.password()));
            }
            saved = personnelRepository.save(p);
        } else if (role == Role.ENSEIGNANT) {
            Enseignant e = new Enseignant(
                    request.identifiant(), request.nom(), request.prenom(), request.email(),
                    StatutUtilisateur.ACTIF,
                    request.matricule() != null ? request.matricule() : "",
                    request.departement() != null ? request.departement() : "",
                    request.fonction() != null ? request.fonction() : "",
                    dateRec);
            if (request.password() != null && !request.password().isBlank()) {
                e.setMotDePasse(passwordEncoder.encode(request.password()));
            }
            saved = enseignantRepository.save(e);
        } else {
            Utilisateur u = new Utilisateur(
                    request.identifiant(), request.nom(), request.prenom(), request.email(),
                    role, StatutUtilisateur.ACTIF);
            if (request.password() != null && !request.password().isBlank()) {
                u.setMotDePasse(passwordEncoder.encode(request.password()));
            }
            saved = utilisateurRepository.save(u);
        }
        return toUtilisateurResponse(saved);
    }

    // ── mappers ──────────────────────────────────────────────────────────────

    public LoginResponse toLoginResponse(Utilisateur u) {
        u = (Utilisateur) Hibernate.unproxy(u);
        String matricule = null, departement = null, fonction = null;
        if (u instanceof Personnel p) {
            matricule = p.getMatricule(); departement = p.getDepartement(); fonction = p.getFonction();
        } else if (u instanceof Enseignant e) {
            matricule = e.getMatricule(); departement = e.getDepartement(); fonction = e.getFonction();
        }
        String token = jwtService.genererToken(u.getId(), u.getEmail(), u.getRole().name());
        return new LoginResponse(u.getId(), u.getIdentifiant(), u.getNom(), u.getPrenom(),
                u.getEmail(), u.getRole().name(), u.getStatut().name(),
                matricule, departement, fonction, token);
    }

    public UtilisateurResponse toUtilisateurResponse(Utilisateur u) {
        u = (Utilisateur) Hibernate.unproxy(u);
        String matricule = null, departement = null, fonction = null, dateRec = null, categorie = null;
        if (u instanceof Personnel p) {
            matricule = p.getMatricule(); departement = p.getDepartement(); fonction = p.getFonction();
            dateRec = p.getDateRecrutement() != null ? p.getDateRecrutement().toString() : null;
            categorie = "Personnel";
        } else if (u instanceof Enseignant e) {
            matricule = e.getMatricule(); departement = e.getDepartement(); fonction = e.getFonction();
            dateRec = e.getDateRecrutement() != null ? e.getDateRecrutement().toString() : null;
            categorie = "Enseignant";
        }
        return new UtilisateurResponse(u.getId(), u.getIdentifiant(), u.getNom(), u.getPrenom(),
                u.getEmail(), u.getRole().name(), u.getStatut().name(),
                matricule, departement, fonction, dateRec, categorie);
    }
}
