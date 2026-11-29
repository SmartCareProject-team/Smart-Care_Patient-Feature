package com.smartcare.doctor;

import com.smartcare.appointment.Appointment;
import com.smartcare.appointment.AppointmentRepository;
import com.smartcare.config.ConflictException;
import com.smartcare.config.NotFoundException;
import com.smartcare.consultation.Consultation;
import com.smartcare.consultation.ConsultationRepository;
import com.smartcare.consultation.RoomResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Endpoints medecin (v3) :
 * PATCH /api/doctor/appointments/{id}/status  body: { "status": "CONFIRMED" }
 * GET   /api/doctor/appointments/{id}/room    -> { "jitsiUrl": "..." }
 */
@RestController
@RequestMapping("/api/doctor/appointments")
public class DoctorAppointmentController {

    private static final String JITSI_BASE = "https://meet.jit.si/";

    // transitions autorisees : statut actuel -> statuts possibles
    private static final Map<String, Set<String>> TRANSITIONS = Map.of(
            "PENDING", Set.of("CONFIRMED", "CANCELLED"),
            "CONFIRMED", Set.of("DONE", "CANCELLED")
    );

    private final JdbcTemplate jdbc;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;

    public DoctorAppointmentController(JdbcTemplate jdbc,
                                       AppointmentRepository appointmentRepository,
                                       ConsultationRepository consultationRepository) {
        this.jdbc = jdbc;
        this.appointmentRepository = appointmentRepository;
        this.consultationRepository = consultationRepository;
    }

    public record StatusRequest(
            @NotBlank
            @Pattern(regexp = "CONFIRMED|CANCELLED|DONE",
                    message = "must be CONFIRMED, CANCELLED or DONE")
            String status) {}

    public record StatusResponse(Long id, String status) {}

    @PatchMapping("/{id}/status")
    public StatusResponse updateStatus(@PathVariable Long id,
                                       @Valid @RequestBody StatusRequest body,
                                       Authentication auth) {
        // le rendez-vous existe et appartient a CE medecin ? (auth.getName() = email)
        List<String> current = jdbc.queryForList("""
                SELECT a.status
                FROM appointments a
                JOIN doctors d ON d.id = a.doctor_id
                JOIN users u   ON u.id = d.user_id
                WHERE a.id = ? AND u.email = ?
                """, String.class, id, auth.getName());

        if (current.isEmpty()) {
            throw new NotFoundException("Appointment not found");
        }

        String from = current.get(0);
        if (!TRANSITIONS.getOrDefault(from, Set.of()).contains(body.status())) {
            throw new ConflictException("Invalid transition: " + from + " -> " + body.status());
        }

        jdbc.update("UPDATE appointments SET status = ? WHERE id = ?", body.status(), id);
        return new StatusResponse(id, body.status());
    }

    @GetMapping("/{id}/room")
    public RoomResponse room(@PathVariable Long id, Authentication auth) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT a.type, a.status
                FROM appointments a
                JOIN doctors d ON d.id = a.doctor_id
                JOIN users u   ON u.id = d.user_id
                WHERE a.id = ? AND u.email = ?
                """, id, auth.getName());

        if (rows.isEmpty()) {
            throw new NotFoundException("Appointment not found");
        }
        if (!"ONLINE".equals(rows.get(0).get("type"))) {
            throw new ConflictException("Appointment is not ONLINE");
        }
        if (!"CONFIRMED".equals(rows.get(0).get("status"))) {
            throw new ConflictException("Appointment is not CONFIRMED");
        }

        // meme salle que celle du patient (consultations.room_name)
        Consultation c = consultationRepository.findByAppointmentId(id).orElseGet(() -> {
            Appointment a = appointmentRepository.findById(id)
                    .orElseThrow(() -> new NotFoundException("Appointment not found"));
            Consultation n = new Consultation();
            n.setAppointment(a);
            n.setRoomName("smartcare-" + UUID.randomUUID());
            return consultationRepository.save(n);
        });
        if (c.getRoomName() == null) {
            c.setRoomName("smartcare-" + UUID.randomUUID());
            consultationRepository.save(c);
        }
        return new RoomResponse(JITSI_BASE + c.getRoomName());
    }
}
