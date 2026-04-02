package com.campusync.backend.features.university.exceptions;

public class DuplicateUniversityDomainException extends RuntimeException {

    public DuplicateUniversityDomainException(String domain) {
        super("An approved university already exists for domain: " + domain);
    }
}
