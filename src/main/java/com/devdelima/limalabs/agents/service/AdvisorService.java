package com.devdelima.limalabs.agents.service;

import com.devdelima.limalabs.approvals.model.Approval;
import com.devdelima.limalabs.approvals.repository.ApprovalRepository;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AdvisorService {

    private final AgentChatService chat;
    private final ApprovalRepository approvals;

    public AdvisorService(AgentChatService chat, ApprovalRepository approvals) {
        this.chat = chat;
        this.approvals = approvals;
    }

    @Async
    public void summarize(UUID approvalId) {
        Approval approval = approvals.findById(approvalId)
                .orElseThrow(() -> new IllegalArgumentException("Approval not found: " + approvalId));
        String synthesis;
        try {
            synthesis = chat.talkTo("diretoria/conselheiro",
                    "Sintetize esta pauta para o CEO decidir:\n\n"
                            + "Título: " + approval.getTitle() + "\n\n"
                            + approval.getDescription());
        } catch (Exception e) {
            synthesis = "ERRO ao sintetizar: " + e.getMessage();
        }
        approvals.save(new Approval(
                "ADVISOR",
                "Síntese do conselheiro: " + approval.getTitle(),
                synthesis,
                "diretoria/conselheiro"));
    }
}