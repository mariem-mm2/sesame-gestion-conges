package com.universite.conges.controller;

import com.universite.conges.dto.AuditLogResponse;
import com.universite.conges.dto.CreateUtilisateurRequest;
import com.universite.conges.dto.UtilisateurResponse;
import com.universite.conges.dto.UtilisateurUpdateRequest;
import com.universite.conges.service.AuditLogService;
import com.universite.conges.service.UtilisateurService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Admin-facing endpoints for full user management and audit log access.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UtilisateurService utilisateurService;
    private final AuditLogService auditLogService;

    public AdminController(UtilisateurService utilisateurService, AuditLogService auditLogService) {
        this.utilisateurService = utilisateurService;
        this.auditLogService = auditLogService;
    }

    @GetMapping("/utilisateurs")
    public List<UtilisateurResponse> listerTous() {
        return utilisateurService.listerTous();
    }

    @GetMapping("/utilisateurs/{id}")
    public UtilisateurResponse getById(@PathVariable Long id) {
        return utilisateurService.getById(id);
    }

    @PostMapping("/utilisateurs")
    public ResponseEntity<UtilisateurResponse> creer(@Valid @RequestBody CreateUtilisateurRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(utilisateurService.creer(request));
    }

    @PutMapping("/utilisateurs/{id}")
    public UtilisateurResponse modifier(@PathVariable Long id,
                                        @Valid @RequestBody UtilisateurUpdateRequest request) {
        return utilisateurService.modifier(id, request);
    }

    @PostMapping("/utilisateurs/{id}/toggle-statut")
    public UtilisateurResponse toggleStatut(@PathVariable Long id) {
        return utilisateurService.toggleStatut(id);
    }

    @GetMapping("/audit-logs")
    public Page<AuditLogResponse> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return auditLogService.getLogs(page, Math.min(size, 200));
    }
}
