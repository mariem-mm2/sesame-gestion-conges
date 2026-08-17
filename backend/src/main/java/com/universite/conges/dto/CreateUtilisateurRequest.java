package com.universite.conges.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateUtilisateurRequest(
        @NotBlank String identifiant,
        @NotBlank String nom,
        @NotBlank String prenom,
        @Email @NotBlank String email,
        @NotNull String role,
        String matricule,
        String departement,
        String fonction,
        String dateRecrutement,
        String password
) {}
