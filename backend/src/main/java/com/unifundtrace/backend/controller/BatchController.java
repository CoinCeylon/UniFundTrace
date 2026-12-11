package com.unifundtrace.backend.controller;

import com.unifundtrace.backend.dto.ApiDtos.*;
import com.unifundtrace.backend.entity.Campaign;
import com.unifundtrace.backend.entity.CollectionBatch;
import com.unifundtrace.backend.entity.Donation;
import com.unifundtrace.backend.entity.User;
import com.unifundtrace.backend.repository.CampaignRepository;
import com.unifundtrace.backend.repository.CollectionBatchRepository;
import com.unifundtrace.backend.repository.DonationRepository;
import com.unifundtrace.backend.service.CurrentUserService;
import com.unifundtrace.backend.util.HashUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/batches")
@RequiredArgsConstructor
public class BatchController {

    private final CollectionBatchRepository batchRepository;
    private final DonationRepository donationRepository;
    private final CampaignRepository campaignRepository;
    private final CurrentUserService currentUserService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('TREASURER')")
    @Transactional
    public BatchDto createBatch(@Valid @RequestBody CreateBatchRequest req) {
        User treasurer = currentUserService.requireCurrentUser();
        Campaign campaign = campaignRepository.findById(req.campaignId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));

        List<Donation> unbatched = donationRepository.findByCampaignIdAndBatchIsNullOrderByCreatedAtAsc(campaign.getId());
        if (unbatched.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No unverified donations to batch");
        }

        BigDecimal totalAmount = unbatched.stream()
                .map(Donation::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        String payload = campaign.getId() + "|" + totalAmount.toPlainString() + "|"
                + unbatched.stream().map(Donation::getPrivacyCommitment).collect(Collectors.joining(","));
        String batchHash = HashUtil.sha256Hex(payload);

        CollectionBatch saved = batchRepository.save(CollectionBatch.builder()
                .campaign(campaign)
                .treasurer(treasurer)
                .totalAmount(totalAmount)
                .donationCount(unbatched.size())
                .batchHash(batchHash)
                .cardanoTxHash(req.cardanoTxHash())
                .bankSlipUrl(req.bankSlipUrl())
                .build());

        for (Donation donation : unbatched) {
            donation.setBatch(saved);
        }
        donationRepository.saveAll(unbatched);

        return BatchDto.from(saved);
    }

    @GetMapping("/campaign/{campaignId}")
    @PreAuthorize("hasAnyRole('TREASURER', 'OFFICER')")
    @Transactional(readOnly = true)
    public List<BatchDto> listByCampaign(@PathVariable Long campaignId) {
        return batchRepository.findByCampaignIdOrderByVerifiedAtDesc(campaignId)
                .stream()
                .map(BatchDto::from)
                .toList();
    }

    @PatchMapping("/{id}/tx")
    @PreAuthorize("hasRole('TREASURER')")
    @Transactional
    public BatchDto attachTx(@PathVariable Long id, @Valid @RequestBody AttachTxRequest req) {
        CollectionBatch batch = batchRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Batch not found"));
        if (batch.getCardanoTxHash() != null && !batch.getCardanoTxHash().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Batch already recorded on Cardano");
        }
        batch.setCardanoTxHash(req.cardanoTxHash().trim());
        return BatchDto.from(batchRepository.save(batch));
    }
}
