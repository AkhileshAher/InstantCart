package in.akhilesh.instantcart.service;

import in.akhilesh.instantcart.dto.RegisterRequest;
import in.akhilesh.instantcart.entity.User;
import in.akhilesh.instantcart.entity.UserRole;
import in.akhilesh.instantcart.exception.DuplicateEmailException;
import in.akhilesh.instantcart.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public User registerUser(RegisterRequest request) {

        if (userRepository.existsByEmail(request.email())) {
            throw new DuplicateEmailException("Email Already Exists");
        }

        User user = new User();

        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(UserRole.CUSTOMER);
        user.setPhone(request.phone());

        return userRepository.save(user);
    }
}
