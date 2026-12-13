
package com.unifundtrace.backend.controller;

import com.unifundtrace.backend.dto.ApiDtos.*;
import com.unifundtrace.backend.entity.Campaign;
import com.unifundtrace.backend.entity.CampaignStatus;
import com.unifundtrace.backend.entity.Role;
import com.unifundtrace.backend.entity.User;
import com.unifundtrace.backend.repository.CampaignRepository;
import com.unifundtrace.backend.service.CurrentUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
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

    // List campaigns
    // Treasurers see only their own club.
    // Officers and public visitors can see all campaigns.
    @GetMapping
    @Transactional(readOnly = true)
    public List<CampaignDto> listAll(
            @RequestParam(required = false) CampaignStatus status) {

        Authentication auth =
                SecurityContextHolder.getContext().getAuthentication();

        List<Campaign> campaigns;

        if (auth != null
                && auth.isAuthenticated()
                && !"anonymousUser".equals(auth.getName())) {

            User user = currentUserService.requireCurrentUser();

            if (user.getRole() == Role.TREASURER) {

                if (user.getClubName() == null
                        || user.getClubName().isBlank()) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "Your account is not assigned to a club."
                    );
                }

                campaigns = campaignRepository
                        .findByClubNameOrderByCreatedAtDesc(
                                user.getClubName().trim()
                        );

            } else {
                campaigns = campaignRepository
                        .findAllByOrderByCreatedAtDesc();
            }

        } else {
            campaigns = campaignRepository
                    .findAllByOrderByCreatedAtDesc();
        }

        return campaigns.stream()
                .filter(c -> status == null || c.getStatus() == status)
                .map(CampaignDto::from)
                .toList();
    }

    // Public campaign details
    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public CampaignDto getById(@PathVariable Long id) {

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Campaign not found"
                ));

        return CampaignDto.from(campaign);
    }

    // Create campaign
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('TREASURER', 'OFFICER')")
    @Transactional
    public CampaignDto create(
            @Valid @RequestBody CreateCampaignRequest req) {

        User user = currentUserService.requireCurrentUser();

        String campaignClub;

        if (user.getRole() == Role.TREASURER) {

            if (user.getClubName() == null
                    || user.getClubName().isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Your account is not assigned to a club."
                );
            }

            if (!user.getClubName().trim()
                    .equalsIgnoreCase(req.clubName().trim())) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You can only create campaigns for your own club."
                );
            }

            // Always use the club assigned to the logged-in Treasurer.
            campaignClub = user.getClubName().trim();

        } else {
            campaignClub = req.clubName().trim();
        }

        Campaign saved = campaignRepository.save(
                Campaign.builder()
                        .title(req.title().trim())
                        .purpose(req.purpose().trim())
                        .clubName(campaignClub)
                        .targetAmount(req.targetAmount())
                        .createdBy(user)
                        .build()
        );

        return CampaignDto.from(saved);
    }

    // Update pending campaign
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TREASURER', 'OFFICER')")
    @Transactional
    public CampaignDto update(
            @PathVariable Long id,
            @Valid @RequestBody CreateCampaignRequest req) {

        User user = currentUserService.requireCurrentUser();

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Campaign not found"
                ));

        if (campaign.getStatus() != CampaignStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PENDING campaigns can be edited"
            );
        }

        if (user.getRole() == Role.TREASURER) {

            if (user.getClubName() == null
                    || user.getClubName().isBlank()
                    || !user.getClubName().trim()
                    .equalsIgnoreCase(campaign.getClubName().trim())) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You can only edit campaigns belonging to your own club."
                );
            }

            if (!user.getClubName().trim()
                    .equalsIgnoreCase(req.clubName().trim())) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You cannot change a campaign to another club."
                );
            }
        }

        campaign.setTitle(req.title().trim());
        campaign.setPurpose(req.purpose().trim());

        // Treasurer cannot change campaign ownership.
        if (user.getRole() == Role.OFFICER) {
            campaign.setClubName(req.clubName().trim());
        }

        campaign.setTargetAmount(req.targetAmount());

        return CampaignDto.from(campaignRepository.save(campaign));
    }

    // Approve campaign - Officer only
    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasRole('OFFICER')")
    @Transactional
    public CampaignDto approve(
            @PathVariable Long id,
            @RequestBody(required = false) ApproveCampaignRequest req) {

        User officer = currentUserService.requireCurrentUser();

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Campaign not found"
                ));

        campaign.setStatus(CampaignStatus.APPROVED);
        campaign.setApprovedBy(officer);

        if (req != null
                && req.approvalTxHash() != null
                && !req.approvalTxHash().isBlank()) {

            campaign.setApprovalTxHash(req.approvalTxHash().trim());
        }

        return CampaignDto.from(campaignRepository.save(campaign));
    }
}
