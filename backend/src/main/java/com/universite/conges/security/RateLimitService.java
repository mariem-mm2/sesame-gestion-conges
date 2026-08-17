package com.universite.conges.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simple in-memory rate limiter for login attempts (per IP address).
 * Uses Bucket4j token-bucket algorithm.
 */
@Service
public class RateLimitService {

    @Value("${app.security.login.max-attempts:10}")
    private int maxAttempts;

    @Value("${app.security.login.window-minutes:1}")
    private int windowMinutes;

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    public boolean tryConsume(String key) {
        return getBucket(key).tryConsume(1);
    }

    private Bucket getBucket(String key) {
        return buckets.computeIfAbsent(key, k -> {
            Bandwidth limit = Bandwidth.builder()
                    .capacity(maxAttempts)
                    .refillIntervally(maxAttempts, Duration.ofMinutes(windowMinutes))
                    .build();
            return Bucket.builder().addLimit(limit).build();
        });
    }
}
