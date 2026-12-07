package io.guitarflow.security;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

public class BearerFilter extends OncePerRequestFilter {
    private final FirebaseVerifier verifier;
    private final boolean bypass;
    public BearerFilter(FirebaseVerifier verifier, boolean bypass) { this.verifier = verifier; this.bypass = bypass; }

    @Override protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String uid;
        if (bypass) uid = "dev-user";
        else {
            String bearer = req.getHeader("Authorization");
            if (bearer == null || !bearer.startsWith("Bearer ")) { reject(res, "Missing bearer token"); return; }
            try { uid = verifier.verify(bearer.substring(7).trim()); }
            catch (Exception ex) { reject(res, "Invalid or expired token"); return; }
        }
        SecurityContextHolder.getContext().setAuthentication(
            UsernamePasswordAuthenticationToken.authenticated(uid, null, List.of()));
        chain.doFilter(req, res);
    }

    private void reject(HttpServletResponse response, String detail) throws IOException {
        response.setStatus(401);
        response.setContentType("application/json");
        response.getWriter().write("{\"detail\":\"" + detail + "\"}");
    }
}
