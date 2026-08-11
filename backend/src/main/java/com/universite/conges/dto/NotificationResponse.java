package com.universite.conges.dto;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        String type,
        String message,
        LocalDateTime date,
        boolean statutLecture
) {
}
