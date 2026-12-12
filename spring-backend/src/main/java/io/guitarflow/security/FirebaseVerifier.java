package io.guitarflow.security;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.*;
import com.google.firebase.auth.FirebaseAuth;
import java.nio.file.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import jakarta.annotation.PreDestroy;

@Component
public class FirebaseVerifier {
    private final String project, credentialPath;
    private FirebaseApp app;

    public FirebaseVerifier(@Value("${app.firebase-project}") String project,
                            @Value("${app.service-account}") String credentialPath) {
        this.project = project;
        this.credentialPath = credentialPath;
    }
    private synchronized FirebaseApp application() throws java.io.IOException {
        if (app != null) return app;
        var options = FirebaseOptions.builder();
        if (!project.isBlank()) options.setProjectId(project);
        if (!credentialPath.isBlank()) {
            try (var file = Files.newInputStream(Path.of(credentialPath))) {
                options.setCredentials(GoogleCredentials.fromStream(file));
            }
        } else if (System.getenv("FIREBASE_AUTH_EMULATOR_HOST") != null) {
            options.setCredentials(GoogleCredentials.newBuilder().build());
        } else {
            options.setCredentials(GoogleCredentials.getApplicationDefault());
        }
        app = FirebaseApp.initializeApp(options.build(), "guitarflow");
        return app;
    }
    public String verify(String token) throws Exception {
        return FirebaseAuth.getInstance(application()).verifyIdToken(token).getUid();
    }
    @PreDestroy public synchronized void close() { if (app != null) app.delete(); }
}
