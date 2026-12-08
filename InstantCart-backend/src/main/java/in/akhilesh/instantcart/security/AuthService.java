package in.akhilesh.instantcart.security;

import in.akhilesh.instantcart.dto.LoginRequest;
import in.akhilesh.instantcart.dto.LoginResponse;
import in.akhilesh.instantcart.dto.RegisterRequest;
import in.akhilesh.instantcart.entity.RefreshToken;
import in.akhilesh.instantcart.entity.User;
import in.akhilesh.instantcart.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final UserService userService;

    @Transactional
    public LoginResponse register(RegisterRequest request) {

        User user = userService.registerUser(request);
        String accessToken = jwtService.generateToken(user);
        RefreshToken refreshToken =
                refreshTokenService.createRefreshToken(user.getEmail());

        return new LoginResponse(
                accessToken,
                refreshToken.getToken()
        );
    }

    public LoginResponse login(LoginRequest request) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        UserDetails userDetails =
                (UserDetails) authentication.getPrincipal();

        User user = (User) userDetails;

        String accessToken = jwtService.generateToken(user);

        RefreshToken refreshToken =
                refreshTokenService.createRefreshToken(((User) userDetails).getEmail());

        return new LoginResponse(
                accessToken,
                refreshToken.getToken()
        );
    }

    public LoginResponse refreshToken(String refreshToken) {

        RefreshToken verifiedToken =
                refreshTokenService.verifyRefreshToken(refreshToken);

        User user = verifiedToken.getUser();

        String newAccessToken = jwtService.generateToken(user);

        RefreshToken newRefreshToken =
                refreshTokenService.rotateRefreshToken(verifiedToken);

        return new LoginResponse(
                newAccessToken,
                newRefreshToken.getToken()
        );
    }

    public void logout(String refreshToken) {
        refreshTokenService.revokeRefreshToken(refreshToken);
    }
}
