package com.universite.conges.service;

import com.universite.conges.dto.NotificationResponse;
import com.universite.conges.entity.DemandeConge;
import com.universite.conges.entity.Notification;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.entity.enums.TypeNotification;
import com.universite.conges.exception.NotFoundException;
import com.universite.conges.repository.NotificationRepository;
import com.universite.conges.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private static final DateTimeFormatter DATE_FR = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final NotificationRepository notificationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final EmailService emailService;

    public NotificationService(NotificationRepository notificationRepository,
                               UtilisateurRepository utilisateurRepository,
                               EmailService emailService) {
        this.notificationRepository = notificationRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.emailService = emailService;
    }

    // ── In-app notification ──────────────────────────────────────────────────

    @Transactional
    public Notification notifier(Long utilisateurId, TypeNotification type, String message) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new NotFoundException("Utilisateur introuvable : " + utilisateurId));
        Notification notification = new Notification(utilisateur, type, message, LocalDateTime.now(), false);
        return notificationRepository.save(notification);
    }

    // ── Email + in-app: new request submitted by employee ───────────────────

    @Transactional
    public void notifierDemandeCreee(Utilisateur demandeur, DemandeConge demande,
                                     List<Utilisateur> destinatairesRH) {
        // 1. in-app for the employee
        notifier(demandeur.getId(), TypeNotification.DEMANDE_CREEE,
                "Votre demande de congé « " + labelType(demande.getType().name())
                        + " » a été soumise et est en attente de validation.");

        // 2. email to the employee
        emailService.envoyerEmail(
                demandeur.getEmail(),
                "Demande de congé soumise — " + labelType(demande.getType().name()),
                "demande-creee",
                Map.of(
                        "prenom", demandeur.getPrenom(),
                        "nom", demandeur.getNom(),
                        "typeConge", labelType(demande.getType().name()),
                        "dateDebut", demande.getDateDebut().format(DATE_FR),
                        "dateFin", demande.getDateFin().format(DATE_FR),
                        "nombreJours", demande.getNombreJours()
                ));

        // 3. email to all RH users
        String matricule = "";
        String departement = "";
        for (Utilisateur rh : destinatairesRH) {
            emailService.envoyerEmail(
                    rh.getEmail(),
                    "Nouvelle demande de congé à traiter — " + demandeur.getPrenom() + " " + demandeur.getNom(),
                    "nouvelle-demande-rh",
                    Map.of(
                            "prenom", demandeur.getPrenom(),
                            "nom", demandeur.getNom(),
                            "matricule", matricule,
                            "departement", departement,
                            "typeConge", labelType(demande.getType().name()),
                            "dateDebut", demande.getDateDebut().format(DATE_FR),
                            "dateFin", demande.getDateFin().format(DATE_FR),
                            "nombreJours", demande.getNombreJours()
                    ));
        }
    }

    // ── Email + in-app: status changed by RH ────────────────────────────────

    @Transactional
    public void notifierStatutChange(Utilisateur demandeur, DemandeConge demande) {
        String statutLabel = switch (demande.getStatut()) {
            case ACCEPTEE -> "acceptée";
            case REFUSEE  -> "refusée";
            case ANNULEE  -> "annulée";
            default       -> demande.getStatut().name().toLowerCase();
        };

        // in-app
        notifier(demandeur.getId(), TypeNotification.STATUT_CHANGE,
                "Votre demande de congé n°" + demande.getId() + " est maintenant « "
                        + demande.getStatut().name() + " ».");

        // email
        String commentaire = demande.getCommentaireRH() != null ? demande.getCommentaireRH() : "";
        emailService.envoyerEmail(
                demandeur.getEmail(),
                "Votre demande de congé a été " + statutLabel,
                "statut-change",
                Map.of(
                        "prenom", demandeur.getPrenom(),
                        "nom", demandeur.getNom(),
                        "typeConge", labelType(demande.getType().name()),
                        "dateDebut", demande.getDateDebut().format(DATE_FR),
                        "dateFin", demande.getDateFin().format(DATE_FR),
                        "nombreJours", demande.getNombreJours(),
                        "statut", demande.getStatut().name(),
                        "commentaire", commentaire
                ));
    }

    // ── Query methods ────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<NotificationResponse> getByUtilisateur(Long utilisateurId) {
        return notificationRepository.findByUtilisateurIdOrderByDateDesc(utilisateurId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public long countNonLues(Long utilisateurId) {
        return notificationRepository.countByUtilisateurIdAndStatutLectureFalse(utilisateurId);
    }

    @Transactional
    public void marquerToutesLues(Long utilisateurId) {
        List<Notification> nonLues = notificationRepository.findByUtilisateurIdAndStatutLectureFalse(utilisateurId);
        nonLues.forEach(n -> n.setStatutLecture(true));
        notificationRepository.saveAll(nonLues);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(n.getId(), n.getType().name(),
                n.getMessage(), n.getDate(), n.isStatutLecture());
    }

    private String labelType(String type) {
        return switch (type) {
            case "CONGE_ANNUEL"      -> "Congé annuel";
            case "CONGE_MALADIE"     -> "Congé maladie";
            case "CONGE_MATERNITE"   -> "Congé maternité";
            case "CONGE_PATERNITE"   -> "Congé paternité";
            case "CONGE_SANS_SOLDE"  -> "Congé sans solde";
            case "CONGE_EXCEPTIONNEL"-> "Congé exceptionnel";
            default                  -> type;
        };
    }
}
