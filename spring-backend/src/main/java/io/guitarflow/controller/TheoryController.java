package io.guitarflow.controller;

import io.guitarflow.dto.Inputs.*;
import io.guitarflow.service.MusicTheory;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class TheoryController {
    private final MusicTheory theory;
    public TheoryController(MusicTheory theory) { this.theory = theory; }

    @PostMapping("/transpose")
    public Chords transpose(@Valid @RequestBody Transpose input) {
        return new Chords(input.chords().stream().map(c -> theory.transpose(c, input.semitones())).toList());
    }

    @PostMapping("/simplify")
    public Suggestions simplify(@Valid @RequestBody Simplify input) {
        return new Suggestions(input.chords().stream().map(c -> new Suggestion(c, theory.simplify(c))).toList());
    }
}
