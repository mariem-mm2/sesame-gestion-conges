package com.universite.conges.controller;

import com.universite.conges.dto.DemandeCongeResponse;
import com.universite.conges.dto.DemandeFiltres;
import com.universite.conges.dto.EtatCongesResponse;
import com.universite.conges.dto.StatutRequest;
import com.universite.conges.entity.enums.StatutDemande;
import com.universite.conges.entity.enums.TypeConge;
import com.universite.conges.service.DemandeCongeService;
import com.universite.conges.service.SoldeService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.Year;
import java.util.List;

@RestController
@RequestMapping("/api/rh")
public class RhController {

    private final DemandeCongeService demandeCongeService;
    private final SoldeService soldeService;

    public RhController(DemandeCongeService demandeCongeService, SoldeService soldeService) {
        this.demandeCongeService = demandeCongeService;
        this.soldeService = soldeService;
    }

    @GetMapping("/demandes")
    public List<DemandeCongeResponse> toutesLesDemandes(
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

    @PostMapping("/demandes/{id}/valider")
    public DemandeCongeResponse valider(@PathVariable Long id,
                                        @RequestBody(required = false) StatutRequest request) {
        String commentaire = request != null ? request.commentaire() : null;
        return demandeCongeService.changerStatut(id, StatutDemande.ACCEPTEE, commentaire);
    }

    @PostMapping("/demandes/{id}/refuser")
    public DemandeCongeResponse refuser(@PathVariable Long id,
                                        @RequestBody(required = false) StatutRequest request) {
        String commentaire = request != null ? request.commentaire() : null;
        return demandeCongeService.changerStatut(id, StatutDemande.REFUSEE, commentaire);
    }

    @GetMapping("/etat-conges")
    public EtatCongesResponse etatDesConges(@RequestParam(required = false) Integer annee) {
        int anneeCourante = annee != null ? annee : Year.now().getValue();
        return soldeService.etatConges(anneeCourante);
    }
}
