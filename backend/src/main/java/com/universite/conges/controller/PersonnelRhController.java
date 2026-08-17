package com.universite.conges.controller;

import com.universite.conges.dto.UtilisateurResponse;
import com.universite.conges.dto.UtilisateurUpdateRequest;
import com.universite.conges.service.UtilisateurService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * RH-facing endpoints for browsing and managing employees and teachers.
 */
@RestController
@RequestMapping("/api/rh")
public class PersonnelRhController {

    private final UtilisateurService utilisateurService;

    public PersonnelRhController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    @GetMapping("/personnel")
    public List<UtilisateurResponse> listerPersonnel() {
        return utilisateurService.listerPersonnel();
    }

    @GetMapping("/enseignants")
    public List<UtilisateurResponse> listerEnseignants() {
        return utilisateurService.listerEnseignants();
    }

    @GetMapping("/utilisateurs/{id}")
    public UtilisateurResponse getById(@PathVariable Long id) {
        return utilisateurService.getById(id);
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
}
