package com.unifundtrace.backend.controller;

import com.unifundtrace.backend.dto.ApiDtos.*;
import com.unifundtrace.backend.entity.Donation;
import com.unifundtrace.backend.repository.DonationRepository;
import com.unifundtrace.backend.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final DonationRepository donationRepository;
    private final ExpenseRepository expenseRepository;

    @GetMapping("/track/{trackingCode}")
    @Transactional(readOnly = true)
    public PublicTrackingDto trackDonation(@PathVariable String trackingCode) {
        Donation donation = donationRepository.findByTrackingCode(trackingCode.trim().toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tracking code not found"));

        List<ExpenseDto> expenses = expenseRepository
                .findByCampaignIdAndApprovedTrueOrderByApprovedAtDesc(donation.getCampaign().getId())
                .stream()
                .map(ExpenseDto::from)
                .toList();

        String batchTxHash = donation.getBatch() != null ? donation.getBatch().getCardanoTxHash() : null;

        return new PublicTrackingDto(
                donation.getTrackingCode(),
                donation.getAmount(),
                donation.getDonorConfirmed(),
                donation.getPrivacyCommitment(),
                batchTxHash,
                CampaignDto.from(donation.getCampaign()),
                expenses);
    }

    @PostMapping("/confirm/{trackingCode}")
    @Transactional
    public PublicTrackingDto confirmDonation(@PathVariable String trackingCode) {
        Donation donation = donationRepository.findByTrackingCode(trackingCode.trim().toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tracking code not found"));
        donation.setDonorConfirmed(true);
        donationRepository.save(donation);
        return trackDonation(donation.getTrackingCode());
    }
}
