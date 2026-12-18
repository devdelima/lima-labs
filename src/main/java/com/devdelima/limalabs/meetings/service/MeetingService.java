package com.devdelima.limalabs.meetings.service;

import com.devdelima.limalabs.agents.service.AgentChatService;
import com.devdelima.limalabs.approvals.service.ApprovalService;
import com.devdelima.limalabs.meetings.model.Meeting;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class MeetingService {

    private static final String PRESIDENT = "diretoria/conselheiro";

    private final AgentChatService chat;
    private final ApprovalService approvals;
    private final AtaService ata;
    private final Map<UUID, Meeting> meetings = new ConcurrentHashMap<>();

    public MeetingService(AgentChatService chat, ApprovalService approvals, AtaService ata) {
        this.chat = chat;
        this.approvals = approvals;
        this.ata = ata;
    }

    public Meeting start(String agenda, List<String> participants) {
        Meeting meeting = new Meeting(agenda, participants);
        meetings.put(meeting.getId(), meeting);
        String opening = chat.talkTo(PRESIDENT,
                "Você preside esta reunião da Lima Labs. Pauta do CEO: " + agenda
                        + "\nParticipantes: " + String.join(", ", participants)
                        + "\nAbra a reunião em até 80 palavras: cumprimente, resuma a pauta "
                        + "e diga quem fala primeiro e por quê.");
        meeting.addSpeech(PRESIDENT, opening);
        return meeting;
    }

    public Meeting get(UUID id) {
        Meeting meeting = meetings.get(id);
        if (meeting == null) {
            throw new IllegalArgumentException("Meeting not found: " + id);
        }
        return meeting;
    }

    public Meeting ceoSpeaks(UUID id, String message) {
        Meeting meeting = get(id);
        meeting.addSpeech("CEO", message);
        return meeting;
    }

    public Meeting nextSpeech(UUID id) {
        Meeting meeting = get(id);
        if (!meeting.isOpen()) {
            return meeting;
        }
        String next = chooseNextSpeaker(meeting);
        String speech = chat.talkTo(next,
                "Você está numa reunião da Lima Labs. Pauta: " + meeting.getAgenda()
                        + "\n\nTranscrição até agora:\n" + meeting.transcriptText()
                        + "\nSua vez de falar. Seja direto, no máximo 120 palavras. "
                        + "Se discordar de alguém, nomeie a pessoa. "
                        + "Se o CEO fez uma pergunta, responda a ele primeiro.");
        meeting.addSpeech(next, speech);
        return meeting;
    }

    public Meeting end(UUID id) {
        Meeting meeting = get(id);
        meeting.close();
        String closing = chat.talkTo(PRESIDENT,
                "Encerre esta reunião da Lima Labs em até 80 palavras, "
                        + "resumindo o que ficou decidido.\n\nTranscrição:\n"
                        + meeting.transcriptText());
        meeting.addSpeech(PRESIDENT, closing);
        String ataText = ata.generate(meeting);
        approvals.request("ATA", "Ata de reunião: " + meeting.getAgenda(),
                ataText, PRESIDENT);
        return meeting;
    }

    private String chooseNextSpeaker(Meeting meeting) {
        List<String> candidates = meeting.getParticipants().stream()
                .filter(p -> !p.equals(PRESIDENT))
                .toList();
        if (candidates.isEmpty()) {
            return PRESIDENT;
        }
        String lastSpeaker = meeting.getTranscript().isEmpty()
                ? "" : meeting.getTranscript().getLast().speaker();
        try {
            String choice = chat.talkTo(PRESIDENT,
                    "Você preside a reunião. Escolha quem fala agora entre: "
                            + String.join(", ", candidates)
                            + "\nÚltimo a falar: " + lastSpeaker
                            + "\nTranscrição:\n" + meeting.transcriptText()
                            + "\nResponda APENAS com o identificador exato do escolhido, nada mais.");
            String chosen = choice.trim();
            if (candidates.contains(chosen) && !chosen.equals(lastSpeaker)) {
                return chosen;
            }
        } catch (Exception ignored) {
        }
        return candidates.stream()
                .filter(c -> !c.equals(lastSpeaker))
                .findFirst()
                .orElse(candidates.getFirst());
    }
}