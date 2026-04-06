package com.campusync.backend.infrastructure.media;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/** HTTP wrapper around the SeaweedFS filer REST API. Reusable across all entity types. */
@Component
public class SeaweedFsClient {

    private final RestClient restClient;

    public SeaweedFsClient(MediaProperties props) {
        this.restClient = RestClient.builder()
                .baseUrl(props.getFilerUrl())
                .build();
    }

    public void put(String path, byte[] data, String contentType) {
        restClient.put()
                .uri(path)
                .contentType(MediaType.parseMediaType(contentType))
                .body(data)
                .retrieve()
                .toBodilessEntity();
    }

    // Content-Type is preserved from the filer response; falls back to octet-stream if absent.
    // Bytes are read inside the exchange lambda so the connection is still open when we read them.
    public ResponseEntity<Resource> get(String path) {
        return restClient.get()
                .uri(path)
                .exchange((request, response) -> {
                    if (!response.getStatusCode().is2xxSuccessful()) {
                        return ResponseEntity.status(response.getStatusCode()).<Resource>build();
                    }
                    HttpHeaders headers = response.getHeaders();
                    String ct = headers.getFirst(HttpHeaders.CONTENT_TYPE);
                    if (ct == null) ct = "application/octet-stream";
                    // Read all bytes eagerly before the connection closes
                    byte[] bytes = response.getBody().readAllBytes();
                    Resource body = new ByteArrayResource(bytes);

                    return ResponseEntity.ok()
                            .header(HttpHeaders.CONTENT_TYPE, ct)
                            .body(new ByteArrayResource(bytes));
                });
    }

    public void delete(String path) {
        restClient.delete()
                .uri(path)
                .retrieve()
                .toBodilessEntity();
    }
}
