package com.unifundtrace.backend.config;

import com.unifundtrace.backend.entity.Campaign;
import com.unifundtrace.backend.entity.CampaignStatus;
import com.unifundtrace.backend.entity.CollectionBatch;
import com.unifundtrace.backend.entity.Donation;
import com.unifundtrace.backend.entity.Expense;
import com.unifundtrace.backend.entity.Role;
import com.unifundtrace.backend.entity.User;
import com.unifundtrace.backend.repository.CampaignRepository;
import com.unifundtrace.backend.repository.CollectionBatchRepository;
import com.unifundtrace.backend.repository.DonationRepository;
import com.unifundtrace.backend.repository.ExpenseRepository;
import com.unifundtrace.backend.repository.UserRepository;
import com.unifundtrace.backend.util.HashUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class DemoDataSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final CampaignRepository campaignRepository;
    private final DonationRepository donationRepository;
    private final ExpenseRepository expenseRepository;
    private final CollectionBatchRepository batchRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed:false}")
    private boolean seed;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!seed || userRepository.existsByEmail("officer@demo.lk")) {
            return;
        }

        String passwordHash = passwordEncoder.encode("demo123");
        User officer = userRepository.save(User.builder()
                .name("Dr. Kumar (Officer)")
                .email("officer@demo.lk")
                .passwordHash(passwordHash)
                .role(Role.OFFICER)
                .build());
        User treasurer = userRepository.save(User.builder()
                .name("Nimal (Treasurer)")
                .email("treasurer@demo.lk")
                .passwordHash(passwordHash)
                .role(Role.TREASURER)
                .clubName("Rotaract Club")
                .build());
        User volunteer = userRepository.save(User.builder()
                .name("Kamal (Volunteer)")
                .email("volunteer@demo.lk")
                .passwordHash(passwordHash)
                .role(Role.VOLUNTEER)
                .clubName("Rotaract Club")
                .build());

        Campaign medicalCampaign = campaign(
                "Medical help for Ravi",
                "Surgery support for a fourth-year student",
                "Rotaract Club",
                80_000,
                treasurer,
                officer,
                CampaignStatus.APPROVED);
        campaign(
                "Books for a village school",
                "Donate books to Vavuniya school library",
                "Leo Club",
                40_000,
                treasurer,
                null,
                CampaignStatus.PENDING);

        List<Donation> donations = List.of(
                donation(medicalCampaign, volunteer, "Sri Murugan Stores", "0771234567", 15_000),
                donation(medicalCampaign, volunteer, "Mr. Fernando", null, 2_000),
                donation(medicalCampaign, volunteer, "Nisha Traders", "0712223344", 5_000),
                donation(medicalCampaign, volunteer, "Anonymous", null, 3_000));
        medicalCampaign.setCollectedAmount(new BigDecimal("25000"));
        campaignRepository.save(medicalCampaign);

        Donation firstDonation = donations.get(0);
        CollectionBatch batch = batchRepository.save(CollectionBatch.builder()
                .campaign(medicalCampaign)
                .treasurer(treasurer)
                .totalAmount(firstDonation.getAmount())
                .donationCount(1)
                .batchHash(HashUtil.sha256Hex("seed-batch-" + UUID.randomUUID()))
                .build());
        firstDonation.setBatch(batch);
        donationRepository.save(firstDonation);

        expense(medicalCampaign, treasurer, officer, "Medicines from City Pharmacy", 4_000, true);
        expense(medicalCampaign, treasurer, null, "Transport to hospital", 2_500, false);
        medicalCampaign.setSpentAmount(new BigDecimal("4000"));
        campaignRepository.save(medicalCampaign);
    }

    private Campaign campaign(String title, String purpose, String clubName, long target,
                              User creator, User approver, CampaignStatus status) {
        Campaign campaign = Campaign.builder()
                .title(title)
                .purpose(purpose)
                .clubName(clubName)
                .targetAmount(BigDecimal.valueOf(target))
                .createdBy(creator)
                .build();
        campaign.setStatus(status);
        campaign.setApprovedBy(approver);
        campaign.setCollectedAmount(BigDecimal.ZERO);
        campaign.setSpentAmount(BigDecimal.ZERO);
        return campaignRepository.save(campaign);
    }

    private Donation donation(Campaign campaign, User collector, String donor,
                              String contact, long amount) {
        String code = "UFT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String commitment = HashUtil.sha256Hex(
                campaign.getId() + "|" + code + "|" + amount + "|" + donor);
        return donationRepository.save(Donation.builder()
                .campaign(campaign)
                .collector(collector)
                .donorName(donor)
                .donorContact(contact)
                .amount(BigDecimal.valueOf(amount))
                .trackingCode(code)
                .privacyCommitment(commitment)
                .build());
    }

    private void expense(Campaign campaign, User submitter, User approver,
                         String description, long amount, boolean approved) {
        Expense expense = Expense.builder()
                .campaign(campaign)
                .submittedBy(submitter)
                .amount(BigDecimal.valueOf(amount))
                .description(description)
                .billHash(HashUtil.sha256Hex(description + amount))
                .build();
        expense.setApproved(approved);
        if (approved) {
            expense.setApprovedBy(approver);
            expense.setApprovedAt(Instant.now());
        }
        expenseRepository.save(expense);
    }
}
