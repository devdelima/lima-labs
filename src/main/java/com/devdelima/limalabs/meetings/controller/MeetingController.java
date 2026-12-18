package com.devdelima.limalabs.meetings.controller;

import com.devdelima.limalabs.meetings.model.Meeting;
import com.devdelima.limalabs.meetings.service.MeetingService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/meetings")
public class MeetingController {

    private final MeetingService service;

    public MeetingController(MeetingService service) {
        this.service = service;
    }

    @PostMapping
    public Meeting start(@RequestBody Map<String, Object> body) {
        String agenda = (String) body.get("agenda");
        @SuppressWarnings("unchecked")
        List<String> participants = (List<String>) body.get("participants");
        return service.start(agenda, participants);
    }

    @GetMapping("/{id}")
    public Meeting get(@PathVariable UUID id) {
        return service.get(id);
    }

    @PostMapping("/{id}/speak")
    public Meeting speak(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        return service.ceoSpeaks(id, body.get("message"));
    }

    @PostMapping("/{id}/next")
    public Meeting next(@PathVariable UUID id) {
        return service.nextSpeech(id);
    }

    @PostMapping("/{id}/end")
    public Meeting end(@PathVariable UUID id) {
        return service.end(id);
    }
}