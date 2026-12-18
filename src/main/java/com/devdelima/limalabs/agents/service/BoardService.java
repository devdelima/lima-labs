package com.devdelima.limalabs.agents.service;

import com.devdelima.limalabs.approvals.service.ApprovalService;
import com.devdelima.limalabs.shared.service.ActivityService;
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
    private final ActivityService activity;

    public BoardService(AgentChatService chat,
                        ApprovalService approvals,
                        ActivityService activity) {
        this.chat = chat;
        this.approvals = approvals;
        this.activity = activity;
    }

    @Async
    public synchronized void evaluate(String idea) {
        String title = firstLine(idea);
        Map<String, String> verdicts = new LinkedHashMap<>();
        for (String member : BOARD) {
            String verdict;
            activity.working(member, "Julgando: " + title);
            try {
                verdict = chat.talkTo(member,
                        "Avalie esta ideia de negócio para a Lima Labs:\n\n" + idea);
            } catch (Exception e) {
                verdict = "ERRO ao consultar: " + e.getMessage();
            } finally {
                activity.idle(member);
            }
            verdicts.put(member, verdict);
            pause();
        }
        StringBuilder report = new StringBuilder("Ideia avaliada:\n").append(idea).append("\n\n");
        verdicts.forEach((member, verdict) ->
                report.append("## ").append(member).append("\n").append(verdict).append("\n\n"));
        approvals.request("IDEA", "Veredito da banca: " + title,
                report.toString(), "pesquisa/banca");
        activity.waiting("diretoria/conselheiro",
                "Veredito aguardando o CEO: " + title);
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
        line = line.replaceFirst("(?i)^IDEIA\\s+\\d+\\s*[—\\-:]?\\s*", "").trim();
        return line.length() > 80 ? line.substring(0, 80) : line;
    }
}