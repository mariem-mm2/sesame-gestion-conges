package com.universite.conges.entity;

import com.universite.conges.entity.enums.Role;
import com.universite.conges.entity.enums.StatutUtilisateur;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "enseignants")
@PrimaryKeyJoinColumn(name = "utilisateur_id")
public class Enseignant extends Utilisateur {

    @Column(nullable = false, unique = true)
    private String matricule;

    @Column(nullable = false)
    private String departement;

    @Column(nullable = false)
    private String fonction;

    @Column(nullable = false)
    private LocalDate dateRecrutement;

    public Enseignant() {
    }

    public Enseignant(String identifiant, String nom, String prenom, String email,
                      StatutUtilisateur statut, String matricule, String departement,
                      String fonction, LocalDate dateRecrutement) {
        super(identifiant, nom, prenom, email, Role.ENSEIGNANT, statut);
        this.matricule = matricule;
        this.departement = departement;
        this.fonction = fonction;
        this.dateRecrutement = dateRecrutement;
    }

    public String getMatricule() {
        return matricule;
    }

    public void setMatricule(String matricule) {
        this.matricule = matricule;
    }

    public String getDepartement() {
        return departement;
    }

    public void setDepartement(String departement) {
        this.departement = departement;
    }

    public String getFonction() {
        return fonction;
    }

    public void setFonction(String fonction) {
        this.fonction = fonction;
    }

    public LocalDate getDateRecrutement() {
        return dateRecrutement;
    }

    public void setDateRecrutement(LocalDate dateRecrutement) {
        this.dateRecrutement = dateRecrutement;
    }
}
