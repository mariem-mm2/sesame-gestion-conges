package com.universite.conges.controller;

import com.universite.conges.dto.SoldeResponse;
import com.universite.conges.service.SoldeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Year;
import java.util.List;

@RestController
@RequestMapping("/api/soldes")
public class SoldeController {

    private final SoldeService soldeService;

    public SoldeController(SoldeService soldeService) {
        this.soldeService = soldeService;
    }

    @GetMapping("/{utilisateurId}")
    public SoldeResponse getSolde(@PathVariable Long utilisateurId,
                                  @RequestParam(required = false) Integer annee) {
        int anneeCourante = annee != null ? annee : Year.now().getValue();
        return soldeService.getSolde(utilisateurId, anneeCourante);
    }

    @GetMapping("/{utilisateurId}/historique")
    public List<SoldeResponse> historique(@PathVariable Long utilisateurId) {
        return soldeService.historique(utilisateurId);
    }
}
