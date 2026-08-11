package com.universite.conges.repository;

import com.universite.conges.entity.Utilisateur;
import com.universite.conges.entity.enums.Role;
import com.universite.conges.entity.enums.StatutUtilisateur;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {

    Optional<Utilisateur> findByIdentifiant(String identifiant);

    Optional<Utilisateur> findByEmail(String email);

    List<Utilisateur> findByRole(Role role);

    List<Utilisateur> findByNomContainingIgnoreCase(String nom);

    List<Utilisateur> findByRoleAndStatut(Role role, StatutUtilisateur statut);
}
