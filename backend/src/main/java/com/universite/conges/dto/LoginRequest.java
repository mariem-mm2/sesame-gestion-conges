package com.universite.conges.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @Email(message = "Adresse e-mail invalide.")
        @NotBlank(message = "L'adresse e-mail est obligatoire.")
        String email,

        @NotBlank(message = "Le mot de passe est obligatoire.")
        String password
) {
}
