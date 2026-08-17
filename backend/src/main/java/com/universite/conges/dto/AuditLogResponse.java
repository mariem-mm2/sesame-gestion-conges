package com.universite.conges.dto;

import java.time.LocalDateTime;

public record AuditLogResponse(
        Long id,
        Long utilisateurId,
        String utilisateurNom,
        String action,
        String details,
        LocalDateTime date,
        String adresseIp
) {}
