package com.universite.conges.repository;

import com.universite.conges.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByToken(String token);

    /** Supprime les anciens tokens non utilisés du même utilisateur */
    @Modifying
    @Query("DELETE FROM PasswordResetToken t WHERE t.utilisateur.id = :utilisateurId AND t.utilise = false")
    void deleteByUtilisateurId(Long utilisateurId);
}
