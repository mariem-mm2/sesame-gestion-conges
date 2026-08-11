package com.universite.conges.repository;

import com.universite.conges.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUtilisateurIdOrderByDateDesc(Long utilisateurId);

    List<Notification> findByUtilisateurIdAndStatutLectureFalse(Long utilisateurId);

    long countByUtilisateurIdAndStatutLectureFalse(Long utilisateurId);
}
