package com.campusync.backend.infrastructure.media;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "seaweedfs")
public class MediaProperties {

    private Filer filer = new Filer();
    private String publicBaseUrl = "/api/media";

    public Filer getFiler() {
        return filer;
    }

    public void setFiler(Filer filer) {
        this.filer = filer;
    }

    public String getPublicBaseUrl() {
        return publicBaseUrl;
    }

    public void setPublicBaseUrl(String publicBaseUrl) {
        this.publicBaseUrl = publicBaseUrl;
    }

    public String getFilerUrl() {
        return filer.getUrl();
    }

    public static class Filer {
        private String url = "http://seaweedfs-filer:8888";

        public String getUrl() {
            return url;
        }

        public void setUrl(String url) {
            this.url = url;
        }
    }
}
