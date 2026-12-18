package com.devdelima.limalabs.meetings.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class Meeting {

    public record Speech(String speaker, String text, Instant at) {}

    private final UUID id = UUID.randomUUID();
    private final String agenda;
    private final List<String> participants;
    private final List<Speech> transcript = new ArrayList<>();
    private final Instant startedAt = Instant.now();
    private boolean open = true;

    public Meeting(String agenda, List<String> participants) {
        this.agenda = agenda;
        this.participants = participants;
    }

    public UUID getId() { return id; }
    public String getAgenda() { return agenda; }
    public List<String> getParticipants() { return participants; }
    public List<Speech> getTranscript() { return transcript; }
    public Instant getStartedAt() { return startedAt; }
    public boolean isOpen() { return open; }
    public void close() { this.open = false; }

    public void addSpeech(String speaker, String text) {
        transcript.add(new Speech(speaker, text, Instant.now()));
    }

    public String transcriptText() {
        StringBuilder sb = new StringBuilder();
        for (Speech s : transcript) {
            sb.append(s.speaker()).append(": ").append(s.text()).append("\n\n");
        }
        return sb.toString();
    }
}