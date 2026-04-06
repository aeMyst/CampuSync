"""
CampuSync database seed script.

Truncates all application tables and inserts a realistic development dataset.
Run from the seed/ directory after `pip install -r requirements.txt`.

WARNING: This wipes all existing data.
"""

import os
import uuid
from datetime import datetime, timedelta, timezone

import bcrypt
import psycopg2
from dotenv import load_dotenv

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env"))

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", 5432)),
    "dbname": os.getenv("POSTGRES_DB"),
    "user": os.getenv("POSTGRES_USER"),
    "password": os.getenv("POSTGRES_PASSWORD"),
}


def hash_password(plaintext: str) -> str:
    return bcrypt.hashpw(plaintext.encode(), bcrypt.gensalt(rounds=10)).decode()


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def days_ago(n: int) -> datetime:
    return now_utc() - timedelta(days=n)


def days_ahead(n: int) -> datetime:
    return now_utc() + timedelta(days=n)


# ---------------------------------------------------------------------------
# Seed data
# ---------------------------------------------------------------------------

PLAIN_PASSWORD = "Password123!"

USERS = [
    {
        "user_id": uuid.uuid4(),
        "first_name": "Admin",
        "last_name": "User",
        "email": "admin@campusync.com",
        "role": "ADMIN",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Sam",
        "last_name": "President",
        "email": "president@ualberta.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Jordan",
        "last_name": "Exec",
        "email": "jordan@ualberta.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Alice",
        "last_name": "Smith",
        "email": "alice@ualberta.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Bob",
        "last_name": "Jones",
        "email": "bob@ualberta.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Carol",
        "last_name": "White",
        "email": "carol@ualberta.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Dave",
        "last_name": "Brown",
        "email": "dave@ualberta.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Eve",
        "last_name": "Taylor",
        "email": "eve@ualberta.ca",
        "role": "USER",
    },
]

# Lookup helpers
def user(email: str) -> dict:
    return next(u for u in USERS if u["email"] == email)


TAGS = [
    {"id": uuid.uuid4(), "name": "Gaming",  "slug": "gaming"},
    {"id": uuid.uuid4(), "name": "Anime",   "slug": "anime"},
    {"id": uuid.uuid4(), "name": "Chess",   "slug": "chess"},
    {"id": uuid.uuid4(), "name": "Social",  "slug": "social"},
    {"id": uuid.uuid4(), "name": "Study",   "slug": "study"},
    {"id": uuid.uuid4(), "name": "Events",  "slug": "events"},
    {"id": uuid.uuid4(), "name": "Sports",  "slug": "sports"},
]


def tag(slug: str) -> dict:
    return next(t for t in TAGS if t["slug"] == slug)


def seed(conn):
    cur = conn.cursor()

    # -----------------------------------------------------------------------
    # Truncate all tables
    # -----------------------------------------------------------------------
    cur.execute(
        """
        TRUNCATE
            post_reactions,
            post_comments,
            post_tags,
            post_photos,
            posts,
            tags,
            club_tags,
            user_calendar_event,
            user_calendar,
            club_memberships,
            clubs,
            student_unions_memberships,
            student_unions,
            activity_log,
            universities,
            users
        RESTART IDENTITY CASCADE
        """
    )
    print("Truncated all tables.")

    # -----------------------------------------------------------------------
    # Users
    # -----------------------------------------------------------------------
    hashed = hash_password(PLAIN_PASSWORD)
    for u in USERS:
        cur.execute(
            """
            INSERT INTO users (user_id, first_name, last_name, email, password, role)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (str(u["user_id"]), u["first_name"], u["last_name"], u["email"], hashed, u["role"]),
        )
    print(f"Inserted {len(USERS)} users.")

    # -----------------------------------------------------------------------
    # University
    # -----------------------------------------------------------------------
    university_id = uuid.uuid4()
    cur.execute(
        """
        INSERT INTO universities (id, university_name, email_domain, approval_status, approved_by, requested_user_id, requested_at)
        VALUES (%s, %s, %s, %s, %s, %s, NOW() - INTERVAL '30 days')
        """,
        (
            str(university_id),
            "University of Alberta",
            "ualberta.ca",
            "APPROVED",
            str(user("admin@campusync.com")["user_id"]),
            str(user("president@ualberta.ca")["user_id"]),
        ),
    )
    print("Inserted university.")

    # -----------------------------------------------------------------------
    # Student Union
    # -----------------------------------------------------------------------
    su_id = uuid.uuid4()
    cur.execute(
        """
        INSERT INTO student_unions (id, name, university_id, status, discord_url, instagram_url, linkedin_url, external_url)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """,
        (
            str(su_id),
            "UASU",
            str(university_id),
            "APPROVED",
            "https://discord.gg/uasu",
            "https://instagram.com/ualbertasu",
            None,
            "https://su.ualberta.ca",
        ),
    )
    print("Inserted student union.")

    # -----------------------------------------------------------------------
    # SU Memberships
    # -----------------------------------------------------------------------
    su_memberships = [
        (user("president@ualberta.ca")["user_id"], "SU_PRESIDENT"),
        (user("jordan@ualberta.ca")["user_id"], "SU_EXEC"),
        (user("alice@ualberta.ca")["user_id"], "SU_MEMBER"),
    ]
    for uid, role in su_memberships:
        cur.execute(
            """
            INSERT INTO student_unions_memberships (id, student_union_id, user_id, role, join_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(su_id), str(uid), role, days_ago(60)),
        )
    print(f"Inserted {len(su_memberships)} SU memberships.")

    # -----------------------------------------------------------------------
    # Clubs
    # -----------------------------------------------------------------------
    clubs_data = [
        {
            "id": uuid.uuid4(),
            "name": "Pokemon Lovers Club",
            "acronym": "PLC",
            "description": "A club for Pokemon fans to battle, trade, and discuss everything Pokemon.",
            "status": "APPROVED",
            "requested_by": "alice@ualberta.ca",
            "deny_reason": None,
            "discord_url": "https://discord.gg/pokemon-uofa",
            "instagram_url": "https://instagram.com/pokemonuofa",
            "linkedin_url": None,
            "external_url": None,
            "logo_url": None,
            "logo_path": None,
        },
        {
            "id": uuid.uuid4(),
            "name": "Chess Club",
            "acronym": "CC",
            "description": "Competitive and casual chess for all skill levels.",
            "status": "APPROVED",
            "requested_by": "bob@ualberta.ca",
            "deny_reason": None,
            "discord_url": "https://discord.gg/chess-uofa",
            "instagram_url": None,
            "linkedin_url": None,
            "external_url": None,
            "logo_url": None,
            "logo_path": None,
        },
        {
            "id": uuid.uuid4(),
            "name": "Anime Society",
            "acronym": "AS",
            "description": "Weekly screenings and discussions of Japanese animation.",
            "status": "APPROVED",
            "requested_by": "carol@ualberta.ca",
            "deny_reason": None,
            "discord_url": "https://discord.gg/anime-uofa",
            "instagram_url": "https://instagram.com/animesocietyuofa",
            "linkedin_url": None,
            "external_url": None,
            "logo_url": None,
            "logo_path": None,
        },
        {
            "id": uuid.uuid4(),
            "name": "Board Games Club",
            "acronym": "BGC",
            "description": "Board game nights every Friday.",
            "status": "PENDING",
            "requested_by": "dave@ualberta.ca",
            "deny_reason": None,
            "discord_url": None,
            "instagram_url": None,
            "linkedin_url": None,
            "external_url": None,
            "logo_url": None,
            "logo_path": None,
        },
        {
            "id": uuid.uuid4(),
            "name": "Hiking Club",
            "acronym": "HC",
            "description": "Weekend hikes around Edmonton and the Rockies.",
            "status": "DENIED",
            "requested_by": "eve@ualberta.ca",
            "deny_reason": "Insufficient member count",
            "discord_url": None,
            "instagram_url": None,
            "linkedin_url": None,
            "external_url": None,
            "logo_url": None,
            "logo_path": None,
        },
    ]
    for c in clubs_data:
        cur.execute(
            """
            INSERT INTO clubs (id, name, acronym, description, student_union_id, status, requested_user_id, deny_reason,
                               discord_url, instagram_url, linkedin_url, external_url, logo_url, logo_path)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                str(c["id"]),
                c["name"],
                c["acronym"],
                c["description"],
                str(su_id),
                c["status"],
                str(user(c["requested_by"])["user_id"]),
                c["deny_reason"],
                c["discord_url"],
                c["instagram_url"],
                c["linkedin_url"],
                c["external_url"],
                c["logo_url"],
                c["logo_path"],
            ),
        )
    print(f"Inserted {len(clubs_data)} clubs.")

    # Shortcut lookups
    def club(name: str):
        return next(c for c in clubs_data if c["name"] == name)

    # -----------------------------------------------------------------------
    # Club Memberships
    # -----------------------------------------------------------------------
    club_memberships = [
        # Pokemon Lovers Club
        (club("Pokemon Lovers Club")["id"], user("alice@ualberta.ca")["user_id"], "CLUB_PRESIDENT"),
        (club("Pokemon Lovers Club")["id"], user("bob@ualberta.ca")["user_id"], "CLUB_EXEC"),
        (club("Pokemon Lovers Club")["id"], user("carol@ualberta.ca")["user_id"], "CLUB_MEMBER"),
        (club("Pokemon Lovers Club")["id"], user("dave@ualberta.ca")["user_id"], "CLUB_MEMBER"),
        # Chess Club
        (club("Chess Club")["id"], user("bob@ualberta.ca")["user_id"], "CLUB_PRESIDENT"),
        (club("Chess Club")["id"], user("dave@ualberta.ca")["user_id"], "CLUB_EXEC"),
        (club("Chess Club")["id"], user("carol@ualberta.ca")["user_id"], "CLUB_MEMBER"),
        # Anime Society
        (club("Anime Society")["id"], user("carol@ualberta.ca")["user_id"], "CLUB_PRESIDENT"),
        (club("Anime Society")["id"], user("alice@ualberta.ca")["user_id"], "CLUB_EXEC"),
    ]
    for cid, uid, role in club_memberships:
        cur.execute(
            """
            INSERT INTO club_memberships (id, club_id, user_id, role, join_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(cid), str(uid), role, days_ago(30)),
        )
    print(f"Inserted {len(club_memberships)} club memberships.")

    # -----------------------------------------------------------------------
    # Tags
    # -----------------------------------------------------------------------
    for t in TAGS:
        cur.execute(
            "INSERT INTO tags (id, name, slug) VALUES (%s, %s, %s)",
            (str(t["id"]), t["name"], t["slug"]),
        )
    print(f"Inserted {len(TAGS)} tags.")

    # -----------------------------------------------------------------------
    # Club Tags (categories for approved clubs) — must be after tags
    # -----------------------------------------------------------------------
    club_tags_data = [
        # Pokemon Lovers Club
        (club("Pokemon Lovers Club")["id"], tag("gaming")["id"]),
        (club("Pokemon Lovers Club")["id"], tag("social")["id"]),
        # Chess Club
        (club("Chess Club")["id"], tag("chess")["id"]),
        (club("Chess Club")["id"], tag("social")["id"]),
        # Anime Society
        (club("Anime Society")["id"], tag("anime")["id"]),
        (club("Anime Society")["id"], tag("social")["id"]),
    ]
    for cid, tid in club_tags_data:
        cur.execute(
            "INSERT INTO club_tags (id, club_id, tag_id, created_at) VALUES (%s, %s, %s, %s)",
            (str(uuid.uuid4()), str(cid), str(tid), days_ago(30)),
        )
    print(f"Inserted {len(club_tags_data)} club tags.")

    # -----------------------------------------------------------------------
    # Posts
    # -----------------------------------------------------------------------
    posts_data = [
        # SU posts
        {
            "id": uuid.uuid4(),
            "owner_type": "SU",
            "owner_id": su_id,
            "author": "president@ualberta.ca",
            "title": "Fall Welcome Week Recap",
            "content": "What an incredible week! Thank you to everyone who participated in the Fall Welcome activities. We hope you made new friends and discovered clubs you're excited about. See you at the next event!",
            "status": "PUBLISHED",
            "announce_at": None,
            "links": None,
            "recurrence_type": "NONE",
            "created_at": days_ago(5),
            "tags": ["social", "events"],
        },
        {
            "id": uuid.uuid4(),
            "owner_type": "SU",
            "owner_id": su_id,
            "author": "jordan@ualberta.ca",
            "title": "Upcoming Club Fair 2025",
            "content": "The annual Club Fair is coming on April 15th in MacHall! Over 30 clubs will be tabling. Come explore, sign up, and connect with your community. Free food while supplies last.",
            "status": "PUBLISHED",
            "announce_at": None,
            "links": '["https://ualberta.ca/events/club-fair"]',
            "recurrence_type": "NONE",
            "created_at": days_ago(2),
            "tags": ["social", "events"],
        },
        {
            "id": uuid.uuid4(),
            "owner_type": "SU",
            "owner_id": su_id,
            "author": "president@ualberta.ca",
            "title": "Spring Semester Update",
            "content": "Draft: This post will cover upcoming SU initiatives for the spring semester, including new club support programs and funding opportunities.",
            "status": "DRAFT",
            "announce_at": None,
            "links": None,
            "recurrence_type": "NONE",
            "created_at": days_ago(1),
            "tags": ["social"],
        },
        # Pokemon Lovers Club posts
        {
            "id": uuid.uuid4(),
            "owner_type": "CLUB",
            "owner_id": club("Pokemon Lovers Club")["id"],
            "author": "alice@ualberta.ca",
            "title": "Trading Session Recap \u2014 Week 4",
            "content": "Another fantastic trading night! We saw some rare Pok\u00e9mon change hands and everyone brought their A-game. Shoutout to Dave for his legendary trades. Next session is in two weeks.",
            "status": "PUBLISHED",
            "announce_at": None,
            "links": None,
            "recurrence_type": "NONE",
            "created_at": days_ago(8),
            "tags": ["gaming", "social"],
        },
        {
            "id": uuid.uuid4(),
            "owner_type": "CLUB",
            "owner_id": club("Pokemon Lovers Club")["id"],
            "author": "bob@ualberta.ca",
            "title": "Monthly Pok\u00e9mon Tournament \u2014 Sign Up Now!",
            "content": "Our monthly in-person tournament is happening April 20th at ICT 102. Single-elimination, bring your best team. Prizes for top 3 finishers! Sign up link below.",
            "status": "PUBLISHED",
            "announce_at": None,
            "links": '["https://forms.google.com/pokemon-tournament"]',
            "recurrence_type": "NONE",
            "created_at": days_ago(3),
            "tags": ["gaming", "events"],
        },
        {
            "id": uuid.uuid4(),
            "owner_type": "CLUB",
            "owner_id": club("Pokemon Lovers Club")["id"],
            "author": "alice@ualberta.ca",
            "title": "Members-Only Battle Night",
            "content": "Exclusive battle night for club members only. Bring your strongest teams \u2014 this one\u2019s competitive. Location: ICT 120. RSVP required.",
            "status": "SCHEDULED",
            "announce_at": days_ahead(7),
            "links": None,
            "recurrence_type": "NONE",
            "created_at": days_ago(1),
            "tags": ["gaming"],
        },
        # Chess Club post
        {
            "id": uuid.uuid4(),
            "owner_type": "CLUB",
            "owner_id": club("Chess Club")["id"],
            "author": "bob@ualberta.ca",
            "title": "Inter-Club Chess Tournament \u2014 Results",
            "content": "The tournament was a huge success with 24 participants across 6 clubs. Congratulations to our own Dave Brown for reaching the semi-finals! Full bracket and standings posted on the Discord.",
            "status": "PUBLISHED",
            "announce_at": None,
            "links": None,
            "recurrence_type": "NONE",
            "created_at": days_ago(10),
            "tags": ["chess", "events"],
        },
        # Anime Society post
        {
            "id": uuid.uuid4(),
            "owner_type": "CLUB",
            "owner_id": club("Anime Society")["id"],
            "author": "carol@ualberta.ca",
            "title": "Screening Night: Spirited Away",
            "content": "Last week\u2019s Miyazaki night was magical! We watched Spirited Away on the big screen with 30+ members attending. Next screening: Princess Mononoke \u2014 April 18th, EEEL 161, 7 PM.",
            "status": "PUBLISHED",
            "announce_at": None,
            "links": None,
            "recurrence_type": "NONE",
            "created_at": days_ago(6),
            "tags": ["anime", "social"],
        },
    ]
    for p in posts_data:
        created = p["created_at"]
        cur.execute(
            """
            INSERT INTO posts (id, owner_type, owner_id, author_id, title, content, announce_at,
                               status, links, recurrence_type, recurrence_interval, recurrence_end_at,
                               parent_post_id, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                str(p["id"]),
                p["owner_type"],
                str(p["owner_id"]),
                str(user(p["author"])["user_id"]),
                p["title"],
                p["content"],
                p.get("announce_at"),
                p["status"],
                p.get("links"),
                p["recurrence_type"],
                None,
                None,
                None,
                created,
                created,
            ),
        )
    print(f"Inserted {len(posts_data)} posts.")

    def post_by_title(title: str) -> dict:
        return next(p for p in posts_data if p["title"] == title)

    # -----------------------------------------------------------------------
    # Post Tags
    # -----------------------------------------------------------------------
    post_tag_count = 0
    for p in posts_data:
        for slug in p["tags"]:
            cur.execute(
                "INSERT INTO post_tags (id, post_id, tag_id) VALUES (%s, %s, %s)",
                (str(uuid.uuid4()), str(p["id"]), str(tag(slug)["id"])),
            )
            post_tag_count += 1
    print(f"Inserted {post_tag_count} post tags.")

    # -----------------------------------------------------------------------
    # Post Reactions
    # -----------------------------------------------------------------------
    reactions = [
        # Fall Welcome Week Recap
        ("Fall Welcome Week Recap",                        "alice@ualberta.ca",     "\U0001f44d"),
        ("Fall Welcome Week Recap",                        "bob@ualberta.ca",       "\U0001f44d"),
        ("Fall Welcome Week Recap",                        "carol@ualberta.ca",     "\u2764\ufe0f"),
        ("Fall Welcome Week Recap",                        "dave@ualberta.ca",      "\U0001f389"),
        # Upcoming Club Fair 2025
        ("Upcoming Club Fair 2025",                        "alice@ualberta.ca",     "\U0001f389"),
        ("Upcoming Club Fair 2025",                        "carol@ualberta.ca",     "\U0001f44d"),
        ("Upcoming Club Fair 2025",                        "dave@ualberta.ca",      "\U0001f389"),
        ("Upcoming Club Fair 2025",                        "eve@ualberta.ca",       "\U0001f44d"),
        # Trading Session Recap
        ("Trading Session Recap \u2014 Week 4",            "bob@ualberta.ca",       "\U0001f44d"),
        ("Trading Session Recap \u2014 Week 4",            "carol@ualberta.ca",     "\u2764\ufe0f"),
        ("Trading Session Recap \u2014 Week 4",            "dave@ualberta.ca",      "\U0001f389"),
        # Monthly Pokemon Tournament
        ("Monthly Pok\u00e9mon Tournament \u2014 Sign Up Now!", "bob@ualberta.ca",       "\U0001f389"),
        ("Monthly Pok\u00e9mon Tournament \u2014 Sign Up Now!", "carol@ualberta.ca",     "\U0001f44d"),
        ("Monthly Pok\u00e9mon Tournament \u2014 Sign Up Now!", "dave@ualberta.ca",      "\U0001f389"),
        ("Monthly Pok\u00e9mon Tournament \u2014 Sign Up Now!", "president@ualberta.ca", "\U0001f44d"),
        # Inter-Club Chess Tournament
        ("Inter-Club Chess Tournament \u2014 Results",     "alice@ualberta.ca",     "\U0001f44d"),
        ("Inter-Club Chess Tournament \u2014 Results",     "carol@ualberta.ca",     "\U0001f44d"),
        ("Inter-Club Chess Tournament \u2014 Results",     "president@ualberta.ca", "\U0001f3c6"),
        # Screening Night: Spirited Away
        ("Screening Night: Spirited Away",                 "alice@ualberta.ca",     "\u2764\ufe0f"),
        ("Screening Night: Spirited Away",                 "bob@ualberta.ca",       "\U0001f44d"),
        ("Screening Night: Spirited Away",                 "dave@ualberta.ca",      "\U0001f602"),
    ]
    for post_title, email, emoji in reactions:
        p = post_by_title(post_title)
        cur.execute(
            """
            INSERT INTO post_reactions (id, post_id, user_id, emoji, created_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(p["id"]), str(user(email)["user_id"]), emoji, now_utc()),
        )
    print(f"Inserted {len(reactions)} post reactions.")

    # -----------------------------------------------------------------------
    # Post Comments
    # -----------------------------------------------------------------------
    comment_ids: dict = {}
    top_level_comments = [
        # Fall Welcome Week Recap
        ("c_welcome_alice", "Fall Welcome Week Recap",                    "alice@ualberta.ca",  "Great event! Can't wait for more.",                          days_ago(4)),
        ("c_welcome_bob",   "Fall Welcome Week Recap",                    "bob@ualberta.ca",    "Agreed! The activities were really well organised.",          days_ago(4)),
        # Trading Session Recap
        ("c_trade_bob",     "Trading Session Recap \u2014 Week 4",        "bob@ualberta.ca",    "Got a shiny Eevee finally! Thanks for the session.",         days_ago(7)),
        ("c_trade_carol",   "Trading Session Recap \u2014 Week 4",        "carol@ualberta.ca",  "Looking forward to the next trade night.",                   days_ago(7)),
        # Inter-Club Chess Tournament
        ("c_chess_alice",   "Inter-Club Chess Tournament \u2014 Results", "alice@ualberta.ca",  "Well played everyone!",                                      days_ago(9)),
        ("c_chess_carol",   "Inter-Club Chess Tournament \u2014 Results", "carol@ualberta.ca",  "The matches were intense, great turnout.",                   days_ago(8)),
        # Screening Night: Spirited Away
        ("c_anime_alice",   "Screening Night: Spirited Away",             "alice@ualberta.ca",  "Spirited Away is a classic, great choice!",                  days_ago(5)),
        ("c_anime_bob",     "Screening Night: Spirited Away",             "bob@ualberta.ca",    "The studio quality on the big screen was amazing.",          days_ago(5)),
    ]
    replies = [
        ("Fall Welcome Week Recap",                    "carol@ualberta.ca", "c_welcome_alice", "I had so much fun too!",               days_ago(3)),
        ("Trading Session Recap \u2014 Week 4",        "dave@ualberta.ca",  "c_trade_bob",     "No way! Lucky!",                       days_ago(6)),
        ("Screening Night: Spirited Away",             "dave@ualberta.ca",  "c_anime_alice",   "Agreed \u2014 Miyazaki is a genius.",   days_ago(4)),
    ]
    for key, post_title, email, content, created_at in top_level_comments:
        cid = uuid.uuid4()
        comment_ids[key] = cid
        p = post_by_title(post_title)
        cur.execute(
            """
            INSERT INTO post_comments (id, post_id, author_id, parent_comment_id, content, created_at)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (str(cid), str(p["id"]), str(user(email)["user_id"]), None, content, created_at),
        )
    for post_title, email, parent_key, content, created_at in replies:
        p = post_by_title(post_title)
        cur.execute(
            """
            INSERT INTO post_comments (id, post_id, author_id, parent_comment_id, content, created_at)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(p["id"]), str(user(email)["user_id"]), str(comment_ids[parent_key]), content, created_at),
        )
    total_comments = len(top_level_comments) + len(replies)
    print(f"Inserted {total_comments} post comments.")

    # -----------------------------------------------------------------------
    # Calendars (1 per user)
    # -----------------------------------------------------------------------
    calendars = {}
    for u in USERS:
        cal_id = uuid.uuid4()
        calendars[u["email"]] = cal_id
        cur.execute(
            "INSERT INTO user_calendar (calendar_id, user_id) VALUES (%s, %s)",
            (str(cal_id), str(u["user_id"])),
        )
    print(f"Inserted {len(calendars)} calendars.")

    # -----------------------------------------------------------------------
    # Calendar Events (~20 total)
    # -----------------------------------------------------------------------
    events = [
        # admin
        ("admin@campusync.com", "Platform Launch Planning", "Boardroom A", days_ago(10), days_ago(10) + timedelta(hours=2), "Planning session for the platform launch."),
        ("admin@campusync.com", "Admin Review Meeting", "Online", days_ahead(5), days_ahead(5) + timedelta(hours=1), "Monthly platform review."),
        ("admin@campusync.com", "System Maintenance Window", "Server Room", days_ahead(14), days_ahead(14) + timedelta(hours=3), "Scheduled downtime for upgrades."),
        # president
        ("president@ualberta.ca", "UASU General Assembly", "MacEwan Hall", days_ago(7), days_ago(7) + timedelta(hours=2), "Quarterly general assembly."),
        ("president@ualberta.ca", "Welcome Event Planning", "SU Office", days_ahead(3), days_ahead(3) + timedelta(hours=1, minutes=30), "Plan the semester welcome event."),
        ("president@ualberta.ca", "Budget Review", "SU Boardroom", days_ahead(10), days_ahead(10) + timedelta(hours=2), "Annual budget review with executives."),
        # exec
        ("jordan@ualberta.ca", "Club Liaison Meeting", "SU Room 201", days_ago(5), days_ago(5) + timedelta(hours=1), "Check in with club presidents."),
        ("jordan@ualberta.ca", "Event Coordination", "Online", days_ahead(7), days_ahead(7) + timedelta(hours=1, minutes=30), "Coordinating inter-club events."),
        # alice
        ("alice@ualberta.ca", "Pokemon Lovers Club Meeting", "ICT 102", days_ago(3), days_ago(3) + timedelta(hours=2), "Weekly club meeting and trading session."),
        ("alice@ualberta.ca", "SU Member Briefing", "SU Lounge", days_ahead(2), days_ahead(2) + timedelta(hours=1), "SU membership briefing."),
        ("alice@ualberta.ca", "Exam Prep Session", "Library", days_ahead(20), days_ahead(20) + timedelta(hours=3), "Group study for finals."),
        # bob
        ("bob@ualberta.ca", "Chess Tournament Prep", "MSC 325", days_ago(14), days_ago(14) + timedelta(hours=2), "Practice rounds before the tournament."),
        ("bob@ualberta.ca", "Chess Club Exec Meeting", "ICT 108", days_ahead(4), days_ahead(4) + timedelta(hours=1), "Exec planning for next semester."),
        # carol
        ("carol@ualberta.ca", "Anime Society Screening", "EEEL 161", days_ago(2), days_ago(2) + timedelta(hours=3), "Weekly anime screening night."),
        ("carol@ualberta.ca", "Club Treasurer Workshop", "SU Office", days_ahead(6), days_ahead(6) + timedelta(hours=1, minutes=30), "Budgeting workshop for club executives."),
        ("carol@ualberta.ca", "Trivia Night", "MacHall", days_ahead(12), days_ahead(12) + timedelta(hours=2), "Inter-club trivia night."),
        # dave
        ("dave@ualberta.ca", "Board Games Club Kickoff", "SU Games Room", days_ahead(1), days_ahead(1) + timedelta(hours=3), "First meeting for the new club."),
        ("dave@ualberta.ca", "Chess Club Practice", "MSC 325", days_ago(4), days_ago(4) + timedelta(hours=2), "Regular practice session."),
        # eve
        ("eve@ualberta.ca", "Study Group - CPSC 331", "Library Room 4", days_ago(1), days_ago(1) + timedelta(hours=2), "Study session for algorithms midterm."),
        ("eve@ualberta.ca", "Hiking Trip Planning", "Online", days_ahead(8), days_ahead(8) + timedelta(hours=1), "Plan the spring hiking trip."),
    ]
    for email, title, location, start_at, end_at, description in events:
        cur.execute(
            """
            INSERT INTO user_calendar_event (event_id, calendar_id, title, location, start_at, end_at, description, source_type)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                str(uuid.uuid4()),
                str(calendars[email]),
                title,
                location,
                start_at,
                end_at,
                description,
                "manual",
            ),
        )
    print(f"Inserted {len(events)} calendar events.")

    # -----------------------------------------------------------------------
    # Activity Log (historical entries matching what the service layer would
    # have written if data were created through the API)
    # -----------------------------------------------------------------------
    admin_id = user("admin@campusync.com")["user_id"]
    president_id = user("president@ualberta.ca")["user_id"]
    alice_id = user("alice@ualberta.ca")["user_id"]
    bob_id = user("bob@ualberta.ca")["user_id"]
    carol_id = user("carol@ualberta.ca")["user_id"]
    dave_id = user("dave@ualberta.ca")["user_id"]
    eve_id = user("eve@ualberta.ca")["user_id"]

    activity_entries = [
        # University workflow
        (
            "UNIVERSITY_REQUESTED",
            president_id, "Sam President",
            university_id, "University of Alberta",
            university_id, "University of Alberta",
            days_ago(30),
        ),
        (
            "UNIVERSITY_APPROVED",
            admin_id, "Admin User",
            university_id, "University of Alberta",
            university_id, "University of Alberta",
            days_ago(28),
        ),
        # Student Union
        (
            "STUDENT_UNION_CREATED",
            admin_id, "Admin User",
            su_id, "UASU",
            university_id, "University of Alberta",
            days_ago(28),
        ),
        # Club — Pokemon Lovers Club
        (
            "CLUB_REQUESTED",
            alice_id, "Alice Smith",
            club("Pokemon Lovers Club")["id"], "Pokemon Lovers Club",
            university_id, "University of Alberta",
            days_ago(20),
        ),
        (
            "CLUB_APPROVED",
            president_id, "Sam President",
            club("Pokemon Lovers Club")["id"], "Pokemon Lovers Club",
            university_id, "University of Alberta",
            days_ago(18),
        ),
        # Club — Chess Club
        (
            "CLUB_REQUESTED",
            bob_id, "Bob Jones",
            club("Chess Club")["id"], "Chess Club",
            university_id, "University of Alberta",
            days_ago(15),
        ),
        (
            "CLUB_APPROVED",
            president_id, "Sam President",
            club("Chess Club")["id"], "Chess Club",
            university_id, "University of Alberta",
            days_ago(13),
        ),
        # Club — Anime Society
        (
            "CLUB_REQUESTED",
            carol_id, "Carol White",
            club("Anime Society")["id"], "Anime Society",
            university_id, "University of Alberta",
            days_ago(12),
        ),
        (
            "CLUB_APPROVED",
            president_id, "Sam President",
            club("Anime Society")["id"], "Anime Society",
            university_id, "University of Alberta",
            days_ago(10),
        ),
        # Club — Board Games Club (still PENDING)
        (
            "CLUB_REQUESTED",
            dave_id, "Dave Brown",
            club("Board Games Club")["id"], "Board Games Club",
            university_id, "University of Alberta",
            days_ago(5),
        ),
        # Club — Hiking Club (DENIED)
        (
            "CLUB_REQUESTED",
            eve_id, "Eve Taylor",
            club("Hiking Club")["id"], "Hiking Club",
            university_id, "University of Alberta",
            days_ago(7),
        ),
        (
            "CLUB_DENIED",
            president_id, "Sam President",
            club("Hiking Club")["id"], "Hiking Club",
            university_id, "University of Alberta",
            days_ago(4),
        ),
    ]
    for (
        activity_type,
        actor_user_id, actor_name,
        target_id, target_name,
        univ_id, univ_name,
        occurred_at,
    ) in activity_entries:
        cur.execute(
            """
            INSERT INTO activity_log
                (id, activity_type, actor_user_id, actor_name,
                 target_id, target_name, university_id, university_name, occurred_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                str(uuid.uuid4()),
                activity_type,
                str(actor_user_id),
                actor_name,
                str(target_id),
                target_name,
                str(univ_id),
                univ_name,
                occurred_at,
            ),
        )
    print(f"Inserted {len(activity_entries)} activity log entries.")

    conn.commit()
    cur.close()


if __name__ == "__main__":
    print("Connecting to database...")
    conn = psycopg2.connect(**DB_CONFIG)
    try:
        seed(conn)
        print("\nSeeding complete.")
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
