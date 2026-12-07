package io.guitarflow.controller;

import java.util.*;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.slf4j.*;

@RestControllerAdvice
public class ApiErrors {
    private static final Logger log = LoggerFactory.getLogger(ApiErrors.class);
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<?> status(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("detail",ex.getReason()));
    }
    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<?> missing() { return ResponseEntity.status(404).body(Map.of("detail","Not Found")); }
    private Map<String,Object> issue(String source, String path, String message, String type) {
        List<Object> location = new ArrayList<>();
        location.add(source);
        if (path != null) {
            for (String part : path.replace("[",".").replace("]","").split("\\.")) {
                location.add(part.matches("[0-9]+") ? Integer.parseInt(part) : part);
            }
        }
        return Map.of("loc",location,"msg",message,"type",type);
    }
    private ResponseEntity<?> invalid(List<?> errors) {
        return ResponseEntity.unprocessableEntity().body(Map.of("detail",errors));
    }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<?> validation(MethodArgumentNotValidException ex) {
        return invalid(ex.getFieldErrors().stream().map(e -> issue("body",e.getField(), e.getDefaultMessage(),
                "NotNull".equals(e.getCode()) ? "missing" : "value_error")).toList());
    }
    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<?> malformed() { return invalid(List.of(issue("body",null,"Invalid request body","value_error"))); }
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    ResponseEntity<?> query(MethodArgumentTypeMismatchException ex) {
        return invalid(List.of(issue("query",ex.getName(),"Invalid query parameter","enum")));
    }
    @ExceptionHandler({com.mongodb.MongoException.class, org.springframework.dao.DataAccessException.class})
    ResponseEntity<?> database(Exception ex) {
        log.atError().addKeyValue("exception_type", ex.getClass().getSimpleName()).log("Database operation failed");
        return ResponseEntity.status(503).body(Map.of("detail","Database unavailable"));
    }
}
