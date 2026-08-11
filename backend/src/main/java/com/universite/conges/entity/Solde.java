package com.universite.conges.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "soldes")
public class Solde {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "utilisateur_id", nullable = false)
    private Utilisateur utilisateur;

    @Column(nullable = false)
    private int annee;

    @Column(nullable = false)
    private int droitAnnuel;

    @Column(nullable = false)
    private int reliquat;

    @Column(nullable = false)
    private int congesConsommes;

    @Column(nullable = false)
    private int soldeDisponible;

    public Solde() {
    }

    public Solde(Utilisateur utilisateur, int annee, int droitAnnuel, int reliquat,
                 int congesConsommes, int soldeDisponible) {
        this.utilisateur = utilisateur;
        this.annee = annee;
        this.droitAnnuel = droitAnnuel;
        this.reliquat = reliquat;
        this.congesConsommes = congesConsommes;
        this.soldeDisponible = soldeDisponible;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Utilisateur getUtilisateur() {
        return utilisateur;
    }

    public void setUtilisateur(Utilisateur utilisateur) {
        this.utilisateur = utilisateur;
    }

    public int getAnnee() {
        return annee;
    }

    public void setAnnee(int annee) {
        this.annee = annee;
    }

    public int getDroitAnnuel() {
        return droitAnnuel;
    }

    public void setDroitAnnuel(int droitAnnuel) {
        this.droitAnnuel = droitAnnuel;
    }

    public int getReliquat() {
        return reliquat;
    }

    public void setReliquat(int reliquat) {
        this.reliquat = reliquat;
    }

    public int getCongesConsommes() {
        return congesConsommes;
    }

    public void setCongesConsommes(int congesConsommes) {
        this.congesConsommes = congesConsommes;
    }

    public int getSoldeDisponible() {
        return soldeDisponible;
    }

    public void setSoldeDisponible(int soldeDisponible) {
        this.soldeDisponible = soldeDisponible;
    }
}
