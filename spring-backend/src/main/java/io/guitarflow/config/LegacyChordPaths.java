package io.guitarflow.config;

import java.util.regex.Pattern;
import org.springframework.boot.web.embedded.tomcat.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.configuration.WebSecurityCustomizer;
import org.springframework.security.web.firewall.HttpStatusRequestRejectedHandler;

@Configuration
public class LegacyChordPaths {
    // FastAPI's single path segment never matches a slash chord, even when URL encoded.
    // Leave Spring Security's firewall enabled and translate its rejection for this route.
    private static final Pattern ENCODED_CHORD = Pattern.compile("/api/chords/[A-G][^/]*%2[fF][^/]+");

    @Bean WebServerFactoryCustomizer<TomcatServletWebServerFactory> encodedPaths() {
        return factory -> factory.addConnectorCustomizers(connector -> connector.setEncodedSolidusHandling("passthrough"));
    }
    @Bean WebSecurityCustomizer rejectedPaths() {
        var fallback = new HttpStatusRequestRejectedHandler();
        return web -> web.requestRejectedHandler((request,response,exception) -> {
            if (request.getMethod().equals("GET") && ENCODED_CHORD.matcher(request.getRequestURI()).matches()) {
                response.setStatus(404);
                response.setContentType("application/json");
                response.getWriter().write("{\"detail\":\"Not Found\"}");
            } else {
                fallback.handle(request,response,exception);
            }
        });
    }
}
