package com.universite.conges.dto;

import com.universite.conges.entity.enums.StatutDemande;
import com.universite.conges.entity.enums.TypeConge;

import java.time.LocalDate;

public record DemandeFiltres(
        Long utilisateurId,
        String nom,
        String matricule,
        String departement,
        TypeConge type,
        StatutDemande statut,
        LocalDate dateDebut,
        LocalDate dateFin
) {
}
