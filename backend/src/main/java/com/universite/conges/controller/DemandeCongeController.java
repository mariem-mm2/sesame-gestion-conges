package com.universite.conges.controller;

import com.universite.conges.dto.DemandeCongeRequest;
import com.universite.conges.dto.DemandeCongeResponse;
import com.universite.conges.dto.DemandeFiltres;
import com.universite.conges.entity.enums.StatutDemande;
import com.universite.conges.entity.enums.TypeConge;
import com.universite.conges.service.DemandeCongeService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/demandes")
public class DemandeCongeController {

    private final DemandeCongeService demandeCongeService;

    public DemandeCongeController(DemandeCongeService demandeCongeService) {
        this.demandeCongeService = demandeCongeService;
    }

    @GetMapping
    public List<DemandeCongeResponse> filtrer(
            @RequestParam(required = false) Long utilisateurId,
            @RequestParam(required = false) String nom,
            @RequestParam(required = false) String matricule,
            @RequestParam(required = false) String departement,
            @RequestParam(required = false) TypeConge type,
            @RequestParam(required = false) StatutDemande statut,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDebut,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFin) {
        DemandeFiltres filtres = new DemandeFiltres(
                utilisateurId, nom, matricule, departement, type, statut, dateDebut, dateFin);
        return demandeCongeService.filtrer(filtres);
    }

    @GetMapping("/utilisateur/{utilisateurId}")
    public List<DemandeCongeResponse> demandesUtilisateur(@PathVariable Long utilisateurId) {
        return demandeCongeService.filtrer(new DemandeFiltres(utilisateurId, null, null, null, null, null, null, null));
    }

    @GetMapping("/{id}")
    public DemandeCongeResponse getById(@PathVariable Long id) {
        return demandeCongeService.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DemandeCongeResponse creer(@Valid @RequestBody DemandeCongeRequest request) {
        return demandeCongeService.creer(request);
    }

    @PutMapping("/{id}")
    public DemandeCongeResponse modifier(@PathVariable Long id,
                                         @Valid @RequestBody DemandeCongeRequest request) {
        return demandeCongeService.modifier(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        demandeCongeService.supprimer(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/annuler")
    public DemandeCongeResponse annuler(@PathVariable Long id) {
        return demandeCongeService.changerStatut(id, StatutDemande.ANNULEE, null);
    }
}
