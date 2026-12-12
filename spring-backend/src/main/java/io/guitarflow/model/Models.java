package io.guitarflow.model;

import java.time.Instant;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonAlias;

public final class Models {
    private Models() {}
    public enum Difficulty { beginner, intermediate, advanced }
    public record Placement(String chord, int position) {}
    public record Line(String lyrics, List<Placement> chords) {
        public Line { if (chords == null) chords = List.of(); }
    }
    public record Section(String name, List<Line> lines) {}
    public record Strum(String pattern, int bpm) {}
    public record Summary(@JsonAlias("_id") String id, String title, String artist, String key,
                          int bpm, Difficulty difficulty, List<String> tags) {
        public Summary { if (tags == null) tags = List.of(); }
    }
    public record Song(@JsonAlias("_id") String id, String title, String artist, String key, int bpm,
                       int capo, Difficulty difficulty, List<String> tags, Strum strumming_pattern,
                       List<Section> sections, String content, String source, Instant created_at) {
        public Song {
            if (tags == null) tags = List.of();
            if (sections == null) sections = List.of();
            if (source == null) source = "platform";
            if (created_at == null) created_at = Instant.now();
            if (strumming_pattern == null) strumming_pattern = new Strum("D D U U D U", 90);
        }
    }
    public record Barre(int fret, @JsonAlias("from_string") int fromString, @JsonAlias("to_string") @com.fasterxml.jackson.annotation.JsonProperty("toString") int lastString) {}
    public record Diagram(List<Integer> frets, List<Integer> fingers, Barre barre, Integer base_fret) {
        public Diagram { if (base_fret == null) base_fret = 1; }
    }
    public record Chord(@JsonAlias("_id") String id, String name, String root, String quality,
                        Difficulty difficulty, String simplifies_to, Diagram diagram) {}
    public record Preferences(Double scroll_speed, Boolean dark_mode) {
        public Preferences {
            if (scroll_speed == null) scroll_speed = 40.0;
            if (dark_mode == null) dark_mode = true;
        }
    }
    public record User(@JsonAlias("_id") String id, String firebase_uid, String display_name, String email,
                       Preferences preferences, Instant created_at) {
        public User {
            if (display_name == null) display_name = "";
            if (email == null) email = "";
            if (preferences == null) preferences = new Preferences(null, null);
            if (created_at == null) created_at = Instant.now();
        }
    }
    public record Version(@JsonAlias("_id") String id, String user_id, String song_id, String name,
                          int transpose_semitones, Integer capo_override, List<io.guitarflow.dto.Inputs.ChordOverride> chord_overrides,
                          boolean simplify_applied, boolean is_default, Instant created_at, Instant updated_at) {
        public Version {
            if (name == null) name = "My Version";
            if (chord_overrides == null) chord_overrides = List.of();
            if (created_at == null) created_at = Instant.now();
            if (updated_at == null) updated_at = Instant.now();
        }
    }
}
