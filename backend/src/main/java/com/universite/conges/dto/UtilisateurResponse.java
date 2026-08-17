package com.universite.conges.dto;

public record UtilisateurResponse(
        Long id,
        String identifiant,
        String nom,
        String prenom,
        String email,
        String role,
        String statut,
        String matricule,
        String departement,
        String fonction,
        String dateRecrutement,
        String categorie
) {}
