package com.devdelima.limalabs.orchestration.service;

import com.devdelima.limalabs.agents.service.AgentChatService;
import com.devdelima.limalabs.agents.service.BoardService;
import com.devdelima.limalabs.approvals.service.ApprovalService;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class IdeaPipelineService {

    private final AgentChatService chat;
    private final BoardService board;
    private final ApprovalService approvals;

    public IdeaPipelineService(AgentChatService chat, BoardService board,
                               ApprovalService approvals) {
        this.chat = chat;
        this.board = board;
        this.approvals = approvals;
    }

    @Async
    public void run(String focus) {
        String prompt = "Pesquise e proponha 5 ideias de negócio para a Lima Labs.";
        if (focus != null && !focus.isBlank()) {
            prompt += " Foco pedido pelo CEO: " + focus;
        }
        String ideas;
        try {
            ideas = chat.talkTo("pesquisa/mercado", prompt);
        } catch (Exception e) {
            approvals.request("IDEAS", "Pesquisa falhou",
                    "ERRO ao pesquisar: " + e.getMessage(), "pesquisa/mercado");
            return;
        }
        approvals.request("IDEAS", "Ideias do pesquisador de mercado",
                ideas, "pesquisa/mercado");
        String firstIdea = extractFirstIdea(ideas);
        board.evaluate(firstIdea);
    }

    private String extractFirstIdea(String ideas) {
        int start = ideas.indexOf("IDEIA 1");
        int end = ideas.indexOf("IDEIA 2");
        if (start < 0) {
            return ideas;
        }
        return end > start ? ideas.substring(start, end).trim() : ideas.substring(start).trim();
    }
}