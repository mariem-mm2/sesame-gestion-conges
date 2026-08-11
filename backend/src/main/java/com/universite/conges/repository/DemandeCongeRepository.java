package com.universite.conges.repository;

import com.universite.conges.entity.DemandeConge;
import com.universite.conges.entity.enums.StatutDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDate;
import java.util.List;

public interface DemandeCongeRepository extends JpaRepository<DemandeConge, Long>,
        JpaSpecificationExecutor<DemandeConge> {

    List<DemandeConge> findByUtilisateurId(Long utilisateurId);

    List<DemandeConge> findByUtilisateurIdAndStatut(Long utilisateurId, StatutDemande statut);

    List<DemandeConge> findByStatut(StatutDemande statut);

    List<DemandeConge> findByDateDebutBetween(LocalDate debut, LocalDate fin);

    long countByStatut(StatutDemande statut);
}
