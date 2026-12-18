package com.devdelima.limalabs.agents.service;

import com.devdelima.limalabs.aiprovider.service.AiProvider;
import com.devdelima.limalabs.memory.service.MemoryService;
import org.springframework.stereotype.Service;

@Service
public class AgentChatService {

    private final AgentRegistry registry;
    private final MemoryService memory;
    private final AiProvider provider;

    public AgentChatService(AgentRegistry registry, MemoryService memory, AiProvider provider) {
        this.registry = registry;
        this.memory = memory;
        this.provider = provider;
    }

    public String talkTo(String agentName, String message) {
        String definition = registry.definition(agentName);
        String identity = memory.exists("empresa/identidade.md")
                ? memory.read("empresa/identidade.md")
                : "";
        String systemPrompt = definition + "\n\n## Contexto da empresa\n" + identity;
        return provider.chat(systemPrompt, message);
    }
}