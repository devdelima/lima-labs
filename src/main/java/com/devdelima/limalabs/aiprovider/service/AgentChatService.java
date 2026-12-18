package com.devdelima.limalabs.agents.service;

import com.devdelima.limalabs.aiprovider.service.AiProvider;
import com.devdelima.limalabs.memory.service.MemoryService;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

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
        StringBuilder context = new StringBuilder(definition);
        if (memory.exists("empresa/identidade.md")) {
            context.append("\n\n## Contexto da empresa\n")
                    .append(memory.read("empresa/identidade.md"));
        }
        String decisions = recentDecisions();
        if (!decisions.isBlank()) {
            context.append("\n\n## Decisões recentes do CEO (aprenda com elas)\n")
                    .append(decisions);
        }
        return provider.chat(context.toString(), message);
    }

    private String recentDecisions() {
        List<String> files = memory.list("decisoes").stream()
                .sorted(Comparator.reverseOrder())
                .limit(5)
                .toList();
        StringBuilder sb = new StringBuilder();
        for (String file : files) {
            String content = memory.read(file);
            String summary = content.length() > 600 ? content.substring(0, 600) : content;
            sb.append(summary).append("\n---\n");
        }
        return sb.toString();
    }
}