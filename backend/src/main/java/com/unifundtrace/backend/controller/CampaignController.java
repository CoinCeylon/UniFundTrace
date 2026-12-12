package com.unifundtrace.backend.controller;

import com.unifundtrace.backend.dto.ApiDtos.*;
import com.unifundtrace.backend.entity.Campaign;
import com.unifundtrace.backend.entity.CampaignStatus;
import com.unifundtrace.backend.entity.User;
import com.unifundtrace.backend.repository.CampaignRepository;
import com.unifundtrace.backend.service.CurrentUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/campaigns")
@RequiredArgsConstructor
public class CampaignController {

    private final CampaignRepository campaignRepository;
    private final CurrentUserService currentUserService;

    @GetMapping
    @Transactional(readOnly = true)
    public List<CampaignDto> listAll(@RequestParam(required = false) CampaignStatus status) {
        List<Campaign> campaigns = status != null
                ? campaignRepository.findByStatusOrderByCreatedAtDesc(status)
                : campaignRepository.findAllByOrderByCreatedAtDesc();
        return campaigns.stream().map(CampaignDto::from).toList();
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public CampaignDto getById(@PathVariable Long id) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));
        return CampaignDto.from(campaign);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('TREASURER', 'OFFICER')")
    @Transactional
    public CampaignDto create(@Valid @RequestBody CreateCampaignRequest req) {
        User user = currentUserService.requireCurrentUser();
        Campaign saved = campaignRepository.save(Campaign.builder()
                .title(req.title().trim())
                .purpose(req.purpose().trim())
                .clubName(req.clubName().trim())
                .targetAmount(req.targetAmount())
                .createdBy(user)
                .build());
        return CampaignDto.from(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TREASURER', 'OFFICER')")
    @Transactional
    public CampaignDto update(
            @PathVariable Long id,
            @Valid @RequestBody CreateCampaignRequest req) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));
        if (campaign.getStatus() != CampaignStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PENDING campaigns can be edited");
        }
        campaign.setTitle(req.title().trim());
        campaign.setPurpose(req.purpose().trim());
        campaign.setClubName(req.clubName().trim());
        campaign.setTargetAmount(req.targetAmount());
        return CampaignDto.from(campaignRepository.save(campaign));
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasRole('OFFICER')")
    @Transactional
    public CampaignDto approve(
            @PathVariable Long id,
            @RequestBody(required = false) ApproveCampaignRequest req) {
        User officer = currentUserService.requireCurrentUser();
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));
        campaign.setStatus(CampaignStatus.APPROVED);
        campaign.setApprovedBy(officer);
        if (req != null && req.approvalTxHash() != null && !req.approvalTxHash().isBlank()) {
            campaign.setApprovalTxHash(req.approvalTxHash().trim());
        }
        return CampaignDto.from(campaignRepository.save(campaign));
    }
}
