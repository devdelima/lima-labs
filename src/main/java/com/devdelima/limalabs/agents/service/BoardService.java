package com.devdelima.limalabs.agents.service;

import com.devdelima.limalabs.approvals.service.ApprovalService;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class BoardService {

    private static final List<String> BOARD = List.of(
            "pesquisa/banca/cliente-cetico",
            "pesquisa/banca/financeiro",
            "pesquisa/banca/tecnico",
            "pesquisa/banca/concorrente",
            "pesquisa/banca/mercado",
            "pesquisa/banca/vendas",
            "pesquisa/banca/risco",
            "pesquisa/banca/produto",
            "pesquisa/banca/operacao",
            "pesquisa/banca/visionario"
    );

    private final AgentChatService chat;
    private final ApprovalService approvals;

    public BoardService(AgentChatService chat, ApprovalService approvals) {
        this.chat = chat;
        this.approvals = approvals;
    }

    @Async
    public void evaluate(String idea) {
        Map<String, String> verdicts = new LinkedHashMap<>();
        for (String member : BOARD) {
            String verdict;
            try {
                verdict = chat.talkTo(member,
                        "Avalie esta ideia de negócio para a Lima Labs:\n\n" + idea);
            } catch (Exception e) {
                verdict = "ERRO ao consultar: " + e.getMessage();
            }
            verdicts.put(member, verdict);
            pause();
        }
        StringBuilder report = new StringBuilder("Ideia avaliada:\n").append(idea).append("\n\n");
        verdicts.forEach((member, verdict) ->
                report.append("## ").append(member).append("\n").append(verdict).append("\n\n"));
        approvals.request("IDEA", "Veredito da banca: " + firstLine(idea),
                report.toString(), "pesquisa/banca");
    }

    private void pause() {
        try {
            Thread.sleep(4000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private String firstLine(String idea) {
        String line = idea.lines().findFirst().orElse("ideia sem título");
        return line.length() > 80 ? line.substring(0, 80) : line;
    }
}