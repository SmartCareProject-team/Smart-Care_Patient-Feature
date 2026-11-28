package com.smartcare.consultation;

import com.smartcare.config.ConflictException;
import com.smartcare.config.ForbiddenException;
import com.smartcare.config.NotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Chat de la consultation en ligne (polling cote frontend).
 * GET  /api/consultations/{appointmentId}/messages?after=0
 * POST /api/consultations/{appointmentId}/messages   body: { "content": "..." }
 *
 * Acces : seulement le patient ou le medecin du rendez-vous,
 * et seulement si le rendez-vous est ONLINE et CONFIRMED.
 */
@RestController
@RequestMapping("/api/consultations/{appointmentId}/messages")
public class ChatController {

    private static final String SELECT_MESSAGES = """
            SELECT m.id, m.content, m.sent_at, u.role AS sender_role,
                   CASE WHEN u.role = 'DOCTOR' THEN d.first_name || ' ' || d.last_name
                        ELSE p.first_name || ' ' || p.last_name END AS sender_name
            FROM chat_messages m
            JOIN users u        ON u.id = m.sender_user_id
            LEFT JOIN doctors d  ON d.user_id = u.id
            LEFT JOIN patients p ON p.user_id = u.id
            """;

    private static final RowMapper<MessageResponse> MAPPER = (rs, i) -> new MessageResponse(
            rs.getLong("id"),
            rs.getString("sender_name"),
            rs.getString("sender_role"),
            rs.getString("content"),
            rs.getObject("sent_at", LocalDateTime.class));

    private final JdbcTemplate jdbc;

    public ChatController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record MessageRequest(@NotBlank @Size(max = 1000) String content) {}

    public record MessageResponse(Long id, String senderName, String senderRole,
                                  String content, LocalDateTime sentAt) {}

    private record Access(Long consultationId, Long userId) {}

    /** Verifie l'acces ; 404 / 403 / 409 via les exceptions partagees. */
    private Access checkAccess(Long appointmentId, String email) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT a.type, a.status, c.id AS consultation_id,
                       pu.id AS patient_user_id, pu.email AS patient_email,
                       du.id AS doctor_user_id, du.email AS doctor_email
                FROM appointments a
                JOIN patients pa  ON pa.id = a.patient_id
                JOIN users pu     ON pu.id = pa.user_id
                JOIN doctors d    ON d.id = a.doctor_id
                JOIN users du     ON du.id = d.user_id
                LEFT JOIN consultations c ON c.appointment_id = a.id
                WHERE a.id = ?
                """, appointmentId);

        if (rows.isEmpty()) {
            throw new NotFoundException("Appointment not found");
        }
        Map<String, Object> r = rows.get(0);

        Number userId;
        if (email.equals(r.get("patient_email"))) {
            userId = (Number) r.get("patient_user_id");
        } else if (email.equals(r.get("doctor_email"))) {
            userId = (Number) r.get("doctor_user_id");
        } else {
            throw new ForbiddenException("Access denied");
        }

        if (!"ONLINE".equals(r.get("type"))) {
            throw new ConflictException("Appointment is not ONLINE");
        }
        if (!"CONFIRMED".equals(r.get("status"))) {
            throw new ConflictException("Appointment is not CONFIRMED");
        }
        if (r.get("consultation_id") == null) {
            throw new NotFoundException("Consultation not started yet");
        }
        return new Access(((Number) r.get("consultation_id")).longValue(), userId.longValue());
    }

    @GetMapping
    public List<MessageResponse> list(@PathVariable Long appointmentId,
                                      @RequestParam(defaultValue = "0") long after,
                                      Authentication auth) {
        Access access = checkAccess(appointmentId, auth.getName());
        return jdbc.query(SELECT_MESSAGES + " WHERE m.consultation_id = ? AND m.id > ? ORDER BY m.id",
                MAPPER, access.consultationId(), after);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse send(@PathVariable Long appointmentId,
                                @Valid @RequestBody MessageRequest body,
                                Authentication auth) {
        Access access = checkAccess(appointmentId, auth.getName());
        Long id = jdbc.queryForObject("""
                INSERT INTO chat_messages (consultation_id, sender_user_id, content)
                VALUES (?, ?, ?)
                RETURNING id
                """, Long.class, access.consultationId(), access.userId(), body.content().trim());
        return jdbc.queryForObject(SELECT_MESSAGES + " WHERE m.id = ?", MAPPER, id);
    }
}
