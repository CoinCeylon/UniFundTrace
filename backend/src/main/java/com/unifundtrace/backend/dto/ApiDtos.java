package com.unifundtrace.backend.dto;

import com.unifundtrace.backend.entity.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class ApiDtos {

    private ApiDtos() {
    }

    public record RegisterRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6) String password,
            @NotNull Role role,
            String clubName,
            String walletAddress,
            String officerCode) {
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {
    }

    public record UserDto(
            Long id,
            String name,
            String email,
            Role role,
            String clubName,
            String walletAddress) {
        public static UserDto from(User u) {
            return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.getClubName(), u.getWalletAddress());
        }
    }

    public record AuthResponse(String token, UserDto user) {
    }

    public record CreateCampaignRequest(
            @NotBlank String title,
            @NotBlank String purpose,
            @NotBlank String clubName,
            @NotNull @Positive BigDecimal targetAmount) {
    }

    public record ApproveCampaignRequest(String approvalTxHash) {
    }

    public record CampaignDto(
            Long id,
            String title,
            String purpose,
            String clubName,
            BigDecimal targetAmount,
            BigDecimal collectedAmount,
            BigDecimal spentAmount,
            CampaignStatus status,
            String approvalTxHash,
            String createdByName,
            String approvedByName,
            Instant createdAt) {
        public static CampaignDto from(Campaign c) {
            return new CampaignDto(
                    c.getId(),
                    c.getTitle(),
                    c.getPurpose(),
                    c.getClubName(),
                    c.getTargetAmount(),
                    c.getCollectedAmount(),
                    c.getSpentAmount(),
                    c.getStatus(),
                    c.getApprovalTxHash(),
                    c.getCreatedBy() != null ? c.getCreatedBy().getName() : null,
                    c.getApprovedBy() != null ? c.getApprovedBy().getName() : null,
                    c.getCreatedAt());
        }
    }

    public record CreateDonationRequest(
            @NotNull Long campaignId,
            @NotBlank String donorName,
            String donorContact,
            @NotNull @Positive BigDecimal amount) {
    }

    public record DonationDto(
            Long id,
            Long campaignId,
            String campaignTitle,
            String collectorName,
            String donorName,
            BigDecimal amount,
            String trackingCode,
            String privacyCommitment,
            Boolean donorConfirmed,
            Long batchId,
            Instant createdAt) {
        public static DonationDto from(Donation d) {
            return new DonationDto(
                    d.getId(),
                    d.getCampaign().getId(),
                    d.getCampaign().getTitle(),
                    d.getCollector().getName(),
                    d.getDonorName(),
                    d.getAmount(),
                    d.getTrackingCode(),
                    d.getPrivacyCommitment(),
                    d.getDonorConfirmed(),
                    d.getBatch() != null ? d.getBatch().getId() : null,
                    d.getCreatedAt());
        }
    }

    public record CreateBatchRequest(
            @NotNull Long campaignId,
            String cardanoTxHash,
            String bankSlipUrl) {
    }

    public record AttachTxRequest(@NotBlank String cardanoTxHash) {
    }

    public record BatchDto(
            Long id,
            Long campaignId,
            String treasurerName,
            BigDecimal totalAmount,
            Integer donationCount,
            String batchHash,
            String cardanoTxHash,
            String bankSlipUrl,
            Instant verifiedAt) {
        public static BatchDto from(CollectionBatch b) {
            return new BatchDto(
                    b.getId(),
                    b.getCampaign().getId(),
                    b.getTreasurer().getName(),
                    b.getTotalAmount(),
                    b.getDonationCount(),
                    b.getBatchHash(),
                    b.getCardanoTxHash(),
                    b.getBankSlipUrl(),
                    b.getVerifiedAt());
        }
    }

    public record CreateExpenseRequest(
            @NotNull Long campaignId,
            @NotNull @Positive BigDecimal amount,
            @NotBlank String description,
            String billUrl,
            String billHash) {
    }

    public record ApproveExpenseRequest(String cardanoTxHash) {
    }

    public record ExpenseDto(
            Long id,
            Long campaignId,
            BigDecimal amount,
            String description,
            String billUrl,
            String billHash,
            String cardanoTxHash,
            Boolean approved,
            String submittedByName,
            String approvedByName,
            Instant createdAt,
            Instant approvedAt) {
        public static ExpenseDto from(Expense e) {
            return new ExpenseDto(
                    e.getId(),
                    e.getCampaign().getId(),
                    e.getAmount(),
                    e.getDescription(),
                    e.getBillUrl(),
                    e.getBillHash(),
                    e.getCardanoTxHash(),
                    e.getApproved(),
                    e.getSubmittedBy() != null ? e.getSubmittedBy().getName() : null,
                    e.getApprovedBy() != null ? e.getApprovedBy().getName() : null,
                    e.getCreatedAt(),
                    e.getApprovedAt());
        }
    }

    public record PublicTrackingDto(
            String trackingCode,
            BigDecimal yourContribution,
            Boolean donorConfirmed,
            String privacyCommitment,
            String batchCardanoTxHash,
            CampaignDto campaign,
            List<ExpenseDto> approvedExpenses) {
    }
}
