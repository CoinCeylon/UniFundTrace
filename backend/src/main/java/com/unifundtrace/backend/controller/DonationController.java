package com.unifundtrace.backend.controller;

import com.unifundtrace.backend.dto.ApiDtos.*;
import com.unifundtrace.backend.entity.Campaign;
import com.unifundtrace.backend.entity.CampaignStatus;
import com.unifundtrace.backend.entity.Donation;
import com.unifundtrace.backend.entity.User;
import com.unifundtrace.backend.repository.CampaignRepository;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
public class DonationController {

    private final DonationRepository donationRepository;
    private final CampaignRepository campaignRepository;
    private final CurrentUserService currentUserService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('VOLUNTEER', 'TREASURER')")
    @Transactional
    public DonationDto recordDonation(@Valid @RequestBody CreateDonationRequest req) {
        User collector = currentUserService.requireCurrentUser();
        Campaign campaign = campaignRepository.findById(req.campaignId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));
        if (campaign.getStatus() != CampaignStatus.APPROVED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Campaign must be APPROVED before collecting");
        }

        String trackingCode = "UFT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String commitment = HashUtil.sha256Hex(
                campaign.getId() + "|" + trackingCode + "|" + req.amount().toPlainString() + "|" + req.donorName().trim());

        Donation saved = donationRepository.save(Donation.builder()
                .campaign(campaign)
                .collector(collector)
                .donorName(req.donorName().trim())
                .donorContact(req.donorContact())
                .amount(req.amount())
                .trackingCode(trackingCode)
                .privacyCommitment(commitment)
                .build());

        campaign.setCollectedAmount(campaign.getCollectedAmount().add(req.amount()));
        campaignRepository.save(campaign);

        return DonationDto.from(saved);
    }

    @GetMapping("/campaign/{campaignId}")
    @PreAuthorize("hasAnyRole('VOLUNTEER', 'TREASURER', 'OFFICER')")
    @Transactional(readOnly = true)
    public List<DonationDto> listByCampaign(@PathVariable Long campaignId) {
        return donationRepository.findByCampaignIdOrderByCreatedAtDesc(campaignId)
                .stream()
                .map(DonationDto::from)
                .toList();
    }
}
