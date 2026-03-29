# Seed Data Reference

> ⚠️ **Development only.** These credentials are for local development

This document is the **source of truth for the seeded dataset**. It must be kept in sync with `seed.py`. Updating `seed.py` without updating this file is considered incomplete.

---

## Login Credentials

| Email                   | Password       | App Role | Notes                                                                              |
| ----------------------- | -------------- | -------- | ---------------------------------------------------------------------------------- |
| `admin@campusync.com`   | `Password123!` | `ADMIN`  | Platform admin; approves universities                                              |
| `president@ucalgary.ca` | `Password123!` | `USER`   | SU President of UCSU                                                               |
| `jordan@ucalgary.ca`    | `Password123!` | `USER`   | SU Executive member                                                                |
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
| `jordan@ucalgary.ca`    | `SU_EXEC`      |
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

### Club Social Links

| Club                | Discord                           | Instagram                                |
| ------------------- | --------------------------------- | ---------------------------------------- |
| Pokemon Lovers Club | `https://discord.gg/pokemon-uofc` | `https://instagram.com/pokemonuofc`      |
| Chess Club          | `https://discord.gg/chess-uofc`   | —                                        |
| Anime Society       | `https://discord.gg/anime-uofc`   | `https://instagram.com/animesocietyuofc` |

### SU Social Links

| Field        | Value                              |
| ------------ | ---------------------------------- |
| Discord      | `https://discord.gg/ucsu`          |
| Instagram    | `https://instagram.com/ucalgarysu` |
| External URL | `https://su.ucalgary.ca`           |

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
| Fall Welcome Week Recap                   | UCSU                | SU         | `president@ucalgary.ca` | `PUBLISHED` | social, events |
| Upcoming Club Fair 2025                   | UCSU                | SU         | `jordan@ucalgary.ca`    | `PUBLISHED` | social, events |
| Spring Semester Update                    | UCSU                | SU         | `president@ucalgary.ca` | `DRAFT`     | social         |
| Trading Session Recap — Week 4            | Pokemon Lovers Club | CLUB       | `alice@ucalgary.ca`     | `PUBLISHED` | gaming, social |
| Monthly Pokémon Tournament — Sign Up Now! | Pokemon Lovers Club | CLUB       | `bob@ucalgary.ca`       | `PUBLISHED` | gaming, events |
| Members-Only Battle Night                 | Pokemon Lovers Club | CLUB       | `alice@ucalgary.ca`     | `SCHEDULED` | gaming         |
| Inter-Club Chess Tournament — Results     | Chess Club          | CLUB       | `bob@ucalgary.ca`       | `PUBLISHED` | chess, events  |
| Screening Night: Spirited Away            | Anime Society       | CLUB       | `carol@ucalgary.ca`     | `PUBLISHED` | anime, social  |

---

## Post Reactions

21 reactions across 6 published posts. One reaction per user per post per emoji.

| Post                                      | User                    | Emoji |
| ----------------------------------------- | ----------------------- | ----- |
| Fall Welcome Week Recap                   | `alice@ucalgary.ca`     | 👍    |
| Fall Welcome Week Recap                   | `bob@ucalgary.ca`       | 👍    |
| Fall Welcome Week Recap                   | `carol@ucalgary.ca`     | ❤️    |
| Fall Welcome Week Recap                   | `dave@ucalgary.ca`      | 🎉    |
| Upcoming Club Fair 2025                   | `alice@ucalgary.ca`     | 🎉    |
| Upcoming Club Fair 2025                   | `carol@ucalgary.ca`     | 👍    |
| Upcoming Club Fair 2025                   | `dave@ucalgary.ca`      | 🎉    |
| Upcoming Club Fair 2025                   | `eve@ucalgary.ca`       | 👍    |
| Trading Session Recap — Week 4            | `bob@ucalgary.ca`       | 👍    |
| Trading Session Recap — Week 4            | `carol@ucalgary.ca`     | ❤️    |
| Trading Session Recap — Week 4            | `dave@ucalgary.ca`      | 🎉    |
| Monthly Pokémon Tournament — Sign Up Now! | `bob@ucalgary.ca`       | 🎉    |
| Monthly Pokémon Tournament — Sign Up Now! | `carol@ucalgary.ca`     | 👍    |
| Monthly Pokémon Tournament — Sign Up Now! | `dave@ucalgary.ca`      | 🎉    |
| Monthly Pokémon Tournament — Sign Up Now! | `president@ucalgary.ca` | 👍    |
| Inter-Club Chess Tournament — Results     | `alice@ucalgary.ca`     | 👍    |
| Inter-Club Chess Tournament — Results     | `carol@ucalgary.ca`     | 👍    |
| Inter-Club Chess Tournament — Results     | `president@ucalgary.ca` | 🏆    |
| Screening Night: Spirited Away            | `alice@ucalgary.ca`     | ❤️    |
| Screening Night: Spirited Away            | `bob@ucalgary.ca`       | 👍    |
| Screening Night: Spirited Away            | `dave@ucalgary.ca`      | 😂    |

---

## Post Comments

11 comments (8 top-level + 3 replies). Replies are one level deep only.

| Post                                  | Author              | Parent Comment Author | Content                                            |
| ------------------------------------- | ------------------- | --------------------- | -------------------------------------------------- |
| Fall Welcome Week Recap               | `alice@ucalgary.ca` | —                     | Great event! Can't wait for more.                  |
| Fall Welcome Week Recap               | `bob@ucalgary.ca`   | —                     | Agreed! The activities were really well organised. |
| Fall Welcome Week Recap               | `carol@ucalgary.ca` | alice (reply)         | I had so much fun too!                             |
| Trading Session Recap — Week 4        | `bob@ucalgary.ca`   | —                     | Got a shiny Eevee finally! Thanks for the session. |
| Trading Session Recap — Week 4        | `carol@ucalgary.ca` | —                     | Looking forward to the next trade night.           |
| Trading Session Recap — Week 4        | `dave@ucalgary.ca`  | bob (reply)           | No way! Lucky!                                     |
| Inter-Club Chess Tournament — Results | `alice@ucalgary.ca` | —                     | Well played everyone!                              |
| Inter-Club Chess Tournament — Results | `carol@ucalgary.ca` | —                     | The matches were intense, great turnout.           |
| Screening Night: Spirited Away        | `alice@ucalgary.ca` | —                     | Spirited Away is a classic, great choice!          |
| Screening Night: Spirited Away        | `bob@ucalgary.ca`   | —                     | The studio quality on the big screen was amazing.  |
| Screening Night: Spirited Away        | `dave@ucalgary.ca`  | alice (reply)         | Agreed — Miyazaki is a genius.                     |
