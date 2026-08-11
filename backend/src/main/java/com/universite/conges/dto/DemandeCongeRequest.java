package com.universite.conges.dto;

import com.universite.conges.entity.enums.TypeConge;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record DemandeCongeRequest(
        @NotNull(message = "L'utilisateur est obligatoire") Long utilisateurId,
        @NotNull(message = "Le type de congé est obligatoire") TypeConge type,
        @NotNull(message = "La date de début est obligatoire") LocalDate dateDebut,
        @NotNull(message = "La date de fin est obligatoire") LocalDate dateFin,
        String motif,
        String justificatif
) {
}
