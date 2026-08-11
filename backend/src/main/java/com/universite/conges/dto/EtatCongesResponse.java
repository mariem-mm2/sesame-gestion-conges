package com.universite.conges.dto;

import java.util.List;

public record EtatCongesResponse(
        int annee,
        long totalDemandes,
        long enAttente,
        long acceptees,
        long refusees,
        long annulees,
        int totalJoursDemandes,
        int totalJoursAcceptes,
        List<ParUtilisateur> parUtilisateur
) {

    public record ParUtilisateur(
            Long utilisateurId,
            String nom,
            String prenom,
            String matricule,
            String departement,
            String fonction,
            String categorie,
            long totalDemandes,
            long acceptees,
            int joursDemandes,
            int joursAcceptes,
            int joursEnAttente,
            int droitAnnuel,
            int reliquat,
            int congesConsommes,
            int soldeDisponible
    ) {
    }
}
