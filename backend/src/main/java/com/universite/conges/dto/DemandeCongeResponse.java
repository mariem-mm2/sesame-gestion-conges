package com.universite.conges.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record DemandeCongeResponse(
        Long id,
        Long utilisateurId,
        String nom,
        String prenom,
        String matricule,
        String departement,
        String fonction,
        String type,
        LocalDate dateDebut,
        LocalDate dateFin,
        int nombreJours,
        String motif,
        String justificatif,
        String statut,
        String commentaireRH,
        LocalDateTime dateCreation,
        LocalDateTime dateTraitement
) {
}
