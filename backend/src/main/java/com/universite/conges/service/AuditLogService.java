package com.universite.conges.service;

import com.universite.conges.dto.AuditLogResponse;
import com.universite.conges.entity.AuditLog;
import com.universite.conges.entity.Utilisateur;
import com.universite.conges.repository.AuditLogRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Async
    public void enregistrer(Utilisateur utilisateur, String action, String details, String adresseIp) {
        AuditLog log = new AuditLog(utilisateur, action, details, adresseIp);
        auditLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public Page<AuditLogResponse> getLogs(int page, int size) {
        return auditLogRepository
                .findAllByOrderByDateDesc(PageRequest.of(page, size))
                .map(this::toResponse);
    }

    private AuditLogResponse toResponse(AuditLog log) {
        String nomComplet = log.getUtilisateur() != null
                ? log.getUtilisateur().getPrenom() + " " + log.getUtilisateur().getNom()
                : "Système";
        Long userId = log.getUtilisateur() != null ? log.getUtilisateur().getId() : null;
        return new AuditLogResponse(
                log.getId(), userId, nomComplet,
                log.getAction(), log.getDetails(),
                log.getDate(), log.getAdresseIp());
    }
}
