package com.universite.conges.dto;

public record LoginResponse(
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
        String token
) {
}
