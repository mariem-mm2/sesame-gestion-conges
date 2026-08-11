package com.universite.conges.service;

import com.universite.conges.dto.LoginResponse;
import com.universite.conges.entity.Enseignant;
import com.universite.conges.entity.Personnel;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.entity.enums.StatutUtilisateur;
import com.universite.conges.repository.UtilisateurRepository;
import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;

    public UtilisateurService(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    public Optional<LoginResponse> connexion(String identifiant) {
        return utilisateurRepository.findByIdentifiant(identifiant)
                .filter(u -> u.getStatut() == StatutUtilisateur.ACTIF)
                .map(this::toResponse);
    }

    public Utilisateur trouver(Long id) {
        return utilisateurRepository.findById(id)
                .orElseThrow(() -> new com.universite.conges.exception.NotFoundException(
                        "Utilisateur introuvable avec l'identifiant " + id));
    }

    private LoginResponse toResponse(Utilisateur u) {
        u = (Utilisateur) Hibernate.unproxy(u);
        String matricule = null;
        String departement = null;
        String fonction = null;
        if (u instanceof Personnel p) {
            matricule = p.getMatricule();
            departement = p.getDepartement();
            fonction = p.getFonction();
        } else if (u instanceof Enseignant e) {
            matricule = e.getMatricule();
            departement = e.getDepartement();
            fonction = e.getFonction();
        }
        return new LoginResponse(
                u.getId(),
                u.getIdentifiant(),
                u.getNom(),
                u.getPrenom(),
                u.getEmail(),
                u.getRole().name(),
                u.getStatut().name(),
                matricule,
                departement,
                fonction);
    }
}
