package com.universite.conges.config;

import com.universite.conges.entity.DemandeConge;
import com.universite.conges.entity.Enseignant;
import com.universite.conges.entity.Notification;
import com.universite.conges.entity.Personnel;
import com.universite.conges.entity.Solde;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.entity.enums.Role;
import com.universite.conges.entity.enums.StatutDemande;
import com.universite.conges.entity.enums.StatutUtilisateur;
import com.universite.conges.entity.enums.TypeConge;
import com.universite.conges.entity.enums.TypeNotification;
import com.universite.conges.repository.DemandeCongeRepository;
import com.universite.conges.repository.EnseignantRepository;
import com.universite.conges.repository.NotificationRepository;
import com.universite.conges.repository.PersonnelRepository;
import com.universite.conges.repository.SoldeRepository;
import com.universite.conges.repository.UtilisateurRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final PersonnelRepository personnelRepository;
    private final EnseignantRepository enseignantRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final DemandeCongeRepository demandeCongeRepository;
    private final SoldeRepository soldeRepository;
    private final NotificationRepository notificationRepository;

    public DataInitializer(PersonnelRepository personnelRepository,
                           EnseignantRepository enseignantRepository,
                           UtilisateurRepository utilisateurRepository,
                           DemandeCongeRepository demandeCongeRepository,
                           SoldeRepository soldeRepository,
                           NotificationRepository notificationRepository) {
        this.personnelRepository = personnelRepository;
        this.enseignantRepository = enseignantRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.demandeCongeRepository = demandeCongeRepository;
        this.soldeRepository = soldeRepository;
        this.notificationRepository = notificationRepository;
    }

    @Override
    public void run(String... args) {
        Personnel jean = personnelRepository.save(new Personnel(
                "jdupont", "Dupont", "Jean", "jean.dupont@universite.fr",
                StatutUtilisateur.ACTIF, "PERS-001", "Administration",
                "Gestionnaire administratif", LocalDate.of(2015, 3, 1)));

        Personnel marie = personnelRepository.save(new Personnel(
                "mcurie", "Curie", "Marie", "marie.curie@universite.fr",
                StatutUtilisateur.ACTIF, "PERS-002", "Comptabilité",
                "Comptable", LocalDate.of(2018, 9, 15)));

        Enseignant paul = enseignantRepository.save(new Enseignant(
                "pdurand", "Durand", "Paul", "paul.durand@universite.fr",
                StatutUtilisateur.ACTIF, "ENS-001", "Informatique",
                "Maître de conférences", LocalDate.of(2012, 10, 1)));

        Enseignant claire = enseignantRepository.save(new Enseignant(
                "cbernard", "Bernard", "Claire", "claire.bernard@universite.fr",
                StatutUtilisateur.ACTIF, "ENS-002", "Mathématiques",
                "Professeure des universités", LocalDate.of(2008, 1, 15)));

        Utilisateur rh = utilisateurRepository.save(new Utilisateur(
                "rh1", "Benali", "Ahmed", "ahmed.benali@universite.fr",
                Role.RH, StatutUtilisateur.ACTIF));

        Utilisateur admin = utilisateurRepository.save(new Utilisateur(
                "admin1", "Martin", "Sophie", "sophie.martin@universite.fr",
                Role.ADMIN, StatutUtilisateur.ACTIF));

        soldeRepository.save(new Solde(jean, 2026, 30, 5, 5, 30));
        soldeRepository.save(new Solde(marie, 2026, 30, 2, 5, 27));
        soldeRepository.save(new Solde(paul, 2026, 30, 10, 5, 35));
        soldeRepository.save(new Solde(claire, 2026, 30, 4, 0, 34));
        soldeRepository.save(new Solde(rh, 2026, 30, 0, 0, 30));
        soldeRepository.save(new Solde(admin, 2026, 30, 0, 0, 30));

        demandeCongeRepository.save(demande(jean, TypeConge.CONGE_ANNUEL, "2026-07-20", "2026-07-24", 5,
                "Vacances d'été", StatutDemande.ACCEPTEE, "Validé. Bonnes vacances.",
                "2026-07-01T10:00:00", "2026-07-02T14:30:00"));
        demandeCongeRepository.save(demande(jean, TypeConge.CONGE_ANNUEL, "2026-09-01", "2026-09-03", 3,
                "Rendez-vous personnel", StatutDemande.EN_ATTENTE, null,
                "2026-08-10T09:00:00", null));
        demandeCongeRepository.save(demande(marie, TypeConge.CONGE_MALADIE, "2026-02-10", "2026-02-14", 5,
                "Arrêt maladie", StatutDemande.ACCEPTEE, "Certificat médical reçu.",
                "2026-02-10T08:30:00", "2026-02-11T09:00:00"));
        demandeCongeRepository.save(demande(marie, TypeConge.CONGE_ANNUEL, "2026-08-24", "2026-08-28", 5,
                "Week-end prolongé", StatutDemande.EN_ATTENTE, null,
                "2026-08-10T11:00:00", null));
        demandeCongeRepository.save(demande(paul, TypeConge.CONGE_ANNUEL, "2026-06-15", "2026-06-19", 5,
                "Congé annuel", StatutDemande.ACCEPTEE, "Validé.",
                "2026-06-01T10:00:00", "2026-06-02T09:00:00"));
        demandeCongeRepository.save(demande(paul, TypeConge.CONGE_EXCEPTIONNEL, "2026-04-20", "2026-04-21", 2,
                "Événement familial", StatutDemande.REFUSEE, "Justificatif manquant.",
                "2026-04-01T14:00:00", "2026-04-03T10:00:00"));
        demandeCongeRepository.save(demande(claire, TypeConge.CONGE_ANNUEL, "2026-10-05", "2026-10-16", 12,
                "Congé annuel", StatutDemande.EN_ATTENTE, null,
                "2026-08-10T16:00:00", null));
        demandeCongeRepository.save(demande(claire, TypeConge.CONGE_SANS_SOLDE, "2026-12-01", "2026-12-05", 5,
                "Raisons personnelles", StatutDemande.EN_ATTENTE, null,
                "2026-08-10T17:00:00", null));

        notificationRepository.save(new Notification(jean, TypeNotification.STATUT_CHANGE,
                "Votre demande de congé (Congé annuel) a été acceptée.",
                LocalDateTime.of(2026, 7, 2, 14, 30), false));
        notificationRepository.save(new Notification(jean, TypeNotification.DEMANDE_CREEE,
                "Votre demande de congé (Congé annuel) a été soumise.",
                LocalDateTime.of(2026, 8, 10, 9, 0), false));
        notificationRepository.save(new Notification(paul, TypeNotification.STATUT_CHANGE,
                "Votre demande de congé (Congé exceptionnel) a été refusée.",
                LocalDateTime.of(2026, 4, 3, 10, 0), true));
    }

    private DemandeConge demande(Utilisateur utilisateur, TypeConge type, String dateDebut, String dateFin,
                                 int nombreJours, String motif, StatutDemande statut, String commentaireRH,
                                 String dateCreation, String dateTraitement) {
        DemandeConge demande = new DemandeConge();
        demande.setUtilisateur(utilisateur);
        demande.setType(type);
        demande.setDateDebut(LocalDate.parse(dateDebut));
        demande.setDateFin(LocalDate.parse(dateFin));
        demande.setNombreJours(nombreJours);
        demande.setMotif(motif);
        demande.setStatut(statut);
        demande.setCommentaireRH(commentaireRH);
        demande.setDateCreation(LocalDateTime.parse(dateCreation));
        if (dateTraitement != null) {
            demande.setDateTraitement(LocalDateTime.parse(dateTraitement));
        }
        return demande;
    }
}
