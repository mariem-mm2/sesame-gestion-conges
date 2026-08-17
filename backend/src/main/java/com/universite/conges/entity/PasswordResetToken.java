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
@Table(name = "password_reset_tokens")
public class PasswordResetToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String token;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "utilisateur_id", nullable = false)
    private Utilisateur utilisateur;

    @Column(nullable = false)
    private LocalDateTime expiration;

    @Column(nullable = false)
    private boolean utilise = false;

    public PasswordResetToken() {}

    public PasswordResetToken(String token, Utilisateur utilisateur, LocalDateTime expiration) {
        this.token = token;
        this.utilisateur = utilisateur;
        this.expiration = expiration;
    }

    public boolean estExpire() {
        return LocalDateTime.now().isAfter(expiration) || utilise;
    }

    public Long getId() { return id; }
    public String getToken() { return token; }
    public Utilisateur getUtilisateur() { return utilisateur; }
    public LocalDateTime getExpiration() { return expiration; }
    public boolean isUtilise() { return utilise; }
    public void setUtilise(boolean utilise) { this.utilise = utilise; }
}
