package io.guitarflow.controller;

import io.guitarflow.model.Models.*;
import io.guitarflow.service.CatalogService;
import java.util.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class CatalogController {
    private final CatalogService catalog;
    public CatalogController(CatalogService catalog) { this.catalog = catalog; }
    @GetMapping("/health") public Map<String,String> health() { return Map.of("status","ok"); }
    @GetMapping("/songs") public List<Summary> songs(@RequestParam(required=false) String search,
            @RequestParam(required=false) Difficulty difficulty) { return catalog.songs(search, difficulty); }
    @GetMapping("/songs/{song_id}") public Song song(@PathVariable String song_id) { return catalog.song(song_id); }
    @GetMapping("/chords") public List<Chord> chords() { return catalog.chords(); }
    @GetMapping("/chords/{name}") public Chord chord(@PathVariable String name) { return catalog.chord(name); }
}
