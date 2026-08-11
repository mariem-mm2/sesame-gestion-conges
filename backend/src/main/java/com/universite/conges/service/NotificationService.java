package com.universite.conges.service;

import com.universite.conges.dto.NotificationResponse;
import com.universite.conges.entity.Notification;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.entity.enums.TypeNotification;
import com.universite.conges.exception.NotFoundException;
import com.universite.conges.repository.NotificationRepository;
import com.universite.conges.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UtilisateurRepository utilisateurRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               UtilisateurRepository utilisateurRepository) {
        this.notificationRepository = notificationRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Transactional
    public Notification notifier(Long utilisateurId, TypeNotification type, String message) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new NotFoundException("Utilisateur introuvable avec l'identifiant " + utilisateurId));
        Notification notification = new Notification(utilisateur, type, message, LocalDateTime.now(), false);
        return notificationRepository.save(notification);
    }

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

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getType().name(),
                n.getMessage(),
                n.getDate(),
                n.isStatutLecture());
    }
}
