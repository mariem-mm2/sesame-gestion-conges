package com.universite.conges.service;

import com.universite.conges.dto.EtatCongesResponse;
import com.universite.conges.dto.SoldeResponse;
import com.universite.conges.entity.DemandeConge;
import com.universite.conges.entity.Enseignant;
import com.universite.conges.entity.Personnel;
import com.universite.conges.entity.Solde;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.entity.enums.StatutDemande;
import com.universite.conges.exception.NotFoundException;
import com.universite.conges.repository.DemandeCongeRepository;
import com.universite.conges.repository.SoldeRepository;
import com.universite.conges.repository.UtilisateurRepository;
import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SoldeService {

    private final SoldeRepository soldeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final DemandeCongeRepository demandeCongeRepository;

    public SoldeService(SoldeRepository soldeRepository,
                        UtilisateurRepository utilisateurRepository,
                        DemandeCongeRepository demandeCongeRepository) {
        this.soldeRepository = soldeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.demandeCongeRepository = demandeCongeRepository;
    }

    @Transactional(readOnly = true)
    public SoldeResponse getSolde(Long utilisateurId, int annee) {
        Solde solde = soldeRepository.findByUtilisateurIdAndAnnee(utilisateurId, annee)
                .orElseThrow(() -> new NotFoundException(
                        "Aucun solde trouvé pour l'utilisateur " + utilisateurId + " (année " + annee + ")"));
        return toResponse(solde);
    }

    @Transactional(readOnly = true)
    public List<SoldeResponse> historique(Long utilisateurId) {
        return soldeRepository.findByUtilisateurId(utilisateurId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public Solde ajouterJoursConsommes(Long utilisateurId, int annee, int jours) {
        Solde solde = obtenirOuCreer(utilisateurId, annee);
        solde.setCongesConsommes(solde.getCongesConsommes() + jours);
        recalculerSoldeDisponible(solde);
        return soldeRepository.save(solde);
    }

    @Transactional
    public Solde retirerJoursConsommes(Long utilisateurId, int annee, int jours) {
        Solde solde = obtenirOuCreer(utilisateurId, annee);
        solde.setCongesConsommes(Math.max(0, solde.getCongesConsommes() - jours));
        recalculerSoldeDisponible(solde);
        return soldeRepository.save(solde);
    }

    private Solde obtenirOuCreer(Long utilisateurId, int annee) {
        return soldeRepository.findByUtilisateurIdAndAnnee(utilisateurId, annee).orElseGet(() -> {
            Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                    .orElseThrow(() -> new NotFoundException("Utilisateur introuvable avec l'identifiant " + utilisateurId));
            Solde solde = new Solde(utilisateur, annee, 30, 0, 0, 30);
            return soldeRepository.save(solde);
        });
    }

    private void recalculerSoldeDisponible(Solde solde) {
        int disponible = solde.getDroitAnnuel() + solde.getReliquat() - solde.getCongesConsommes();
        solde.setSoldeDisponible(disponible);
    }

    @Transactional(readOnly = true)
    public EtatCongesResponse etatConges(int annee) {
        LocalDate debutAnnee = LocalDate.of(annee, 1, 1);
        LocalDate finAnnee = LocalDate.of(annee, 12, 31);
        List<DemandeConge> demandes = demandeCongeRepository.findByDateDebutBetween(debutAnnee, finAnnee);

        long enAttente = 0;
        long acceptees = 0;
        long refusees = 0;
        long annulees = 0;
        int totalJoursDemandes = 0;
        int totalJoursAcceptes = 0;
        Map<Long, StatsDemandes> statsParUtilisateur = new HashMap<>();

        for (DemandeConge demande : demandes) {
            int jours = demande.getNombreJours();
            totalJoursDemandes += jours;
            boolean acceptee = demande.getStatut() == StatutDemande.ACCEPTEE;
            switch (demande.getStatut()) {
                case EN_ATTENTE -> enAttente++;
                case ACCEPTEE -> {
                    acceptees++;
                    totalJoursAcceptes += jours;
                }
                case REFUSEE -> refusees++;
                case ANNULEE -> annulees++;
            }
            StatsDemandes stats = statsParUtilisateur.computeIfAbsent(
                    demande.getUtilisateur().getId(), id -> new StatsDemandes());
            stats.totalDemandes++;
            stats.acceptees += acceptee ? 1 : 0;
            stats.joursDemandes += jours;
            stats.joursAcceptes += acceptee ? jours : 0;
            if (demande.getStatut() == StatutDemande.EN_ATTENTE) {
                stats.joursEnAttente += jours;
            }
        }

        List<EtatCongesResponse.ParUtilisateur> details = new ArrayList<>();
        for (Map.Entry<Long, StatsDemandes> entree : statsParUtilisateur.entrySet()) {
            Utilisateur u = utilisateurRepository.findById(entree.getKey()).orElse(null);
            if (u != null) {
                details.add(construireParUtilisateur(u, annee, entree.getValue()));
            }
        }
        details.sort(Comparator.comparing(EtatCongesResponse.ParUtilisateur::nom));

        return new EtatCongesResponse(
                annee,
                demandes.size(),
                enAttente,
                acceptees,
                refusees,
                annulees,
                totalJoursDemandes,
                totalJoursAcceptes,
                details);
    }

    private EtatCongesResponse.ParUtilisateur construireParUtilisateur(Utilisateur u, int annee, StatsDemandes stats) {
        Utilisateur reel = real(u);
        String matricule = null;
        String departement = null;
        String fonction = null;
        String categorie = null;
        if (reel instanceof Personnel p) {
            matricule = p.getMatricule();
            departement = p.getDepartement();
            fonction = p.getFonction();
            categorie = "Personnel";
        } else if (reel instanceof Enseignant e) {
            matricule = e.getMatricule();
            departement = e.getDepartement();
            fonction = e.getFonction();
            categorie = "Enseignant";
        }

        Solde solde = soldeRepository.findByUtilisateurIdAndAnnee(u.getId(), annee).orElse(null);
        int droitAnnuel = solde != null ? solde.getDroitAnnuel() : 30;
        int reliquat = solde != null ? solde.getReliquat() : 0;
        int congesConsommes = solde != null ? solde.getCongesConsommes() : stats.joursAcceptes;
        int soldeDisponible = solde != null
                ? solde.getSoldeDisponible()
                : droitAnnuel + reliquat - congesConsommes;

        return new EtatCongesResponse.ParUtilisateur(
                u.getId(), u.getNom(), u.getPrenom(), matricule, departement, fonction, categorie,
                stats.totalDemandes, stats.acceptees, stats.joursDemandes, stats.joursAcceptes,
                stats.joursEnAttente, droitAnnuel, reliquat, congesConsommes, soldeDisponible);
    }

    private static class StatsDemandes {
        private long totalDemandes = 0;
        private long acceptees = 0;
        private int joursDemandes = 0;
        private int joursAcceptes = 0;
        private int joursEnAttente = 0;
    }

    private String matriculeDe(Utilisateur u) {
        u = real(u);
        if (u instanceof Personnel p) {
            return p.getMatricule();
        }
        if (u instanceof Enseignant e) {
            return e.getMatricule();
        }
        return null;
    }

    private Utilisateur real(Utilisateur u) {
        return (Utilisateur) Hibernate.unproxy(u);
    }

    private SoldeResponse toResponse(Solde solde) {
        Utilisateur u = real(solde.getUtilisateur());
        return new SoldeResponse(
                solde.getId(),
                u.getId(),
                u.getNom(),
                u.getPrenom(),
                matriculeDe(u),
                solde.getAnnee(),
                solde.getDroitAnnuel(),
                solde.getReliquat(),
                solde.getCongesConsommes(),
                solde.getSoldeDisponible());
    }
}
