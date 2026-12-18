package com.devdelima.limalabs.agents.controller;

import com.devdelima.limalabs.agents.service.AgentChatService;
import com.devdelima.limalabs.agents.service.AgentRegistry;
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

    public AgentController(AgentRegistry registry, AgentChatService chat) {
        this.registry = registry;
        this.chat = chat;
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
}