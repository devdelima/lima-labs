package com.devdelima.limalabs.agents.controller;

import com.devdelima.limalabs.agents.service.AdvisorService;
import com.devdelima.limalabs.agents.service.AgentChatService;
import com.devdelima.limalabs.agents.service.AgentRegistry;
import com.devdelima.limalabs.agents.service.BoardService;
import com.devdelima.limalabs.agents.service.IdeaResearchService;
import com.devdelima.limalabs.orchestration.service.IdeaPipelineService;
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
@RequestMapping("/api/agents")
public class AgentController {

    private final AgentRegistry registry;
    private final AgentChatService chat;
    private final BoardService board;
    private final IdeaResearchService research;
    private final IdeaPipelineService pipeline;
    private final AdvisorService advisor;

    public AgentController(AgentRegistry registry, AgentChatService chat,
                           BoardService board, IdeaResearchService research,
                           IdeaPipelineService pipeline, AdvisorService advisor) {
        this.registry = registry;
        this.chat = chat;
        this.board = board;
        this.research = research;
        this.pipeline = pipeline;
        this.advisor = advisor;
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

    @PostMapping("/research")
    public Map<String, String> research(@RequestBody(required = false) Map<String, String> request) {
        String focus = request == null ? null : request.get("focus");
        research.research(focus);
        return Map.of("status", "Pesquisa iniciada. As ideias caem na fila de aprovações.");
    }

    @PostMapping("/pipeline")
    public Map<String, String> pipeline(@RequestBody(required = false) Map<String, String> request) {
        String focus = request == null ? null : request.get("focus");
        pipeline.run(focus);
        return Map.of("status", "Pipeline iniciado: pesquisador propõe, banca julga a primeira ideia, veredito na fila.");
    }

    @PostMapping("/advisor/{approvalId}")
    public Map<String, String> advisor(@PathVariable UUID approvalId) {
        advisor.summarize(approvalId);
        return Map.of("status", "Conselheiro sintetizando. A síntese cai na fila de aprovações.");
    }
}