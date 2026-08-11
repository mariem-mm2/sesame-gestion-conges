package com.universite.conges.repository;

import com.universite.conges.entity.Solde;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SoldeRepository extends JpaRepository<Solde, Long> {

    Optional<Solde> findByUtilisateurIdAndAnnee(Long utilisateurId, int annee);

    List<Solde> findByUtilisateurId(Long utilisateurId);

    List<Solde> findByAnnee(int annee);

    Optional<Solde> findTopByUtilisateurIdOrderByAnneeDesc(Long utilisateurId);
}
