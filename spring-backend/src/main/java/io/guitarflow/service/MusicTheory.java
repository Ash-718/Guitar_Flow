package io.guitarflow.service;

import java.util.*;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
public class MusicTheory {
    private static final Pattern CHORD = Pattern.compile("^([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?$");
    private static final List<String> SHARPS = List.of("C","C#","D","D#","E","F","F#","G","G#","A","A#","B");
    private static final List<String> FLATS = List.of("C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B");
    private static final Map<String,String> SIMPLE = Map.ofEntries(
        Map.entry("maj7",""), Map.entry("m7","m"), Map.entry("7",""), Map.entry("sus2",""),
        Map.entry("sus4",""), Map.entry("add9",""), Map.entry("6",""), Map.entry("m6","m"),
        Map.entry("9",""), Map.entry("maj9",""), Map.entry("m9","m"));

    private String shift(String note, int amount) {
        var scale = note.endsWith("b") ? FLATS : SHARPS;
        int root = SHARPS.indexOf(note.substring(0,1));
        int accidental = note.endsWith("b") ? -1 : note.endsWith("#") ? 1 : 0;
        return scale.get(Math.floorMod(root + accidental + amount % 12, 12));
    }

    public String transpose(String symbol, int amount) {
        var match = CHORD.matcher(symbol.strip());
        if (amount == 0 || !match.matches()) return symbol;
        var bass = match.group(3);
        return shift(match.group(1), amount) + match.group(2) + (bass == null ? "" : "/" + shift(bass, amount));
    }

    public String simplify(String symbol) {
        var match = CHORD.matcher(symbol.strip());
        if (!match.matches()) return null;
        var suffix = match.group(2);
        if (!SIMPLE.containsKey(suffix) && match.group(3) == null) return null;
        return match.group(1) + SIMPLE.getOrDefault(suffix, suffix);
    }
}
