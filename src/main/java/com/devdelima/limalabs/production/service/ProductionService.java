package com.devdelima.limalabs.production.service;

import com.devdelima.limalabs.agents.service.AgentChatService;
import com.devdelima.limalabs.approvals.service.ApprovalService;
import com.devdelima.limalabs.memory.service.MemoryService;
import com.devdelima.limalabs.shared.service.ActivityService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class ProductionService {

    private static final Logger log = LoggerFactory.getLogger(ProductionService.class);
    private static final int MAX_ATTEMPTS = 3;

    private final AgentChatService chat;
    private final MemoryService memory;
    private final ApprovalService approvals;
    private final ActivityService activity;

    public ProductionService(AgentChatService chat, MemoryService memory,
                             ApprovalService approvals, ActivityService activity) {
        this.chat = chat;
        this.memory = memory;
        this.approvals = approvals;
        this.activity = activity;
    }

    @Async
    public void produce(String ideaTitle, String ideaDescription) {
        String slug = ideaTitle.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
        String base = "projetos/" + slug + "/";
        String idea = ideaTitle + "\n\n" + ideaDescription;

        try {
            String plan = stage(base + "00-plano-tecnico.md", "engenharia/hefesto",
                    "Planejando a arquitetura de " + ideaTitle,
                    "O CEO aprovou esta ideia para produção. Entregue o plano técnico "
                            + "completo do MVP:\n\n" + idea);

            String data = stage(base + "01-banco-de-dados.md", "engenharia/mnemosine-dados",
                    "Modelando o banco de dados",
                    "Modele o banco de dados deste MVP. Plano técnico:\n" + plan
                            + "\n\nIdeia:\n" + idea);

            String backend = stage(base + "02-backend.md", "engenharia/iris-backend",
                    "Escrevendo o backend",
                    "Implemente o backend deste MVP. Plano técnico:\n" + plan
                            + "\n\nModelo de dados:\n" + data);

            String frontend = stage(base + "03-frontend.md", "engenharia/helios-frontend",
                    "Escrevendo o frontend",
                    "Implemente o frontend deste MVP. Plano técnico:\n" + plan
                            + "\n\nBackend entregue:\n" + backend);

            String devops = stage(base + "04-devops.md", "engenharia/eolo-devops",
                    "Preparando Docker e CI",
                    "Entregue Docker, compose, CI e plano de deploy deste MVP:\n" + plan);

            String security = stage(base + "05-seguranca.md", "engenharia/argos-seguranca",
                    "Revisando a segurança",
                    "Revise a segurança deste MVP. Backend:\n" + backend
                            + "\n\nFrontend:\n" + frontend);

            String qa = stage(base + "06-qa.md", "engenharia/temis-qa",
                    "Julgando o pacote",
                    "Julgue o pacote completo deste MVP. Plano:\n" + plan
                            + "\n\nBackend:\n" + backend
                            + "\n\nFrontend:\n" + frontend
                            + "\n\nSegurança:\n" + security);

            activity.waiting("engenharia/hefesto",
                    "Pacote pronto, aguardando decisão do CEO");
            approvals.request("PRODUCTION",
                    "Pacote de produção pronto: " + ideaTitle,
                    "Artefatos em memory/" + base + " (" + LocalDate.now() + ")\n\n"
                            + "## Plano técnico (Hefesto)\n" + plan
                            + "\n\n## Veredito de QA (Têmis)\n" + qa,
                    "engenharia/hefesto");
        } catch (Exception e) {
            log.error("Production failed for {}", ideaTitle, e);
            activity.idle("engenharia/hefesto");
            approvals.request("PRODUCTION_ERROR",
                    "Produção interrompida: " + ideaTitle,
                    "A produção parou após " + MAX_ATTEMPTS + " tentativas numa etapa.\n"
                            + "Artefatos já gerados estão em memory/" + base + "\n"
                            + "Erro: " + e.getMessage(),
                    "engenharia/hefesto");
        }
    }

    private String stage(String path, String agent, String task, String prompt) {
        activity.working(agent, task);
        RuntimeException lastFailure = null;
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                String result = chat.talkTo(agent, prompt);
                memory.write(path, result);
                activity.idle(agent);
                log.info("Stage {} done by {} on attempt {}", path, agent, attempt);
                return result;
            } catch (RuntimeException e) {
                lastFailure = e;
                log.warn("Stage {} failed on attempt {}/{}: {}",
                        path, attempt, MAX_ATTEMPTS, e.getMessage());
                if (attempt < MAX_ATTEMPTS) {
                    activity.working(agent, task + " (tentativa " + (attempt + 1) + ")");
                    sleep(attempt * 10_000L);
                }
            }
        }
        activity.idle(agent);
        throw lastFailure;
    }

    private void sleep(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Production interrupted", e);
        }
    }
}