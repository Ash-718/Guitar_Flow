package io.guitarflow.service;

import java.util.*;
import org.bson.Document;
import org.bson.conversions.Bson;
import static com.mongodb.client.model.Filters.*;
import static com.mongodb.client.model.Updates.*;
import static io.guitarflow.repository.GuitarRepository.*;
import io.guitarflow.repository.GuitarRepository;
import io.guitarflow.model.Models.*;
import io.guitarflow.dto.Inputs.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@Service
public class AccountService {
    private final GuitarRepository repo;
    private final CatalogService catalog;
    private final ObjectMapper mapper;
    public AccountService(GuitarRepository repo, CatalogService catalog, ObjectMapper mapper) {
        this.repo = repo;
        this.catalog = catalog;
        this.mapper = mapper;
    }
    public User sync(String uid, Sync input) {
        var update = combine(set("display_name", input.display_name), set("email", input.email),
                setOnInsert("_id", UUID.randomUUID().toString()), setOnInsert("created_at", new Date()),
                setOnInsert("preferences", new Document("scroll_speed",40.0).append("dark_mode",true)));
        return repo.update(USERS, eq("firebase_uid",uid), update, true, User.class);
    }
    private User requireUser(User value) {
        if (value == null) throw new ResponseStatusException(NOT_FOUND, "Call /api/users/sync first");
        return value;
    }
    public User me(String uid) { return requireUser(repo.one(USERS, eq("firebase_uid",uid), User.class)); }
    public User preferences(String uid, PreferencePatch input) {
        List<Bson> updates = new ArrayList<>();
        if (input.scroll_speed() != null) updates.add(set("preferences.scroll_speed",input.scroll_speed()));
        if (input.dark_mode() != null) updates.add(set("preferences.dark_mode",input.dark_mode()));
        if (updates.isEmpty()) return me(uid);
        return requireUser(repo.update(USERS, eq("firebase_uid", uid), combine(updates), false, User.class));
    }
    public List<Version> versions(String uid, String song) {
        return repo.list(VERSIONS, and(eq("user_id",uid), eq("song_id",song)), "created_at", 200, Version.class);
    }
    public Version create(String uid, String song, Create input) {
        catalog.song(song);
        var now = new Date();
        Document doc = mapper.convertValue(input, Document.class);
        doc.append("_id", UUID.randomUUID().toString()).append("song_id",song).append("user_id",uid)
           .append("is_default",false).append("created_at",now).append("updated_at",now);
        return repo.insert(VERSIONS, doc, Version.class);
    }
    private void missingVersion(String id) {
        if (repo.one(VERSIONS, eq("_id",id), Version.class) == null)
            throw new ResponseStatusException(NOT_FOUND, "Version not found");
        throw new ResponseStatusException(FORBIDDEN, "Not your version");
    }
    public Version update(String uid, String id, Patch input) {
        Document fields = mapper.convertValue(input, Document.class);
        fields.values().removeIf(Objects::isNull);
        if (input.capoPresent) fields.put("capo_override",input.capo_override);
        fields.put("updated_at",new Date());
        var result = repo.update(VERSIONS, and(eq("_id",id),eq("user_id",uid)), new Document("$set",fields), false, Version.class);
        if (result == null) missingVersion(id);
        return result;
    }
    public void delete(String uid, String id) {
        if (!repo.delete(VERSIONS, and(eq("_id",id),eq("user_id",uid)))) missingVersion(id);
    }
}
