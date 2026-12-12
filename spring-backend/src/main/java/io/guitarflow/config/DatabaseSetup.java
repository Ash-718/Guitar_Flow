package io.guitarflow.config;

import com.mongodb.client.model.*;
import org.bson.Document;
import java.io.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.mongodb.core.MongoTemplate;
import static io.guitarflow.repository.GuitarRepository.*;

@Configuration
public class DatabaseSetup {
    @Bean ApplicationRunner indexes(MongoTemplate mongo, ObjectMapper mapper, @Value("${app.catalog-seed:false}") boolean seed) {
        return args -> {
            mongo.getCollection(USERS).createIndex(Indexes.ascending("firebase_uid"),new IndexOptions().unique(true));
            mongo.getCollection(VERSIONS).createIndex(Indexes.ascending("user_id","song_id"));
            mongo.getCollection(SONGS).createIndex(Indexes.compoundIndex(Indexes.text("title"),Indexes.text("artist")));
            if (seed) {
                seedMissing(mongo, mapper, SONGS, "demo_songs.json");
                seedMissing(mongo, mapper, CHORDS, "chord_library.json");
            }
        };
    }
    private void seedMissing(MongoTemplate mongo, ObjectMapper mapper, String collection, String resource) throws IOException {
        try (var input = new ClassPathResource("catalog/" + resource).getInputStream()) {
            for (var node : mapper.readTree(input)) {
                var document = Document.parse(node.toString());
                mongo.getCollection(collection).updateOne(Filters.eq("_id", document.get("_id")),
                        new Document("$setOnInsert", document), new UpdateOptions().upsert(true));
            }
        }
    }
}
