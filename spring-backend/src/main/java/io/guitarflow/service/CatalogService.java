package io.guitarflow.service;

import java.util.*;
import java.util.regex.Pattern;
import org.bson.conversions.Bson;
import static com.mongodb.client.model.Filters.*;
import static io.guitarflow.repository.GuitarRepository.*;
import io.guitarflow.repository.GuitarRepository;
import io.guitarflow.model.Models.*;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class CatalogService {
    private final GuitarRepository repo;
    public CatalogService(GuitarRepository repo) { this.repo = repo; }
    public List<Summary> songs(String search, Difficulty difficulty) {
        List<Bson> criteria = new ArrayList<>();
        if (search != null && !search.isBlank()) {
            String literal = Pattern.quote(search.strip());
            criteria.add(or(regex("title", literal, "i"), regex("artist", literal, "i")));
        }
        if (difficulty != null) criteria.add(eq("difficulty", difficulty.name()));
        return repo.list(SONGS, criteria.isEmpty() ? empty() : and(criteria), "title", 200, Summary.class);
    }
    public Song song(String id) {
        Song result = repo.one(SONGS, eq("_id", id), Song.class);
        if (result == null) throw new ResponseStatusException(NOT_FOUND, "Song not found");
        return result;
    }
    public List<Chord> chords() { return repo.list(CHORDS, empty(), "name", 500, Chord.class); }
    public Chord chord(String name) {
        var result = repo.one(CHORDS, eq("_id", name), Chord.class);
        if (result == null) throw new ResponseStatusException(NOT_FOUND, "Chord '" + name + "' not in library");
        return result;
    }
}
