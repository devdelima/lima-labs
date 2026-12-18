package com.devdelima.limalabs.agents.service;

import com.devdelima.limalabs.aiprovider.service.AiProvider;
import com.devdelima.limalabs.memory.service.MemoryService;
import com.devdelima.limalabs.orchestration.service.IdeaPipelineService;
import com.devdelima.limalabs.production.service.ProductionService;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AgentChatService {

    private final AgentRegistry registry;
    private final AiProvider ai;
    private final MemoryService memory;
    private final IdeaPipelineService pipeline;
    private final ProductionService production;

    public AgentChatService(AgentRegistry registry, AiProvider ai, MemoryService memory,
                            @Lazy IdeaPipelineService pipeline,
                            @Lazy ProductionService production) {
        this.registry = registry;
        this.ai = ai;
        this.memory = memory;
        this.pipeline = pipeline;
        this.production = production;
    }

    public String talkTo(String agent, String message) {
        String action = executeIfCommand(message);
        if (action != null) {
            return action;
        }
        String definition = registry.definition(agent);
        StringBuilder context = new StringBuilder(definition);
        if (memory.exists("empresa/identidade.md")) {
            context.append("\n\n## Empresa\n")
                    .append(memory.read("empresa/identidade.md"));
        }
        List<String> decisions = memory.list("decisoes");
        if (!decisions.isEmpty()) {
            context.append("\n\n## Decisões recentes do CEO\n");
            decisions.stream()
                    .skip(Math.max(0, decisions.size() - 5))
                    .forEach(file -> context.append(memory.read(file)).append("\n"));
        }
        context.append("\n\n## Regra absoluta\n")
                .append("Você NÃO executa ações por conta própria nesta conversa. ")
                .append("Nunca diga que solicitou, disparou ou agendou algo. ")
                .append("Se o CEO pedir uma ação, oriente o comando exato: ")
                .append("'pesquisar ideias' dispara o pipeline, ")
                .append("'produzir: título | descrição' inicia a produção.");
        return ai.chat(context.toString(), message);
    }

    private String executeIfCommand(String message) {
        String text = message.toLowerCase();
        if (text.contains("pesquisar ideias")
                || text.contains("pesquise ideias")
                || text.contains("avaliar com a banca")
                || text.contains("disparar pipeline")) {
            pipeline.run(null);
            return "Pipeline disparado de verdade, CEO. A Vega está pesquisando "
                    + "cinco ideias e a banca julga a primeira em seguida. "
                    + "As ideias e o veredito caem na sua fila de aprovações "
                    + "em alguns minutos — confira na Mesa do CEO.";
        }
        if (text.startsWith("produzir:")) {
            String payload = message.substring("produzir:".length()).trim();
            String[] parts = payload.split("\\|", 2);
            String title = parts[0].trim();
            String description = parts.length > 1 ? parts[1].trim() : title;
            production.produce(title, description);
            return "Produção iniciada de verdade, CEO: " + title + ". "
                    + "Hefesto planeja, o time produz, Têmis julga. "
                    + "Artefatos nascem em memory/projetos/ e o pacote final "
                    + "cai na sua fila de aprovações.";
        }
        return null;
    }
}