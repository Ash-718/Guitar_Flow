package io.guitarflow.dto;

import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.*;

public final class Inputs {
    private Inputs() {}
    public record Transpose(@NotNull List<@NotNull String> chords, @NotNull Integer semitones) {}
    public record Simplify(@NotNull List<@NotNull String> chords) {}
    public record Chords(List<String> chords) {}
    public record Suggestion(String original, String simplified) {}
    public record Suggestions(List<Suggestion> suggestions) {}
    public record ChordOverride(@NotNull @PositiveOrZero Integer section_index, @NotNull @PositiveOrZero Integer line_index,
                                @NotNull @PositiveOrZero Integer chord_index, @NotNull String chord) {}
    public static class Sync {
        @NotNull public String display_name = "";
        @NotNull public String email = "";
    }
    public static class Create {
        @NotNull public String name = "My Version";
        @NotNull public Integer transpose_semitones = 0;
        @Min(0) @Max(11) public Integer capo_override;
        @NotNull public List<@Valid @NotNull ChordOverride> chord_overrides = List.of();
        @NotNull public Boolean simplify_applied = false;
    }
    public static class Patch {
        @JsonSetter(nulls=Nulls.FAIL) public String name;
        @JsonSetter(nulls=Nulls.FAIL) public Integer transpose_semitones;
        @Min(0) @Max(11) public Integer capo_override;
        @JsonSetter(nulls=Nulls.FAIL) public List<@Valid @NotNull ChordOverride> chord_overrides;
        @JsonSetter(nulls=Nulls.FAIL) public Boolean simplify_applied;
        @JsonIgnore public boolean capoPresent;
        @JsonSetter("capo_override") public void setCapo(Integer value) { capo_override = value; capoPresent = true; }
    }
    public record PreferencePatch(@Positive Double scroll_speed, Boolean dark_mode) {}
}
