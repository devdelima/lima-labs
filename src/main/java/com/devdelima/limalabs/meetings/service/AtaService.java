package com.devdelima.limalabs.meetings.service;

import com.devdelima.limalabs.agents.service.AgentChatService;
import com.devdelima.limalabs.meetings.model.Meeting;
import com.devdelima.limalabs.memory.service.MemoryService;
import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.io.FileOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class AtaService {

    private static final AtomicInteger SEQUENCE = new AtomicInteger(0);
    private static final String PRESIDENT = "diretoria/conselheiro";

    private final AgentChatService chat;
    private final MemoryService memory;

    public AtaService(AgentChatService chat, MemoryService memory) {
        this.chat = chat;
        this.memory = memory;
    }

    public String generate(Meeting meeting) {
        int number = SEQUENCE.incrementAndGet();
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
        String body = chat.talkTo(PRESIDENT,
                "Gere a ata oficial desta reunião da Lima Labs, exatamente nesta estrutura:\n"
                        + "1. ABERTURA (3 linhas)\n"
                        + "2. DELIBERAÇÕES (por tema, quem defendeu o quê, discordâncias nomeadas)\n"
                        + "3. DECISÕES (lista numerada)\n"
                        + "4. PENDÊNCIAS E RESPONSÁVEIS (tarefa — responsável — prazo)\n"
                        + "5. PRÓXIMA REUNIÃO (pauta sugerida)\n\n"
                        + "Pauta: " + meeting.getAgenda()
                        + "\nParticipantes: " + String.join(", ", meeting.getParticipants())
                        + "\n\nTranscrição completa:\n" + meeting.transcriptText());
        String ata = """
                LIMA LABS — ATA DE REUNIÃO Nº %03d
                Data: %s
                Pauta: %s
                Participantes: %s
                Presidente da sessão: Atlas (Assessor-chefe)

                %s

                Assinaturas:
                Daniel de Lima — CEO
                Atlas — Assessor-chefe

                Documento gerado automaticamente pela Lima Labs.
                """.formatted(number, date, meeting.getAgenda(),
                String.join(", ", meeting.getParticipants()), body);
        String base = "atas/ata-%03d-%s".formatted(number, LocalDate.now());
        memory.write(base + ".md", ata);
        memory.write(base + "-transcricao.md", meeting.transcriptText());
        writePdf(base + ".pdf", ata);
        return ata;
    }

    private void writePdf(String relativePath, String content) {
        try {
            Path target = Path.of("memory").resolve(relativePath).toAbsolutePath();
            Files.createDirectories(target.getParent());
            Document document = new Document();
            PdfWriter.getInstance(document, new FileOutputStream(target.toFile()));
            document.open();
            Font title = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16);
            Font body = FontFactory.getFont(FontFactory.HELVETICA, 11);
            String[] lines = content.split("\n");
            document.add(new Paragraph(lines[0], title));
            for (int i = 1; i < lines.length; i++) {
                document.add(new Paragraph(lines[i], body));
            }
            document.close();
        } catch (Exception e) {
            throw new IllegalStateException("Failed to write ata PDF", e);
        }
    }
}