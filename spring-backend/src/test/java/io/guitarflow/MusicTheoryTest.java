package io.guitarflow;

import io.guitarflow.service.MusicTheory;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.*;

class MusicTheoryTest {
    final MusicTheory theory = new MusicTheory();

    @ParameterizedTest
    @CsvSource({"G,1,G#", "Gm,1,G#m","F#m7,1,Gm7","Bb,1,B","C/E,1,C#/F",
                "A/C#,-2,G/B","Bb,-2,Ab","G,24,G","custom,3,custom","C,-13,B"})
    void transposes(String chord, int semitones, String expected) {
        assertEquals(expected, theory.transpose(chord,semitones));
    }
    @ParameterizedTest
    @CsvSource({"Dmaj7,D","F#m7,F#m","C/E,C","G,G_NULL","custom,G_NULL","Fdim/A,Fdim","Bm6,Bm","Aadd9,A"})
    void simplifies(String chord,String expected) {
        assertEquals(expected.equals("G_NULL") ? null : expected, theory.simplify(chord));
    }
}
