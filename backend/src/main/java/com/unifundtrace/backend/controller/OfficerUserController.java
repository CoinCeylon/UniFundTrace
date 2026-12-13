
package com.unifundtrace.backend.controller;

import com.unifundtrace.backend.entity.AccountStatus;
import com.unifundtrace.backend.entity.Role;
import com.unifundtrace.backend.entity.User;
import com.unifundtrace.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/officer/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OFFICER')")
public class OfficerUserController {

    private final UserRepository userRepository;

    public record OfficerUserDto(
            Long id,
            String name,
            String email,
            Role role,
            String clubName,
            AccountStatus accountStatus
    ) {
        public static OfficerUserDto from(User user) {
            return new OfficerUserDto(
                    user.getId(),
                    user.getName(),
                    user.getEmail(),
                    user.getRole(),
                    user.getClubName(),
                    user.getAccountStatus()
            );
        }
    }

    // View all volunteer and treasurer accounts
    @GetMapping
    public List<OfficerUserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() != Role.OFFICER)
                .map(OfficerUserDto::from)
                .toList();
    }

    // View pending registration requests
    @GetMapping("/pending")
    public List<OfficerUserDto> getPendingUsers() {
        return userRepository.findByAccountStatus(
                        AccountStatus.PENDING)
                .stream()
                .map(OfficerUserDto::from)
                .toList();
    }

    // Approve a pending account
    @PatchMapping("/{userId}/approve")
    public OfficerUserDto approveUser(@PathVariable Long userId) {
        User user = findUser(userId);

        if (user.getRole() == Role.OFFICER
                || user.getAccountStatus() != AccountStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending volunteer or treasurer accounts can be approved."
            );
        }

        user.setAccountStatus(AccountStatus.APPROVED);

        return OfficerUserDto.from(userRepository.save(user));
    }

    // Reject a pending account
    @PatchMapping("/{userId}/reject")
    public OfficerUserDto rejectUser(@PathVariable Long userId) {
        User user = findUser(userId);

        if (user.getRole() == Role.OFFICER
                || user.getAccountStatus() != AccountStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending volunteer or treasurer accounts can be rejected."
            );
        }

        user.setAccountStatus(AccountStatus.REJECTED);

        return OfficerUserDto.from(userRepository.save(user));
    }

    // Disable an approved account
    @PatchMapping("/{userId}/disable")
    public OfficerUserDto disableUser(@PathVariable Long userId) {
        User user = findUser(userId);

        if (user.getRole() == Role.OFFICER
                || user.getAccountStatus() != AccountStatus.APPROVED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only approved volunteer or treasurer accounts can be disabled."
            );
        }

        user.setAccountStatus(AccountStatus.DISABLED);

        return OfficerUserDto.from(userRepository.save(user));
    }

    // Reactivate a disabled account
    @PatchMapping("/{userId}/reactivate")
    public OfficerUserDto reactivateUser(@PathVariable Long userId) {
        User user = findUser(userId);

        if (user.getRole() == Role.OFFICER
                || user.getAccountStatus() != AccountStatus.DISABLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only disabled volunteer or treasurer accounts can be reactivated."
            );
        }

        user.setAccountStatus(AccountStatus.APPROVED);

        return OfficerUserDto.from(userRepository.save(user));
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found."
                ));
    }
}
