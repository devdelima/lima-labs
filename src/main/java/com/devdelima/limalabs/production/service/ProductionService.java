package com.devdelima.limalabs.production.service;

import com.devdelima.limalabs.agents.service.AgentChatService;
import com.devdelima.limalabs.approvals.service.ApprovalService;
import com.devdelima.limalabs.memory.service.MemoryService;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class ProductionService {

    private final AgentChatService chat;
    private final MemoryService memory;
    private final ApprovalService approvals;

    public ProductionService(AgentChatService chat, MemoryService memory,
                             ApprovalService approvals) {
        this.chat = chat;
        this.memory = memory;
        this.approvals = approvals;
    }

    @Async
    public void produce(String ideaTitle, String ideaDescription) {
        String slug = ideaTitle.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
        String base = "projetos/" + slug + "/";
        String idea = ideaTitle + "\n\n" + ideaDescription;

        String plan = chat.talkTo("engenharia/hefesto",
                "O CEO aprovou esta ideia para produção. Entregue o plano técnico "
                        + "completo do MVP:\n\n" + idea);
        memory.write(base + "00-plano-tecnico.md", plan);

        String data = chat.talkTo("engenharia/mnemosine-dados",
                "Modele o banco de dados deste MVP. Plano técnico:\n" + plan
                        + "\n\nIdeia:\n" + idea);
        memory.write(base + "01-banco-de-dados.md", data);

        String backend = chat.talkTo("engenharia/iris-backend",
                "Implemente o backend deste MVP. Plano técnico:\n" + plan
                        + "\n\nModelo de dados:\n" + data);
        memory.write(base + "02-backend.md", backend);

        String frontend = chat.talkTo("engenharia/helios-frontend",
                "Implemente o frontend deste MVP. Plano técnico:\n" + plan
                        + "\n\nBackend entregue:\n" + backend);
        memory.write(base + "03-frontend.md", frontend);

        String devops = chat.talkTo("engenharia/eolo-devops",
                "Entregue Docker, compose, CI e plano de deploy deste MVP:\n" + plan);
        memory.write(base + "04-devops.md", devops);

        String security = chat.talkTo("engenharia/argos-seguranca",
                "Revise a segurança deste MVP. Backend:\n" + backend
                        + "\n\nFrontend:\n" + frontend);
        memory.write(base + "05-seguranca.md", security);

        String qa = chat.talkTo("engenharia/temis-qa",
                "Julgue o pacote completo deste MVP. Plano:\n" + plan
                        + "\n\nBackend:\n" + backend
                        + "\n\nFrontend:\n" + frontend
                        + "\n\nSegurança:\n" + security);
        memory.write(base + "06-qa.md", qa);

        approvals.request("PRODUCTION",
                "Pacote de produção pronto: " + ideaTitle,
                "Artefatos em memory/" + base + " (" + LocalDate.now() + ")\n\n"
                        + "## Plano técnico (Hefesto)\n" + plan
                        + "\n\n## Veredito de QA (Têmis)\n" + qa,
                "engenharia/hefesto");
    }
}