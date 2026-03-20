# Seed Data Reference

> ⚠️ **Development only.** These credentials are for local development

This document is the **source of truth for the seeded dataset**. It must be kept in sync with `seed.py`. Updating `seed.py` without updating this file is considered incomplete.

---

## Login Credentials

| Email                   | Password       | App Role | Notes                                                                              |
| ----------------------- | -------------- | -------- | ---------------------------------------------------------------------------------- |
| `admin@campusync.com`   | `Password123!` | `ADMIN`  | Platform admin; approves universities                                              |
| `president@ucalgary.ca` | `Password123!` | `USER`   | SU President of UCSU                                                               |
| `exec@ucalgary.ca`      | `Password123!` | `USER`   | SU Executive member                                                                |
| `alice@ucalgary.ca`     | `Password123!` | `USER`   | SU Member; Club President of Pokemon Lovers Club                                   |
| `bob@ucalgary.ca`       | `Password123!` | `USER`   | Club President of Chess Club; Exec of Pokemon Lovers Club                          |
| `carol@ucalgary.ca`     | `Password123!` | `USER`   | Club President of Anime Society; member of two other clubs                         |
| `dave@ucalgary.ca`      | `Password123!` | `USER`   | Club Exec of Chess Club; Member of Pokemon Lovers Club; requested Board Games Club |
| `eve@ucalgary.ca`       | `Password123!` | `USER`   | Regular student; no club memberships; requested (denied) Hiking Club               |

---

## University

| Field        | Value                   |
| ------------ | ----------------------- |
| Name         | University of Calgary   |
| Email Domain | `ucalgary.ca`           |
| Status       | `APPROVED`              |
| Requested By | `president@ucalgary.ca` |
| Approved By  | `admin@campusync.com`   |

---

## Student Union

| Field             | Value                 |
| ----------------- | --------------------- |
| Name              | UCSU                  |
| Status            | `APPROVED`            |
| Linked University | University of Calgary |

### SU Memberships

| User                    | SU Role        |
| ----------------------- | -------------- |
| `president@ucalgary.ca` | `SU_PRESIDENT` |
| `exec@ucalgary.ca`      | `SU_EXEC`      |
| `alice@ucalgary.ca`     | `SU_MEMBER`    |

---

## Clubs

| Name                | Status     | Requested By        | Deny Reason               |
| ------------------- | ---------- | ------------------- | ------------------------- |
| Pokemon Lovers Club | `APPROVED` | `alice@ucalgary.ca` | —                         |
| Chess Club          | `APPROVED` | `bob@ucalgary.ca`   | —                         |
| Anime Society       | `APPROVED` | `carol@ucalgary.ca` | —                         |
| Board Games Club    | `PENDING`  | `dave@ucalgary.ca`  | —                         |
| Hiking Club         | `DENIED`   | `eve@ucalgary.ca`   | Insufficient member count |

### Club Memberships

| Club                | User                | Club Role        |
| ------------------- | ------------------- | ---------------- |
| Pokemon Lovers Club | `alice@ucalgary.ca` | `CLUB_PRESIDENT` |
| Pokemon Lovers Club | `bob@ucalgary.ca`   | `CLUB_EXEC`      |
| Pokemon Lovers Club | `carol@ucalgary.ca` | `CLUB_MEMBER`    |
| Pokemon Lovers Club | `dave@ucalgary.ca`  | `CLUB_MEMBER`    |
| Chess Club          | `bob@ucalgary.ca`   | `CLUB_PRESIDENT` |
| Chess Club          | `dave@ucalgary.ca`  | `CLUB_EXEC`      |
| Chess Club          | `carol@ucalgary.ca` | `CLUB_MEMBER`    |
| Anime Society       | `carol@ucalgary.ca` | `CLUB_PRESIDENT` |
| Anime Society       | `alice@ucalgary.ca` | `CLUB_EXEC`      |

---

## Calendar Events

Each user has one calendar. Events are relative to the seed date and mix past (up to 14 days ago) and upcoming (up to 20 days ahead).

| User      | Event Title                 | Direction         |
| --------- | --------------------------- | ----------------- |
| admin     | Platform Launch Planning    | Past (−10 days)   |
| admin     | Admin Review Meeting        | Future (+5 days)  |
| admin     | System Maintenance Window   | Future (+14 days) |
| president | UCSU General Assembly       | Past (−7 days)    |
| president | Welcome Event Planning      | Future (+3 days)  |
| president | Budget Review               | Future (+10 days) |
| exec      | Club Liaison Meeting        | Past (−5 days)    |
| exec      | Event Coordination          | Future (+7 days)  |
| alice     | Pokemon Lovers Club Meeting | Past (−3 days)    |
| alice     | SU Member Briefing          | Future (+2 days)  |
| alice     | Exam Prep Session           | Future (+20 days) |
| bob       | Chess Tournament Prep       | Past (−14 days)   |
| bob       | Chess Club Exec Meeting     | Future (+4 days)  |
| carol     | Anime Society Screening     | Past (−2 days)    |
| carol     | Club Treasurer Workshop     | Future (+6 days)  |
| carol     | Trivia Night                | Future (+12 days) |
| dave      | Board Games Club Kickoff    | Future (+1 day)   |
| dave      | Chess Club Practice         | Past (−4 days)    |
| eve       | Study Group - CPSC 331      | Past (−1 day)     |
| eve       | Hiking Trip Planning        | Future (+8 days)  |
