package io.guitarflow.repository;

import java.util.List;
import org.bson.Document;
import org.bson.conversions.Bson;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.model.*;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class GuitarRepository {
    public static final String SONGS = "songs", CHORDS = "chord_library", USERS = "users", VERSIONS = "user_song_versions";
    private final MongoTemplate mongo;
    private final ObjectMapper mapper;

    public GuitarRepository(MongoTemplate mongo, ObjectMapper mapper) {
        this.mongo = mongo;
        this.mapper = mapper;
    }
    private MongoCollection<Document> collection(String name) { return mongo.getCollection(name); }
    public <T> T one(String name, Bson filter, Class<T> type) {
        return mapper.convertValue(collection(name).find(filter).first(), type);
    }
    public <T> List<T> list(String name, Bson filter, String order, int limit, Class<T> type) {
        return collection(name).find(filter).sort(Sorts.ascending(order)).limit(limit)
                .map(doc -> mapper.convertValue(doc, type)).into(new java.util.ArrayList<>());
    }
    public <T> T insert(String name, Document doc, Class<T> type) {
        collection(name).insertOne(doc);
        return mapper.convertValue(doc, type);
    }
    public <T> T update(String name, Bson filter, Bson update, boolean upsert, Class<T> type) {
        var options = new FindOneAndUpdateOptions().returnDocument(ReturnDocument.AFTER).upsert(upsert);
        return mapper.convertValue(collection(name).findOneAndUpdate(filter, update, options), type);
    }
    public boolean delete(String name, Bson filter) { return collection(name).deleteOne(filter).getDeletedCount() == 1; }
}
