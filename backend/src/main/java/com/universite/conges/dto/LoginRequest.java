package com.universite.conges.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "L'identifiant est obligatoire") String identifiant
) {
}
