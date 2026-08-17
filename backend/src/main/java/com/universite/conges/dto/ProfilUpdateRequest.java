package com.universite.conges.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProfilUpdateRequest(
        @NotBlank String nom,
        @NotBlank String prenom,
        @Email @NotBlank String email,

        /** Optionnel — si null ou vide, le mot de passe n'est pas modifié */
        @Size(min = 6, message = "Le mot de passe doit contenir au moins 6 caractères.")
        String ancienMotDePasse,

        @Size(min = 6, message = "Le nouveau mot de passe doit contenir au moins 6 caractères.")
        String nouveauMotDePasse
) {}
