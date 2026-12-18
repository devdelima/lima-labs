package com.devdelima.limalabs.agents.controller;

import com.devdelima.limalabs.agents.service.AgentChatService;
import com.devdelima.limalabs.agents.service.AgentRegistry;
import com.devdelima.limalabs.agents.service.BoardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agents")
public class AgentController {

    private final AgentRegistry registry;
    private final AgentChatService chat;
    private final BoardService board;

    public AgentController(AgentRegistry registry, AgentChatService chat, BoardService board) {
        this.registry = registry;
        this.chat = chat;
        this.board = board;
    }

    @GetMapping
    public List<String> list() {
        return registry.listAgents();
    }

    @PostMapping("/chat")
    public Map<String, String> chat(@RequestBody Map<String, String> request) {
        String answer = chat.talkTo(request.get("agent"), request.get("message"));
        return Map.of("agent", request.get("agent"), "answer", answer);
    }

    @PostMapping("/board")
    public Map<String, String> board(@RequestBody Map<String, String> request) {
        board.evaluate(request.get("idea"));
        return Map.of("status", "Avaliação iniciada. O veredito cai na fila de aprovações.");
    }
}