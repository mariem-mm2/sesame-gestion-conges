package com.universite.conges.repository;

import com.universite.conges.entity.Enseignant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EnseignantRepository extends JpaRepository<Enseignant, Long> {

    Optional<Enseignant> findByMatricule(String matricule);

    List<Enseignant> findByMatriculeContainingIgnoreCase(String matricule);

    List<Enseignant> findByDepartementContainingIgnoreCase(String departement);

    List<Enseignant> findByNomContainingIgnoreCase(String nom);
}
