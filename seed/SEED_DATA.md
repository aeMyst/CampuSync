# Seed Data Reference

> ⚠️ **Development only.** These credentials are for local development

This document is the **source of truth for the seeded dataset**. It must be kept in sync with `seed.py`. Updating `seed.py` without updating this file is considered incomplete.

---

## Login Credentials

| Email                   | Password       | App Role | Notes                                                                              |
| ----------------------- | -------------- | -------- | ---------------------------------------------------------------------------------- |
| `admin@campusync.com`   | `Password123!` | `ADMIN`  | Platform admin; approves universities                                              |
| `president@ualberta.ca` | `Password123!` | `USER`   | SU President of UASU                                                               |
| `jordan@ualberta.ca`    | `Password123!` | `USER`   | SU Executive member                                                                |
| `alice@ualberta.ca`     | `Password123!` | `USER`   | SU Member; Club President of Pokemon Lovers Club                                   |
| `bob@ualberta.ca`       | `Password123!` | `USER`   | Club President of Chess Club; Exec of Pokemon Lovers Club                          |
| `carol@ualberta.ca`     | `Password123!` | `USER`   | Club President of Anime Society; member of two other clubs                         |
| `dave@ualberta.ca`      | `Password123!` | `USER`   | Club Exec of Chess Club; Member of Pokemon Lovers Club; requested Board Games Club |
| `eve@ualberta.ca`       | `Password123!` | `USER`   | Regular student; no club memberships; requested (denied) Hiking Club               |

---

## University

| Field        | Value                   |
| ------------ | ----------------------- |
| Name         | University of Alberta   |
| Email Domain | `ualberta.ca`           |
| Status       | `APPROVED`              |
| Requested By | `president@ualberta.ca` |
| Approved By  | `admin@campusync.com`   |

---

## Student Union

| Field             | Value                 |
| ----------------- | --------------------- |
| Name              | UASU                  |
| Status            | `APPROVED`            |
| Linked University | University of Alberta |

### SU Memberships

| User                    | SU Role        |
| ----------------------- | -------------- |
| `president@ualberta.ca` | `SU_PRESIDENT` |
| `jordan@ualberta.ca`    | `SU_EXEC`      |
| `alice@ualberta.ca`     | `SU_MEMBER`    |

---

## Clubs

| Name                | Acronym | Status     | Requested By        | Deny Reason               | Logo |
| ------------------- | ------- | ---------- | ------------------- | ------------------------- | ---- |
| Pokemon Lovers Club | `PLC`   | `APPROVED` | `alice@ualberta.ca` | —                         | —    |
| Chess Club          | `CC`    | `APPROVED` | `bob@ualberta.ca`   | —                         | —    |
| Anime Society       | `AS`    | `APPROVED` | `carol@ualberta.ca` | —                         | —    |
| Board Games Club    | `BGC`   | `PENDING`  | `dave@ualberta.ca`  | —                         | —    |
| Hiking Club         | `HC`    | `DENIED`   | `eve@ualberta.ca`   | Insufficient member count | —    |

### Club Memberships

| Club                | User                | Club Role        |
| ------------------- | ------------------- | ---------------- |
| Pokemon Lovers Club | `alice@ualberta.ca` | `CLUB_PRESIDENT` |
| Pokemon Lovers Club | `bob@ualberta.ca`   | `CLUB_EXEC`      |
| Pokemon Lovers Club | `carol@ualberta.ca` | `CLUB_MEMBER`    |
| Pokemon Lovers Club | `dave@ualberta.ca`  | `CLUB_MEMBER`    |
| Chess Club          | `bob@ualberta.ca`   | `CLUB_PRESIDENT` |
| Chess Club          | `dave@ualberta.ca`  | `CLUB_EXEC`      |
| Chess Club          | `carol@ualberta.ca` | `CLUB_MEMBER`    |
| Anime Society       | `carol@ualberta.ca` | `CLUB_PRESIDENT` |
| Anime Society       | `alice@ualberta.ca` | `CLUB_EXEC`      |

### Club Social Links

| Club                | Discord                           | Instagram                                |
| ------------------- | --------------------------------- | ---------------------------------------- |
| Pokemon Lovers Club | `https://discord.gg/pokemon-uofa` | `https://instagram.com/pokemonuofa`      |
| Chess Club          | `https://discord.gg/chess-uofa`   | —                                        |
| Anime Society       | `https://discord.gg/anime-uofa`   | `https://instagram.com/animesocietyuofa` |

### Club Categories (Tags)

Only `APPROVED` clubs have categories seeded.

| Club                | Categories        |
| ------------------- | ----------------- |
| Pokemon Lovers Club | Gaming, Social    |
| Chess Club          | Chess, Social     |
| Anime Society       | Anime, Social     |

### SU Social Links

| Field        | Value                              |
| ------------ | ---------------------------------- |
| Discord      | `https://discord.gg/uasu`          |
| Instagram    | `https://instagram.com/ualbertasu` |
| External URL | `https://su.ualberta.ca`           |

---

## Calendar Events

Each user has one calendar. Events are relative to the seed date and mix past (up to 14 days ago) and upcoming (up to 20 days ahead).

| User      | Event Title                 | Direction         |
| --------- | --------------------------- | ----------------- |
| admin     | Platform Launch Planning    | Past (−10 days)   |
| admin     | Admin Review Meeting        | Future (+5 days)  |
| admin     | System Maintenance Window   | Future (+14 days) |
| president | UASU General Assembly       | Past (−7 days)    |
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

---

## Tags

7 global tags used to categorise posts.

| Name   | Slug     |
| ------ | -------- |
| Gaming | `gaming` |
| Anime  | `anime`  |
| Chess  | `chess`  |
| Social | `social` |
| Study  | `study`  |
| Events | `events` |
| Sports | `sports` |

---

## Posts

8 posts spread across SU and approved clubs. Only `APPROVED` clubs produce posts.

| Title                                     | Owner               | Owner Type | Author                  | Status      | Tags           |
| ----------------------------------------- | ------------------- | ---------- | ----------------------- | ----------- | -------------- |
| Fall Welcome Week Recap                   | UASU                | SU         | `president@ualberta.ca` | `PUBLISHED` | social, events |
| Upcoming Club Fair 2025                   | UASU                | SU         | `jordan@ualberta.ca`    | `PUBLISHED` | social, events |
| Spring Semester Update                    | UASU                | SU         | `president@ualberta.ca` | `DRAFT`     | social         |
| Trading Session Recap — Week 4            | Pokemon Lovers Club | CLUB       | `alice@ualberta.ca`     | `PUBLISHED` | gaming, social |
| Monthly Pokémon Tournament — Sign Up Now! | Pokemon Lovers Club | CLUB       | `bob@ualberta.ca`       | `PUBLISHED` | gaming, events |
| Members-Only Battle Night                 | Pokemon Lovers Club | CLUB       | `alice@ualberta.ca`     | `SCHEDULED` | gaming         |
| Inter-Club Chess Tournament — Results     | Chess Club          | CLUB       | `bob@ualberta.ca`       | `PUBLISHED` | chess, events  |
| Screening Night: Spirited Away            | Anime Society       | CLUB       | `carol@ualberta.ca`     | `PUBLISHED` | anime, social  |

---

## Post Reactions

21 reactions across 6 published posts. One reaction per user per post per emoji.

| Post                                      | User                    | Emoji |
| ----------------------------------------- | ----------------------- | ----- |
| Fall Welcome Week Recap                   | `alice@ualberta.ca`     | 👍    |
| Fall Welcome Week Recap                   | `bob@ualberta.ca`       | 👍    |
| Fall Welcome Week Recap                   | `carol@ualberta.ca`     | ❤️    |
| Fall Welcome Week Recap                   | `dave@ualberta.ca`      | 🎉    |
| Upcoming Club Fair 2025                   | `alice@ualberta.ca`     | 🎉    |
| Upcoming Club Fair 2025                   | `carol@ualberta.ca`     | 👍    |
| Upcoming Club Fair 2025                   | `dave@ualberta.ca`      | 🎉    |
| Upcoming Club Fair 2025                   | `eve@ualberta.ca`       | 👍    |
| Trading Session Recap — Week 4            | `bob@ualberta.ca`       | 👍    |
| Trading Session Recap — Week 4            | `carol@ualberta.ca`     | ❤️    |
| Trading Session Recap — Week 4            | `dave@ualberta.ca`      | 🎉    |
| Monthly Pokémon Tournament — Sign Up Now! | `bob@ualberta.ca`       | 🎉    |
| Monthly Pokémon Tournament — Sign Up Now! | `carol@ualberta.ca`     | 👍    |
| Monthly Pokémon Tournament — Sign Up Now! | `dave@ualberta.ca`      | 🎉    |
| Monthly Pokémon Tournament — Sign Up Now! | `president@ualberta.ca` | 👍    |
| Inter-Club Chess Tournament — Results     | `alice@ualberta.ca`     | 👍    |
| Inter-Club Chess Tournament — Results     | `carol@ualberta.ca`     | 👍    |
| Inter-Club Chess Tournament — Results     | `president@ualberta.ca` | 🏆    |
| Screening Night: Spirited Away            | `alice@ualberta.ca`     | ❤️    |
| Screening Night: Spirited Away            | `bob@ualberta.ca`       | 👍    |
| Screening Night: Spirited Away            | `dave@ualberta.ca`      | 😂    |

---

## Post Comments

11 comments (8 top-level + 3 replies). Replies are one level deep only.

| Post                                  | Author              | Parent Comment Author | Content                                            |
| ------------------------------------- | ------------------- | --------------------- | -------------------------------------------------- |
| Fall Welcome Week Recap               | `alice@ualberta.ca` | —                     | Great event! Can't wait for more.                  |
| Fall Welcome Week Recap               | `bob@ualberta.ca`   | —                     | Agreed! The activities were really well organised. |
| Fall Welcome Week Recap               | `carol@ualberta.ca` | alice (reply)         | I had so much fun too!                             |
| Trading Session Recap — Week 4        | `bob@ualberta.ca`   | —                     | Got a shiny Eevee finally! Thanks for the session. |
| Trading Session Recap — Week 4        | `carol@ualberta.ca` | —                     | Looking forward to the next trade night.           |
| Trading Session Recap — Week 4        | `dave@ualberta.ca`  | bob (reply)           | No way! Lucky!                                     |
| Inter-Club Chess Tournament — Results | `alice@ualberta.ca` | —                     | Well played everyone!                              |
| Inter-Club Chess Tournament — Results | `carol@ualberta.ca` | —                     | The matches were intense, great turnout.           |
| Screening Night: Spirited Away        | `alice@ualberta.ca` | —                     | Spirited Away is a classic, great choice!          |
| Screening Night: Spirited Away        | `bob@ualberta.ca`   | —                     | The studio quality on the big screen was amazing.  |
| Screening Night: Spirited Away        | `dave@ualberta.ca`  | alice (reply)         | Agreed — Miyazaki is a genius.                     |

---

## Activity Log

12 historical entries written to the `activity_log` table, representing the platform actions that would have been produced if data were created through the API.

All times are relative to the seed date. Displayed in the Admin Dashboard feed and `/admin/activity` history page (admin login required).

| Activity Type          | Actor                   | Target                  | University            | Offset       |
| ---------------------- | ----------------------- | ----------------------- | --------------------- | ------------ |
| `UNIVERSITY_REQUESTED` | `president@ualberta.ca` | University of Alberta   | University of Alberta | −30 days     |
| `UNIVERSITY_APPROVED`  | `admin@campusync.com`   | University of Alberta   | University of Alberta | −28 days     |
| `STUDENT_UNION_CREATED`| `admin@campusync.com`   | UASU                    | University of Alberta | −28 days     |
| `CLUB_REQUESTED`       | `alice@ualberta.ca`     | Pokemon Lovers Club     | University of Alberta | −20 days     |
| `CLUB_APPROVED`        | `president@ualberta.ca` | Pokemon Lovers Club     | University of Alberta | −18 days     |
| `CLUB_REQUESTED`       | `bob@ualberta.ca`       | Chess Club              | University of Alberta | −15 days     |
| `CLUB_APPROVED`        | `president@ualberta.ca` | Chess Club              | University of Alberta | −13 days     |
| `CLUB_REQUESTED`       | `carol@ualberta.ca`     | Anime Society           | University of Alberta | −12 days     |
| `CLUB_APPROVED`        | `president@ualberta.ca` | Anime Society           | University of Alberta | −10 days     |
| `CLUB_REQUESTED`       | `dave@ualberta.ca`      | Board Games Club        | University of Alberta | −5 days      |
| `CLUB_REQUESTED`       | `eve@ualberta.ca`       | Hiking Club             | University of Alberta | −7 days      |
| `CLUB_DENIED`          | `president@ualberta.ca` | Hiking Club             | University of Alberta | −4 days      |
