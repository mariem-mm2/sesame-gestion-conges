package com.universite.conges.service;

import com.universite.conges.dto.DemandeCongeRequest;
import com.universite.conges.dto.DemandeCongeResponse;
import com.universite.conges.dto.DemandeFiltres;
import com.universite.conges.entity.DemandeConge;
import com.universite.conges.entity.Enseignant;
import com.universite.conges.entity.Personnel;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.entity.enums.StatutDemande;
import com.universite.conges.entity.enums.TypeNotification;
import com.universite.conges.exception.NotFoundException;
import com.universite.conges.repository.DemandeCongeRepository;
import com.universite.conges.repository.EnseignantRepository;
import com.universite.conges.repository.PersonnelRepository;
import com.universite.conges.repository.UtilisateurRepository;
import org.hibernate.Hibernate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class DemandeCongeService {

    private final DemandeCongeRepository demandeCongeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PersonnelRepository personnelRepository;
    private final EnseignantRepository enseignantRepository;
    private final SoldeService soldeService;
    private final NotificationService notificationService;

    public DemandeCongeService(DemandeCongeRepository demandeCongeRepository,
                               UtilisateurRepository utilisateurRepository,
                               PersonnelRepository personnelRepository,
                               EnseignantRepository enseignantRepository,
                               SoldeService soldeService,
                               NotificationService notificationService) {
        this.demandeCongeRepository = demandeCongeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.personnelRepository = personnelRepository;
        this.enseignantRepository = enseignantRepository;
        this.soldeService = soldeService;
        this.notificationService = notificationService;
    }

    @Transactional
    public DemandeCongeResponse creer(DemandeCongeRequest request) {
        if (request.dateFin().isBefore(request.dateDebut())) {
            throw new IllegalArgumentException("La date de fin ne peut pas être antérieure à la date de début.");
        }
        Utilisateur utilisateur = utilisateurRepository.findById(request.utilisateurId())
                .orElseThrow(() -> new NotFoundException(
                        "Utilisateur introuvable avec l'identifiant " + request.utilisateurId()));

        DemandeConge demande = new DemandeConge();
        demande.setUtilisateur(utilisateur);
        demande.setType(request.type());
        demande.setDateDebut(request.dateDebut());
        demande.setDateFin(request.dateFin());
        demande.setNombreJours(calculerJours(request.dateDebut(), request.dateFin()));
        demande.setMotif(request.motif());
        demande.setJustificatif(request.justificatif());
        demande.setStatut(StatutDemande.EN_ATTENTE);
        demande.setDateCreation(LocalDateTime.now());

        DemandeConge sauvegardee = demandeCongeRepository.save(demande);

        notificationService.notifier(utilisateur.getId(), TypeNotification.DEMANDE_CREEE,
                "Votre demande de congé (« " + sauvegardee.getType() + " ») a été soumise et est en attente de validation.");

        return toResponse(sauvegardee);
    }

    @Transactional
    public DemandeCongeResponse modifier(Long id, DemandeCongeRequest request) {
        DemandeConge demande = trouverDemande(id);
        if (demande.getStatut() != StatutDemande.EN_ATTENTE) {
            throw new IllegalArgumentException("Une demande déjà traitée ne peut plus être modifiée.");
        }
        if (request.dateFin().isBefore(request.dateDebut())) {
            throw new IllegalArgumentException("La date de fin ne peut pas être antérieure à la date de début.");
        }
        if (request.utilisateurId() != null && !request.utilisateurId().equals(demande.getUtilisateur().getId())) {
            Utilisateur nouveau = utilisateurRepository.findById(request.utilisateurId())
                    .orElseThrow(() -> new NotFoundException(
                            "Utilisateur introuvable avec l'identifiant " + request.utilisateurId()));
            demande.setUtilisateur(nouveau);
        }
        demande.setType(request.type());
        demande.setDateDebut(request.dateDebut());
        demande.setDateFin(request.dateFin());
        demande.setNombreJours(calculerJours(request.dateDebut(), request.dateFin()));
        demande.setMotif(request.motif());
        demande.setJustificatif(request.justificatif());
        return toResponse(demandeCongeRepository.save(demande));
    }

    @Transactional
    public void supprimer(Long id) {
        DemandeConge demande = trouverDemande(id);
        if (demande.getStatut() != StatutDemande.EN_ATTENTE
                && demande.getStatut() != StatutDemande.ANNULEE) {
            throw new IllegalArgumentException(
                    "Seules les demandes en attente ou annulées peuvent être supprimées.");
        }
        demandeCongeRepository.delete(demande);
    }

    @Transactional(readOnly = true)
    public DemandeCongeResponse getById(Long id) {
        return toResponse(trouverDemande(id));
    }

    @Transactional(readOnly = true)
    public List<DemandeCongeResponse> filtrer(DemandeFiltres filtres) {
        return demandeCongeRepository.findAll(construireSpecification(filtres)).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public DemandeCongeResponse changerStatut(Long id, StatutDemande nouveauStatut, String commentaire) {
        DemandeConge demande = trouverDemande(id);
        StatutDemande ancienStatut = demande.getStatut();
        boolean transitionValide = ancienStatut == StatutDemande.EN_ATTENTE
                || (ancienStatut == StatutDemande.ACCEPTEE && nouveauStatut == StatutDemande.ANNULEE);
        if (!transitionValide) {
            throw new IllegalArgumentException("Transition non autorisée : " + ancienStatut + " → " + nouveauStatut);
        }
        if (ancienStatut == nouveauStatut) {
            throw new IllegalArgumentException("La demande est déjà au statut « " + nouveauStatut + " ».");
        }

        demande.setStatut(nouveauStatut);
        demande.setCommentaireRH(commentaire);
        demande.setDateTraitement(LocalDateTime.now());

        if (nouveauStatut == StatutDemande.ACCEPTEE && ancienStatut != StatutDemande.ACCEPTEE) {
            soldeService.ajouterJoursConsommes(demande.getUtilisateur().getId(),
                    demande.getDateDebut().getYear(), demande.getNombreJours());
        } else if (ancienStatut == StatutDemande.ACCEPTEE && nouveauStatut != StatutDemande.ACCEPTEE) {
            soldeService.retirerJoursConsommes(demande.getUtilisateur().getId(),
                    demande.getDateDebut().getYear(), demande.getNombreJours());
        }

        DemandeConge sauvegardee = demandeCongeRepository.save(demande);

        notificationService.notifier(sauvegardee.getUtilisateur().getId(), TypeNotification.STATUT_CHANGE,
                "Votre demande de congé n°" + sauvegardee.getId()
                        + " est maintenant « " + sauvegardee.getStatut() + " ».");

        return toResponse(sauvegardee);
    }

    private DemandeConge trouverDemande(Long id) {
        return demandeCongeRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Demande de congé introuvable avec l'identifiant " + id));
    }

    private int calculerJours(java.time.LocalDate debut, java.time.LocalDate fin) {
        return (int) ChronoUnit.DAYS.between(debut, fin) + 1;
    }

    private Specification<DemandeConge> construireSpecification(DemandeFiltres filtres) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicats = new ArrayList<>();

            if (filtres.utilisateurId() != null) {
                predicats.add(criteriaBuilder.equal(root.get("utilisateur").get("id"), filtres.utilisateurId()));
            }
            if (filtres.nom() != null && !filtres.nom().isBlank()) {
                predicats.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("utilisateur").get("nom")),
                        "%" + filtres.nom().toLowerCase() + "%"));
            }
            if (filtres.type() != null) {
                predicats.add(criteriaBuilder.equal(root.get("type"), filtres.type()));
            }
            if (filtres.statut() != null) {
                predicats.add(criteriaBuilder.equal(root.get("statut"), filtres.statut()));
            }
            if (filtres.dateDebut() != null) {
                predicats.add(criteriaBuilder.greaterThanOrEqualTo(root.get("dateDebut"), filtres.dateDebut()));
            }
            if (filtres.dateFin() != null) {
                predicats.add(criteriaBuilder.lessThanOrEqualTo(root.get("dateFin"), filtres.dateFin()));
            }

            boolean filtreMatricule = filtres.matricule() != null && !filtres.matricule().isBlank();
            boolean filtreDepartement = filtres.departement() != null && !filtres.departement().isBlank();
            if (filtreMatricule || filtreDepartement) {
                Set<Long> identifiants = new HashSet<>();
                if (filtreMatricule) {
                    personnelRepository.findByMatriculeContainingIgnoreCase(filtres.matricule())
                            .forEach(p -> identifiants.add(p.getId()));
                    enseignantRepository.findByMatriculeContainingIgnoreCase(filtres.matricule())
                            .forEach(e -> identifiants.add(e.getId()));
                }
                if (filtreDepartement) {
                    personnelRepository.findByDepartementContainingIgnoreCase(filtres.departement())
                            .forEach(p -> identifiants.add(p.getId()));
                    enseignantRepository.findByDepartementContainingIgnoreCase(filtres.departement())
                            .forEach(e -> identifiants.add(e.getId()));
                }
                if (identifiants.isEmpty()) {
                    predicats.add(criteriaBuilder.isNull(root.get("id")));
                } else {
                    predicats.add(root.get("utilisateur").get("id").in(identifiants));
                }
            }

            return criteriaBuilder.and(predicats.toArray(new Predicate[0]));
        };
    }

    private DemandeCongeResponse toResponse(DemandeConge demande) {
        Utilisateur u = (Utilisateur) Hibernate.unproxy(demande.getUtilisateur());
        String matricule = null;
        String departement = null;
        String fonction = null;
        if (u instanceof Personnel p) {
            matricule = p.getMatricule();
            departement = p.getDepartement();
            fonction = p.getFonction();
        } else if (u instanceof Enseignant e) {
            matricule = e.getMatricule();
            departement = e.getDepartement();
            fonction = e.getFonction();
        }
        return new DemandeCongeResponse(
                demande.getId(),
                u.getId(),
                u.getNom(),
                u.getPrenom(),
                matricule,
                departement,
                fonction,
                demande.getType().name(),
                demande.getDateDebut(),
                demande.getDateFin(),
                demande.getNombreJours(),
                demande.getMotif(),
                demande.getJustificatif(),
                demande.getStatut().name(),
                demande.getCommentaireRH(),
                demande.getDateCreation(),
                demande.getDateTraitement());
    }
}
