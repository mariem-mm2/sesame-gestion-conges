package com.universite.conges.repository;

import com.universite.conges.entity.Personnel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PersonnelRepository extends JpaRepository<Personnel, Long> {

    Optional<Personnel> findByMatricule(String matricule);

    List<Personnel> findByMatriculeContainingIgnoreCase(String matricule);

    List<Personnel> findByDepartementContainingIgnoreCase(String departement);

    List<Personnel> findByNomContainingIgnoreCase(String nom);
}
