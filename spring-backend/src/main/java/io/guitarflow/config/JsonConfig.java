package io.guitarflow.config;

import java.io.IOException;
import java.math.BigDecimal;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.cfg.*;
import com.fasterxml.jackson.databind.type.LogicalType;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.*;

@Configuration
public class JsonConfig {
    @Bean Jackson2ObjectMapperBuilderCustomizer inputTypes() {
        return builder -> {
            // Only integral numbers can identify a fret, chord position or semitone.
            builder.deserializerByType(Integer.class, new JsonDeserializer<Integer>() {
                @Override public Integer deserialize(JsonParser parser, DeserializationContext context) throws IOException {
                    try {
                        return new BigDecimal(parser.getValueAsString().strip()).intValueExact();
                    } catch (NumberFormatException | ArithmeticException | NullPointerException invalid) {
                        return context.reportInputMismatch(Integer.class, "Expected an integer");
                    }
                }
            });
            builder.postConfigurer(mapper -> {
                var strings = mapper.coercionConfigFor(LogicalType.Textual);
                for (var shape : new CoercionInputShape[]{CoercionInputShape.Boolean, CoercionInputShape.Float, CoercionInputShape.Integer}) {
                    strings.setCoercion(shape, CoercionAction.Fail);
                }
            });
        };
    }
}
