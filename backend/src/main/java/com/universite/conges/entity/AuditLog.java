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

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utilisateur_id")
    private Utilisateur utilisateur;

    @Column(nullable = false, length = 200)
    private String action;

    @Column(length = 500)
    private String details;

    @Column(nullable = false)
    private LocalDateTime date;

    @Column(length = 50)
    private String adresseIp;

    public AuditLog() {
    }

    public AuditLog(Utilisateur utilisateur, String action, String details, String adresseIp) {
        this.utilisateur = utilisateur;
        this.action = action;
        this.details = details;
        this.adresseIp = adresseIp;
        this.date = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Utilisateur getUtilisateur() { return utilisateur; }
    public String getAction() { return action; }
    public String getDetails() { return details; }
    public LocalDateTime getDate() { return date; }
    public String getAdresseIp() { return adresseIp; }

    public void setId(Long id) { this.id = id; }
    public void setUtilisateur(Utilisateur utilisateur) { this.utilisateur = utilisateur; }
    public void setAction(String action) { this.action = action; }
    public void setDetails(String details) { this.details = details; }
    public void setDate(LocalDateTime date) { this.date = date; }
    public void setAdresseIp(String adresseIp) { this.adresseIp = adresseIp; }
}
