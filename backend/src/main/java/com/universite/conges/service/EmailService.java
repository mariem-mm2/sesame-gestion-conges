package com.universite.conges.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${app.mail.from:noreply@universite-sesame.fr}")
    private String from;

    @Value("${app.mail.enabled:true}")
    private boolean enabled;

    public EmailService(JavaMailSender mailSender, TemplateEngine templateEngine) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
    }

    /**
     * Sends an HTML email asynchronously using a Thymeleaf template.
     *
     * @param to           recipient email address
     * @param subject      email subject
     * @param templateName template path relative to /templates/email/ (without .html)
     * @param variables    template context variables
     */
    @Async
    public void envoyerEmail(String to, String subject, String templateName, Map<String, Object> variables) {
        if (!enabled) {
            log.info("[EMAIL DÉSACTIVÉ] À: {} | Sujet: {} | Template: {}", to, subject, templateName);
            return;
        }
        try {
            Context context = new Context();
            context.setVariables(variables);
            String html = templateEngine.process("email/" + templateName, context);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);

            mailSender.send(message);
            log.info("[EMAIL] Envoyé à {} — {}", to, subject);
        } catch (Exception ex) {
            log.error("[EMAIL] Échec d'envoi à {} — {} : {}", to, subject, ex.getMessage());
        }
    }
}
