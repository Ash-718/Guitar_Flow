package io.guitarflow;

import java.util.*;
import com.fasterxml.jackson.databind.*;
import io.guitarflow.security.FirebaseVerifier;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"SEED_CATALOG=true","app.dev-bypass=false"})
@AutoConfigureMockMvc
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class ApiIntegrationTest {
    static final String DB = "guitarflow_test_" + UUID.randomUUID().toString().replace("-","");
    @DynamicPropertySource static void isolate(DynamicPropertyRegistry properties) {
        properties.add("spring.data.mongodb.database", () -> DB);
    }
    @Autowired MockMvc http;
    @Autowired MongoTemplate mongo;
    @Autowired ObjectMapper json;
    @MockitoBean FirebaseVerifier verifier;
    @AfterAll void cleanup() { assertEquals(DB,mongo.getDb().getName()); mongo.getDb().drop(); }

    JsonNode body(MockHttpServletRequestBuilder request, int status) throws Exception {
        var response = http.perform(request).andExpect(status().is(status)).andReturn().getResponse();
        return json.readTree(response.getContentAsByteArray());
    }
    MockHttpServletRequestBuilder owned(MockHttpServletRequestBuilder request) {
        return request.header("Authorization","Bearer test-alice").contentType("application/json");
    }
    @Test void catalogAndTheory() throws Exception {
        assertEquals("ok",body(get("/api/health"),200).get("status").asText());
        assertTrue(body(get("/api/songs"),200).size() >= 11);
        var result = body(get("/api/songs").param("search","wReN").param("difficulty","beginner"),200);
        assertFalse(result.isEmpty()); assertFalse(result.get(0).has("sections"));
        assertTrue(body(get("/api/songs").param("search",".*"),200).isEmpty());
        assertFalse(body(get("/api/songs/song-riverside-echoes"),200).get("content").isNull());
        assertTrue(body(get("/api/songs/song-morning-light"),200).get("sections").isArray());
        assertTrue(body(get("/api/chords"),200).size() >= 31);
        assertTrue(body(get("/api/chords/C"),200).at("/diagram/frets").isArray());
        body(get("/api/songs/missing"),404); body(get("/api/chords/missing"),404);
        body(get("/api/songs").param("difficulty","bad"),422);
        assertEquals("C#/F",body(post("/api/transpose").contentType("application/json")
                .content("{\"chords\":[\"C/E\"],\"semitones\":1}"),200).at("/chords/0").asText());
        assertTrue(body(post("/api/simplify").contentType("application/json")
                .content("{\"chords\":[\"C\"]}"),200).at("/suggestions/0/simplified").isNull());
        body(post("/api/transpose").contentType("application/json").content("{}"),422);
    }
    @Test void accountLifecycle() throws Exception {
        when(verifier.verify("test-alice")).thenReturn("alice");
        when(verifier.verify("test-bob")).thenReturn("bob");
        when(verifier.verify("invalid")).thenThrow(new IllegalArgumentException());
        body(get("/api/users/me"),401);
        body(get("/api/users/me").header("Authorization","Bearer invalid"),401);
        body(owned(get("/api/users/me")),404);
        var first = body(owned(post("/api/users/sync")).content("{}"),200);
        var second = body(owned(post("/api/users/sync")).content("{\"display_name\":\"Guitarist\"}"),200);
        assertEquals(first.get("id"),second.get("id"));
        assertEquals(second,body(owned(get("/api/users/me")),200));
        body(owned(put("/api/users/me/preferences")).content("{\"scroll_speed\":0}"),422);
        var user = body(owned(put("/api/users/me/preferences")).content("{\"dark_mode\":false}"),200);
        assertFalse(user.at("/preferences/dark_mode").asBoolean());
        assertEquals(40,user.at("/preferences/scroll_speed").asInt());
        String collection = "/api/songs/song-morning-light/versions";
        body(owned(post("/api/songs/missing/versions")).content("{}"),404);
        body(owned(post(collection)).content("{\"capo_override\":12}"),422);
        body(owned(post(collection)).content("{\"capo_override\":2.5}"),422);
        body(owned(post(collection)).content("{\"name\":42}"),422);
        var version = body(owned(post(collection)).content("{\"capo_override\":3,\"chord_overrides\":[{\"section_index\":0,\"line_index\":1,\"chord_index\":0,\"chord\":\"Am\"}]}"),201);
        assertEquals("alice",version.get("user_id").asText());
        String path = "/api/versions/" + version.get("id").asText();
        assertEquals(3,body(owned(put(path)).content("{\"name\":\"Acoustic\"}"),200).get("capo_override").asInt());
        assertTrue(body(owned(put(path)).content("{\"capo_override\":null}"),200).get("capo_override").isNull());
        assertEquals(1,body(owned(get(collection)),200).size());
        body(put(path).header("Authorization","Bearer test-bob").contentType("application/json").content("{}"),403);
        body(delete(path).header("Authorization","Bearer test-bob"),403);
        http.perform(owned(delete(path))).andExpect(status().isNoContent()).andExpect(content().string(""));
        body(owned(delete(path)),404);
    }
}
