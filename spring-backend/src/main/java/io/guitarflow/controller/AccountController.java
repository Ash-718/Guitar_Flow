package io.guitarflow.controller;

import java.security.Principal;
import java.util.List;
import jakarta.validation.Valid;
import io.guitarflow.model.Models.*;
import io.guitarflow.dto.Inputs.*;
import io.guitarflow.service.AccountService;
import org.springframework.web.bind.annotation.*;
import static org.springframework.http.HttpStatus.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name="firebaseBearer")
public class AccountController {
    private final AccountService accounts;
    public AccountController(AccountService accounts) { this.accounts = accounts; }
    @PostMapping("/users/sync")
    public User sync(Principal user, @Valid @RequestBody Sync input) { return accounts.sync(user.getName(), input); }
    @GetMapping("/users/me")
    public User me(Principal user) { return accounts.me(user.getName()); }
    @PutMapping("/users/me/preferences")
    public User preferences(Principal user, @Valid @RequestBody PreferencePatch input) { return accounts.preferences(user.getName(), input); }
    @GetMapping("/songs/{song_id}/versions")
    public List<Version> versions(Principal user, @PathVariable String song_id) { return accounts.versions(user.getName(), song_id); }
    @PostMapping("/songs/{song_id}/versions")
    @ResponseStatus(CREATED)
    public Version create(Principal user, @PathVariable String song_id, @Valid @RequestBody Create input) {
        return accounts.create(user.getName(), song_id, input);
    }
    @PutMapping("/versions/{version_id}")
    public Version update(Principal user, @PathVariable String version_id, @Valid @RequestBody Patch input) {
        return accounts.update(user.getName(), version_id, input);
    }
    @DeleteMapping("/versions/{version_id}")
    @ResponseStatus(NO_CONTENT)
    public void delete(Principal user, @PathVariable String version_id) { accounts.delete(user.getName(),version_id); }
}
