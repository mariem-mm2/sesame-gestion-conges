package com.universite.conges.controller;

import com.universite.conges.dto.NotificationResponse;
import com.universite.conges.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/{utilisateurId}")
    public List<NotificationResponse> getNotifications(@PathVariable Long utilisateurId) {
        return notificationService.getByUtilisateur(utilisateurId);
    }

    @GetMapping("/{utilisateurId}/non-lues")
    public Map<String, Long> countNonLues(@PathVariable Long utilisateurId) {
        return Map.of("count", notificationService.countNonLues(utilisateurId));
    }

    @PostMapping("/{utilisateurId}/marquer-lues")
    public ResponseEntity<Void> marquerLues(@PathVariable Long utilisateurId) {
        notificationService.marquerToutesLues(utilisateurId);
        return ResponseEntity.noContent().build();
    }
}
