package com.devdelima.limalabs.agents.service;

import com.devdelima.limalabs.approvals.service.ApprovalService;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class IdeaResearchService {

    private final AgentChatService chat;
    private final ApprovalService approvals;

    public IdeaResearchService(AgentChatService chat, ApprovalService approvals) {
        this.chat = chat;
        this.approvals = approvals;
    }

    @Async
    public void research(String focus) {
        String prompt = "Pesquise e proponha 5 ideias de negócio para a Lima Labs.";
        if (focus != null && !focus.isBlank()) {
            prompt += " Foco pedido pelo CEO: " + focus;
        }
        String ideas;
        try {
            ideas = chat.talkTo("pesquisa/mercado", prompt);
        } catch (Exception e) {
            ideas = "ERRO ao pesquisar: " + e.getMessage();
        }
        approvals.request("IDEAS", "Ideias do pesquisador de mercado",
                ideas, "pesquisa/mercado");
    }
}