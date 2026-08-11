package com.universite.conges.dto;

public record SoldeResponse(
        Long id,
        Long utilisateurId,
        String nom,
        String prenom,
        String matricule,
        int annee,
        int droitAnnuel,
        int reliquat,
        int congesConsommes,
        int soldeDisponible
) {
}
