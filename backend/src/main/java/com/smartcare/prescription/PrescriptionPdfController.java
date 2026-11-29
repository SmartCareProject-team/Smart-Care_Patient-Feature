package com.smartcare.prescription;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import com.smartcare.config.NotFoundException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.ByteArrayOutputStream;
import java.sql.Timestamp;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

/**
 * GET /api/patients/me/prescriptions/{id}/pdf
 * Builds the prescription as a PDF. Only the patient who owns it can download it.
 */
@RestController
@RequestMapping("/api/patients/me/prescriptions")
public class PrescriptionPdfController {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final JdbcTemplate jdbc;

    public PrescriptionPdfController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable Long id, Authentication auth) throws Exception {
        // auth.getName() = email of the logged-in patient
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT p.id, p.issued_at, p.instructions,
                       pa.first_name AS patient_first, pa.last_name AS patient_last, pa.cin,
                       d.first_name AS doctor_first, d.last_name AS doctor_last,
                       s.name AS specialty
                FROM prescriptions p
                JOIN consultations c ON c.id = p.consultation_id
                JOIN appointments a  ON a.id = c.appointment_id
                JOIN patients pa     ON pa.id = a.patient_id
                JOIN users u         ON u.id = pa.user_id
                JOIN doctors d       ON d.id = a.doctor_id
                JOIN specialties s   ON s.id = d.specialty_id
                WHERE p.id = ? AND u.email = ?
                """, id, auth.getName());

        if (rows.isEmpty()) {
            throw new NotFoundException("Prescription not found");
        }
        Map<String, Object> r = rows.get(0);

        List<Map<String, Object>> items = jdbc.queryForList("""
                SELECT medication, dosage, frequency, duration
                FROM prescription_items
                WHERE prescription_id = ?
                ORDER BY id
                """, id);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.A4, 50, 50, 50, 50);
        PdfWriter.getInstance(doc, out);
        doc.open();

        Font titleFont = new Font(Font.HELVETICA, 20, Font.BOLD);
        Font boldFont = new Font(Font.HELVETICA, 12, Font.BOLD);
        Font normalFont = new Font(Font.HELVETICA, 12, Font.NORMAL);

        Paragraph title = new Paragraph("SmartCare - Prescription", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        title.setSpacingAfter(20);
        doc.add(title);

        doc.add(new Paragraph("Date: " + formatDate(r.get("issued_at")), normalFont));
        doc.add(new Paragraph("Doctor: Dr " + r.get("doctor_first") + " " + r.get("doctor_last")
                + " (" + r.get("specialty") + ")", normalFont));
        doc.add(new Paragraph("Patient: " + r.get("patient_first") + " " + r.get("patient_last")
                + "   National ID: " + nullToDash(r.get("cin")), normalFont));

        Paragraph head = new Paragraph("Medications", boldFont);
        head.setSpacingBefore(15);
        doc.add(head);
        if (items.isEmpty()) {
            doc.add(new Paragraph("-", normalFont));
        }
        for (Map<String, Object> item : items) {
            Paragraph name = new Paragraph("- " + item.get("medication"), boldFont);
            name.setSpacingBefore(6);
            doc.add(name);
            Paragraph details = new Paragraph(
                    "Dose: " + nullToDash(item.get("dosage"))
                            + "   Frequency: " + nullToDash(item.get("frequency"))
                            + "   Duration: " + nullToDash(item.get("duration")),
                    normalFont);
            details.setIndentationLeft(15);
            doc.add(details);
        }

        Paragraph instructionsHead = new Paragraph("Instructions", boldFont);
        instructionsHead.setSpacingBefore(15);
        doc.add(instructionsHead);
        doc.add(new Paragraph(nullToDash(r.get("instructions")), normalFont));

        doc.close();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=prescription-" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(out.toByteArray());
    }

    private String formatDate(Object value) {
        if (value instanceof Timestamp ts) {
            return ts.toLocalDateTime().format(DATE_FORMAT);
        }
        return nullToDash(value);
    }

    private String nullToDash(Object o) {
        return o == null ? "-" : o.toString();
    }
}
