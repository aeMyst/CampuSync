"""
seed_ualberta.py — Seeds the University of Alberta dataset.

Called by seed.py after truncating all tables.
All UUIDs are fixed constants from seed_common so upload_media.py can
resolve SeaweedFS paths without querying the DB.
"""

import uuid
from datetime import datetime, timedelta, timezone

from seed_common import (
    now_utc, days_ago, days_ahead, expand_weekly_class, PLAIN_PASSWORD, hash_password,
    # Users
    ADMIN_ID, PRESIDENT_UA_ID, JORDAN_UA_ID, ALICE_UA_ID, BOB_UA_ID,
    CAROL_UA_ID, DAVE_UA_ID, EVE_UA_ID,
    FATIMA_UA_ID, MARCUS_UA_ID, PRIYA_UA_ID, TYLER_UA_ID, AISHA_UA_ID,
    JAKE_UA_ID, MEI_UA_ID, OMAR_UA_ID, CHLOE_UA_ID, ETHAN_UA_ID,
    NADIA_UA_ID, SAM_UA_ID,
    # Batch 1 additional students
    LUCAS_UA_ID, SARA_UA_ID, FELIX_UA_ID, GRACE_UA_ID, NOAH_UA_ID,
    DIANA_UA_ID, RYAN_UA_ID, AMY_UA_ID, KAI_UA_ID, ZOE_UA_ID,
    # Batch 2 additional students
    FION_UA_ID, LYCHELLE_UA_ID, PETER_UA_ID, KAYLEE_UA_ID, JIN_UA_ID,
    AMARA_UA_ID, RAFAEL_UA_ID, INGRID_UA_ID, HASSAN_UA_ID, LILY_UA_ID,
    # University / SU
    UNIV_UA_ID, SU_UA_ID,
    # Tags
    TAG_GAMING_ID, TAG_ANIME_ID, TAG_CHESS_ID, TAG_SOCIAL_ID,
    TAG_STUDY_ID, TAG_EVENTS_ID, TAG_SPORTS_ID,
    # Clubs
    CLUB_PLC_ID, CLUB_CHESS_UA_ID, CLUB_ANIME_UA_ID, CLUB_BGC_UA_ID, CLUB_HC_UA_ID,
    # Posts (regular)
    POST_UA_WELCOME_ID, POST_UA_FAIR_ID, POST_UA_SPRING_UPDATE_ID,
    POST_UA_PLC_TRADING_ID, POST_UA_PLC_TOURNEY_ID, POST_UA_PLC_BATTLE_ID,
    POST_UA_CHESS_RESULTS_ID, POST_UA_ANIME_SCREENING_ID,
    # Posts (event)
    POST_UA_EV_ENG_WEEK_ID, POST_UA_EV_PLC_TOURNEY_ID, POST_UA_EV_CHESS_CHAMP_ID,
    POST_UA_EV_ANIME_ID, POST_UA_EV_CLEANUP_ID,
)


def seed_ualberta(cur):
    _seed_users(cur)
    _seed_university(cur)
    _seed_su(cur)
    _seed_su_memberships(cur)
    _seed_clubs(cur)
    _seed_club_memberships(cur)
    _seed_tags(cur)
    _seed_club_tags(cur)
    _seed_posts(cur)
    _seed_post_tags(cur)
    _seed_post_reactions(cur)
    _seed_post_comments(cur)
    _seed_calendars(cur)
    _seed_calendar_events(cur)
    _seed_activity_log(cur)


# ---------------------------------------------------------------------------
# Users  (admin + UAlberta-specific)
# ---------------------------------------------------------------------------

_USERS = [
    {"user_id": ADMIN_ID,        "first_name": "Admin",   "last_name": "User",      "email": "admin@campusync.com",  "role": "ADMIN"},
    {"user_id": PRESIDENT_UA_ID, "first_name": "Sam",     "last_name": "President", "email": "president@ualberta.ca", "role": "USER"},
    {"user_id": JORDAN_UA_ID,    "first_name": "Jordan",  "last_name": "Exec",      "email": "jordan@ualberta.ca",   "role": "USER"},
    {"user_id": ALICE_UA_ID,     "first_name": "Alice",   "last_name": "Smith",     "email": "alice@ualberta.ca",    "role": "USER"},
    {"user_id": BOB_UA_ID,       "first_name": "Bob",     "last_name": "Jones",     "email": "bob@ualberta.ca",      "role": "USER"},
    {"user_id": CAROL_UA_ID,     "first_name": "Carol",   "last_name": "White",     "email": "carol@ualberta.ca",    "role": "USER"},
    {"user_id": DAVE_UA_ID,      "first_name": "Dave",    "last_name": "Brown",     "email": "dave@ualberta.ca",     "role": "USER"},
    {"user_id": EVE_UA_ID,       "first_name": "Eve",     "last_name": "Taylor",    "email": "eve@ualberta.ca",      "role": "USER"},
    # New student users
    {"user_id": FATIMA_UA_ID,    "first_name": "Fatima",  "last_name": "Hassan",    "email": "fatima@ualberta.ca",   "role": "USER"},
    {"user_id": MARCUS_UA_ID,    "first_name": "Marcus",  "last_name": "Chen",      "email": "marcus@ualberta.ca",   "role": "USER"},
    {"user_id": PRIYA_UA_ID,     "first_name": "Priya",   "last_name": "Patel",     "email": "priya@ualberta.ca",    "role": "USER"},
    {"user_id": TYLER_UA_ID,     "first_name": "Tyler",   "last_name": "Nguyen",    "email": "tyler@ualberta.ca",    "role": "USER"},
    {"user_id": AISHA_UA_ID,     "first_name": "Aisha",   "last_name": "Mohammed",  "email": "aisha@ualberta.ca",    "role": "USER"},
    {"user_id": JAKE_UA_ID,      "first_name": "Jake",    "last_name": "Wilson",    "email": "jake@ualberta.ca",     "role": "USER"},
    {"user_id": MEI_UA_ID,       "first_name": "Mei",     "last_name": "Lin",       "email": "mei@ualberta.ca",      "role": "USER"},
    {"user_id": OMAR_UA_ID,      "first_name": "Omar",    "last_name": "Abdullah",  "email": "omar@ualberta.ca",     "role": "USER"},
    {"user_id": CHLOE_UA_ID,     "first_name": "Chloe",   "last_name": "Park",      "email": "chloe@ualberta.ca",    "role": "USER"},
    {"user_id": ETHAN_UA_ID,     "first_name": "Ethan",   "last_name": "Rivera",    "email": "ethan@ualberta.ca",    "role": "USER"},
    {"user_id": NADIA_UA_ID,     "first_name": "Nadia",   "last_name": "Kovac",     "email": "nadia@ualberta.ca",    "role": "USER"},
    {"user_id": SAM_UA_ID,       "first_name": "Sam",     "last_name": "Turner",    "email": "sam@ualberta.ca",      "role": "USER"},    # Batch 1 additional students
    {"user_id": LUCAS_UA_ID,   "first_name": "Lucas",    "last_name": "Marsh",     "email": "lucas@ualberta.ca",    "role": "USER"},
    {"user_id": SARA_UA_ID,    "first_name": "Sara",     "last_name": "Novak",     "email": "sara@ualberta.ca",     "role": "USER"},
    {"user_id": FELIX_UA_ID,   "first_name": "Felix",    "last_name": "Osei",      "email": "felix@ualberta.ca",    "role": "USER"},
    {"user_id": GRACE_UA_ID,   "first_name": "Grace",    "last_name": "Kim",       "email": "grace@ualberta.ca",    "role": "USER"},
    {"user_id": NOAH_UA_ID,    "first_name": "Noah",     "last_name": "Ibarra",    "email": "noah@ualberta.ca",     "role": "USER"},
    {"user_id": DIANA_UA_ID,   "first_name": "Diana",    "last_name": "Reyes",     "email": "diana@ualberta.ca",    "role": "USER"},
    {"user_id": RYAN_UA_ID,    "first_name": "Ryan",     "last_name": "Chung",     "email": "ryan@ualberta.ca",     "role": "USER"},
    {"user_id": AMY_UA_ID,     "first_name": "Amy",      "last_name": "Foster",    "email": "amy@ualberta.ca",      "role": "USER"},
    {"user_id": KAI_UA_ID,     "first_name": "Kai",      "last_name": "Tanaka",    "email": "kai@ualberta.ca",      "role": "USER"},
    {"user_id": ZOE_UA_ID,     "first_name": "Zoe",      "last_name": "Leblanc",   "email": "zoe@ualberta.ca",      "role": "USER"},
    # Batch 2 additional students
    {"user_id": FION_UA_ID,    "first_name": "Fion",     "last_name": "Brennan",   "email": "fion@ualberta.ca",     "role": "USER"},
    {"user_id": LYCHELLE_UA_ID,"first_name": "Lychelle", "last_name": "Santos",    "email": "lychelle@ualberta.ca", "role": "USER"},
    {"user_id": PETER_UA_ID,   "first_name": "Peter",    "last_name": "Andersen",  "email": "peter@ualberta.ca",    "role": "USER"},
    {"user_id": KAYLEE_UA_ID,  "first_name": "Kaylee",   "last_name": "Wu",        "email": "kaylee@ualberta.ca",   "role": "USER"},
    {"user_id": JIN_UA_ID,     "first_name": "Jin",      "last_name": "Park",      "email": "jin@ualberta.ca",      "role": "USER"},
    {"user_id": AMARA_UA_ID,   "first_name": "Amara",    "last_name": "Diallo",    "email": "amara@ualberta.ca",    "role": "USER"},
    {"user_id": RAFAEL_UA_ID,  "first_name": "Rafael",   "last_name": "Morales",   "email": "rafael@ualberta.ca",   "role": "USER"},
    {"user_id": INGRID_UA_ID,  "first_name": "Ingrid",   "last_name": "Holm",      "email": "ingrid@ualberta.ca",   "role": "USER"},
    {"user_id": HASSAN_UA_ID,  "first_name": "Hassan",   "last_name": "Yusuf",     "email": "hassan@ualberta.ca",   "role": "USER"},
    {"user_id": LILY_UA_ID,    "first_name": "Lily",     "last_name": "Nguyen",    "email": "lily@ualberta.ca",     "role": "USER"},]

def _u(email: str) -> dict:
    return next(u for u in _USERS if u["email"] == email)


def _seed_users(cur):
    hashed = hash_password(PLAIN_PASSWORD)
    for u in _USERS:
        cur.execute(
            """
            INSERT INTO users (user_id, first_name, last_name, email, password, role)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (str(u["user_id"]), u["first_name"], u["last_name"], u["email"], hashed, u["role"]),
        )
    print(f"[UA] Inserted {len(_USERS)} users.")


# ---------------------------------------------------------------------------
# University
# ---------------------------------------------------------------------------

def _seed_university(cur):
    cur.execute(
        """
        INSERT INTO universities (id, university_name, email_domain, approval_status,
                                  approved_by, requested_user_id, requested_at, color)
        VALUES (%s, %s, %s, %s, %s, %s, NOW() - INTERVAL '30 days', %s)
        """,
        (
            str(UNIV_UA_ID),
            "University of Alberta",
            "ualberta.ca",
            "APPROVED",
            str(ADMIN_ID),
            str(PRESIDENT_UA_ID),
            "#275D38",
        ),
    )
    print("[UA] Inserted university.")


# ---------------------------------------------------------------------------
# Student Union
# ---------------------------------------------------------------------------

def _seed_su(cur):
    cur.execute(
        """
        INSERT INTO student_unions (id, name, university_id, status, discord_url, instagram_url, linkedin_url, external_url, primary_email, contact_email)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """,
        (
            str(SU_UA_ID), "UASU", str(UNIV_UA_ID), "APPROVED",
            "https://discord.gg/uasu", "https://instagram.com/ualbertasu", None, "https://su.ualberta.ca",
            "uasu@ualberta.ca", "uasu.contact@ualberta.ca",
        ),
    )
    print("[UA] Inserted student union.")


def _seed_su_memberships(cur):
    rows = [
        (PRESIDENT_UA_ID, "SU_PRESIDENT"),
        (JORDAN_UA_ID,    "SU_EXEC"),
        (ALICE_UA_ID,     "SU_MEMBER"),
    ]
    for uid, role in rows:
        cur.execute(
            """
            INSERT INTO student_unions_memberships (id, student_union_id, user_id, role, join_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(SU_UA_ID), str(uid), role, days_ago(60)),
        )
    print(f"[UA] Inserted {len(rows)} SU memberships.")


# ---------------------------------------------------------------------------
# Clubs
# ---------------------------------------------------------------------------

_CLUBS = [
    {
        "id": CLUB_PLC_ID,
        "name": "Pokemon Lovers Club", "acronym": "PLC",
        "description": "A club for Pokemon fans to battle, trade, and discuss everything Pokemon.",
        "status": "APPROVED", "requested_by": "alice@ualberta.ca", "deny_reason": None,
        "discord_url": "https://discord.gg/pokemon-uofa",
        "instagram_url": "https://instagram.com/pokemonuofa",
    },
    {
        "id": CLUB_CHESS_UA_ID,
        "name": "Chess Club", "acronym": "CC",
        "description": "Competitive and casual chess for all skill levels.",
        "status": "APPROVED", "requested_by": "bob@ualberta.ca", "deny_reason": None,
        "discord_url": "https://discord.gg/chess-uofa", "instagram_url": None,
    },
    {
        "id": CLUB_ANIME_UA_ID,
        "name": "Anime Society", "acronym": "AS",
        "description": "Weekly screenings and discussions of Japanese animation.",
        "status": "APPROVED", "requested_by": "carol@ualberta.ca", "deny_reason": None,
        "discord_url": "https://discord.gg/anime-uofa",
        "instagram_url": "https://instagram.com/animesocietyuofa",
    },
    {
        "id": CLUB_BGC_UA_ID,
        "name": "Board Games Club", "acronym": "BGC",
        "description": "Board game nights every Friday.",
        "status": "PENDING", "requested_by": "dave@ualberta.ca", "deny_reason": None,
        "discord_url": None, "instagram_url": None,
    },
    {
        "id": CLUB_HC_UA_ID,
        "name": "Hiking Club", "acronym": "HC",
        "description": "Weekend hikes around Edmonton and the Rockies.",
        "status": "DENIED", "requested_by": "eve@ualberta.ca",
        "deny_reason": "Insufficient member count",
        "discord_url": None, "instagram_url": None,
    },
]

def _club(name: str) -> dict:
    return next(c for c in _CLUBS if c["name"] == name)


def _seed_clubs(cur):
    for c in _CLUBS:
        cur.execute(
            """
            INSERT INTO clubs (id, name, acronym, description, student_union_id, status,
                               requested_user_id, deny_reason, discord_url, instagram_url,
                               linkedin_url, external_url, logo_url, logo_path, banner_url, banner_path)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                str(c["id"]), c["name"], c["acronym"], c["description"],
                str(SU_UA_ID), c["status"],
                str(_u(c["requested_by"])["user_id"]), c["deny_reason"],
                c["discord_url"], c["instagram_url"], None, None, None, None, None, None,
            ),
        )
    print(f"[UA] Inserted {len(_CLUBS)} clubs.")


def _seed_club_memberships(cur):
    rows = [
        # Pokemon Lovers Club — founded → recent
        (CLUB_PLC_ID,      ALICE_UA_ID,    "CLUB_PRESIDENT", days_ago(175)),
        (CLUB_PLC_ID,      BOB_UA_ID,      "CLUB_EXEC",      days_ago(170)),
        (CLUB_PLC_ID,      CAROL_UA_ID,    "CLUB_MEMBER",    days_ago(120)),
        (CLUB_PLC_ID,      DAVE_UA_ID,     "CLUB_MEMBER",    days_ago(110)),
        (CLUB_PLC_ID,      FATIMA_UA_ID,   "CLUB_MEMBER",    days_ago(85)),
        (CLUB_PLC_ID,      MARCUS_UA_ID,   "CLUB_MEMBER",    days_ago(72)),
        (CLUB_PLC_ID,      PRIYA_UA_ID,    "CLUB_MEMBER",    days_ago(60)),
        (CLUB_PLC_ID,      TYLER_UA_ID,    "CLUB_MEMBER",    days_ago(50)),
        (CLUB_PLC_ID,      CHLOE_UA_ID,    "CLUB_MEMBER",    days_ago(38)),
        (CLUB_PLC_ID,      LUCAS_UA_ID,    "CLUB_MEMBER",    days_ago(28)),
        (CLUB_PLC_ID,      SARA_UA_ID,     "CLUB_MEMBER",    days_ago(21)),
        (CLUB_PLC_ID,      FELIX_UA_ID,    "CLUB_MEMBER",    days_ago(14)),
        (CLUB_PLC_ID,      GRACE_UA_ID,    "CLUB_MEMBER",    days_ago(9)),
        (CLUB_PLC_ID,      NOAH_UA_ID,     "CLUB_MEMBER",    days_ago(4)),
        (CLUB_PLC_ID,      DIANA_UA_ID,    "CLUB_MEMBER",    days_ago(2)),
        (CLUB_PLC_ID,      FION_UA_ID,     "CLUB_MEMBER",    days_ago(7)),
        (CLUB_PLC_ID,      INGRID_UA_ID,   "CLUB_MEMBER",    days_ago(11)),
        (CLUB_PLC_ID,      KAYLEE_UA_ID,   "CLUB_MEMBER",    days_ago(8)),
        (CLUB_PLC_ID,      LYCHELLE_UA_ID, "CLUB_MEMBER",    days_ago(5)),
        (CLUB_PLC_ID,      JIN_UA_ID,      "CLUB_MEMBER",    days_ago(2)),
        (CLUB_PLC_ID,      LILY_UA_ID,     "CLUB_MEMBER",    days_ago(1)),
        # Chess Club
        (CLUB_CHESS_UA_ID, BOB_UA_ID,      "CLUB_PRESIDENT", days_ago(165)),
        (CLUB_CHESS_UA_ID, DAVE_UA_ID,     "CLUB_EXEC",      days_ago(160)),
        (CLUB_CHESS_UA_ID, CAROL_UA_ID,    "CLUB_MEMBER",    days_ago(115)),
        (CLUB_CHESS_UA_ID, AISHA_UA_ID,    "CLUB_MEMBER",    days_ago(95)),
        (CLUB_CHESS_UA_ID, JAKE_UA_ID,     "CLUB_MEMBER",    days_ago(70)),
        (CLUB_CHESS_UA_ID, ETHAN_UA_ID,    "CLUB_MEMBER",    days_ago(55)),
        (CLUB_CHESS_UA_ID, NADIA_UA_ID,    "CLUB_MEMBER",    days_ago(35)),
        (CLUB_CHESS_UA_ID, RYAN_UA_ID,     "CLUB_MEMBER",    days_ago(20)),
        (CLUB_CHESS_UA_ID, AMY_UA_ID,      "CLUB_MEMBER",    days_ago(11)),
        (CLUB_CHESS_UA_ID, LUCAS_UA_ID,    "CLUB_MEMBER",    days_ago(6)),
        (CLUB_CHESS_UA_ID, PETER_UA_ID,    "CLUB_MEMBER",    days_ago(6)),
        (CLUB_CHESS_UA_ID, RAFAEL_UA_ID,   "CLUB_MEMBER",    days_ago(12)),
        (CLUB_CHESS_UA_ID, JIN_UA_ID,      "CLUB_MEMBER",    days_ago(10)),
        (CLUB_CHESS_UA_ID, HASSAN_UA_ID,   "CLUB_MEMBER",    days_ago(8)),
        # Anime Society
        (CLUB_ANIME_UA_ID, CAROL_UA_ID,    "CLUB_PRESIDENT", days_ago(160)),
        (CLUB_ANIME_UA_ID, ALICE_UA_ID,    "CLUB_EXEC",      days_ago(155)),
        (CLUB_ANIME_UA_ID, MEI_UA_ID,      "CLUB_MEMBER",    days_ago(100)),
        (CLUB_ANIME_UA_ID, OMAR_UA_ID,     "CLUB_MEMBER",    days_ago(88)),
        (CLUB_ANIME_UA_ID, SAM_UA_ID,      "CLUB_MEMBER",    days_ago(65)),
        (CLUB_ANIME_UA_ID, FATIMA_UA_ID,   "CLUB_MEMBER",    days_ago(52)),
        (CLUB_ANIME_UA_ID, TYLER_UA_ID,    "CLUB_MEMBER",    days_ago(42)),
        (CLUB_ANIME_UA_ID, KAI_UA_ID,      "CLUB_MEMBER",    days_ago(22)),
        (CLUB_ANIME_UA_ID, ZOE_UA_ID,      "CLUB_MEMBER",    days_ago(10)),
        (CLUB_ANIME_UA_ID, GRACE_UA_ID,    "CLUB_MEMBER",    days_ago(5)),
        (CLUB_ANIME_UA_ID, AMARA_UA_ID,    "CLUB_MEMBER",    days_ago(9)),
        (CLUB_ANIME_UA_ID, KAYLEE_UA_ID,   "CLUB_MEMBER",    days_ago(4)),
        (CLUB_ANIME_UA_ID, LYCHELLE_UA_ID, "CLUB_MEMBER",    days_ago(3)),
        (CLUB_ANIME_UA_ID, HASSAN_UA_ID,   "CLUB_MEMBER",    days_ago(15)),
    ]
    for cid, uid, role, join_date in rows:
        cur.execute(
            """
            INSERT INTO club_memberships (id, club_id, user_id, role, join_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(cid), str(uid), role, join_date),
        )
    print(f"[UA] Inserted {len(rows)} club memberships.")


# ---------------------------------------------------------------------------
# Tags
# ---------------------------------------------------------------------------

_TAGS = [
    {"id": TAG_GAMING_ID, "name": "Gaming",  "slug": "gaming"},
    {"id": TAG_ANIME_ID,  "name": "Anime",   "slug": "anime"},
    {"id": TAG_CHESS_ID,  "name": "Chess",   "slug": "chess"},
    {"id": TAG_SOCIAL_ID, "name": "Social",  "slug": "social"},
    {"id": TAG_STUDY_ID,  "name": "Study",   "slug": "study"},
    {"id": TAG_EVENTS_ID, "name": "Events",  "slug": "events"},
    {"id": TAG_SPORTS_ID, "name": "Sports",  "slug": "sports"},
]

_TAG_BY_SLUG = {t["slug"]: t for t in _TAGS}


def _seed_tags(cur):
    for t in _TAGS:
        cur.execute(
            "INSERT INTO tags (id, name, slug) VALUES (%s, %s, %s)",
            (str(t["id"]), t["name"], t["slug"]),
        )
    print(f"[UA] Inserted {len(_TAGS)} tags.")


def _seed_club_tags(cur):
    rows = [
        (CLUB_PLC_ID,      TAG_GAMING_ID),
        (CLUB_PLC_ID,      TAG_SOCIAL_ID),
        (CLUB_CHESS_UA_ID, TAG_CHESS_ID),
        (CLUB_CHESS_UA_ID, TAG_SOCIAL_ID),
        (CLUB_ANIME_UA_ID, TAG_ANIME_ID),
        (CLUB_ANIME_UA_ID, TAG_SOCIAL_ID),
    ]
    for cid, tid in rows:
        cur.execute(
            "INSERT INTO club_tags (id, club_id, tag_id, created_at) VALUES (%s, %s, %s, %s)",
            (str(uuid.uuid4()), str(cid), str(tid), days_ago(30)),
        )
    print(f"[UA] Inserted {len(rows)} club tags.")


# ---------------------------------------------------------------------------
# Posts (regular + event)
# ---------------------------------------------------------------------------

def _ev(y, mo, d, h, mi=0):
    """Fixed UTC datetime for event timestamps."""
    return datetime(y, mo, d, h, mi, 0, tzinfo=timezone.utc)


_POSTS = [
    # ---- SU posts ----
    {
        "id": POST_UA_WELCOME_ID, "owner_type": "SU", "owner_id": SU_UA_ID,
        "author": "president@ualberta.ca",
        "title": "Fall Welcome Week Recap",
        "content": "What an incredible week! Thank you to everyone who participated in the Fall Welcome activities. We hope you made new friends and discovered clubs you're excited about. See you at the next event!",
        "status": "PUBLISHED", "announce_at": days_ago(5), "tags": ["social", "events"], "created_at": days_ago(5),
    },
    {
        "id": POST_UA_FAIR_ID, "owner_type": "SU", "owner_id": SU_UA_ID,
        "author": "jordan@ualberta.ca",
        "title": "Upcoming Club Fair 2025",
        "content": "The annual Club Fair is coming on April 15th in MacHall! Over 30 clubs will be tabling. Come explore, sign up, and connect with your community. Free food while supplies last.",
        "status": "PUBLISHED", "announce_at": days_ago(2), "tags": ["social", "events"], "created_at": days_ago(2),
        "links": '["https://ualberta.ca/events/club-fair"]',
    },
    {
        "id": POST_UA_SPRING_UPDATE_ID, "owner_type": "SU", "owner_id": SU_UA_ID,
        "author": "president@ualberta.ca",
        "title": "Spring Semester Update",
        "content": "Draft: This post will cover upcoming SU initiatives for the spring semester, including new club support programs and funding opportunities.",
        "status": "DRAFT", "tags": ["social"], "created_at": days_ago(1),
    },
    # ---- Pokemon Lovers Club posts ----
    {
        "id": POST_UA_PLC_TRADING_ID, "owner_type": "CLUB", "owner_id": CLUB_PLC_ID,
        "author": "alice@ualberta.ca",
        "title": "Trading Session Recap \u2014 Week 4",
        "content": "Another fantastic trading night! We saw some rare Pok\u00e9mon change hands and everyone brought their A-game. Shoutout to Dave for his legendary trades. Next session is in two weeks.",
        "status": "PUBLISHED", "tags": ["gaming", "social"], "created_at": days_ago(8),
    },
    {
        "id": POST_UA_PLC_TOURNEY_ID, "owner_type": "CLUB", "owner_id": CLUB_PLC_ID,
        "author": "bob@ualberta.ca",
        "title": "Monthly Pok\u00e9mon Tournament \u2014 Sign Up Now!",
        "content": "Our monthly in-person tournament is happening April 20th at ICT 102. Single-elimination, bring your best team. Prizes for top 3 finishers! Sign up link below.",
        "status": "PUBLISHED", "tags": ["gaming", "events"], "created_at": days_ago(3),
        "links": '["https://forms.google.com/pokemon-tournament"]',
    },
    {
        "id": POST_UA_PLC_BATTLE_ID, "owner_type": "CLUB", "owner_id": CLUB_PLC_ID,
        "author": "alice@ualberta.ca",
        "title": "Members-Only Battle Night",
        "content": "Exclusive battle night for club members only. Bring your strongest teams \u2014 this one\u2019s competitive. Location: ICT 120. RSVP required.",
        "status": "SCHEDULED", "announce_at": days_ahead(7), "tags": ["gaming"], "created_at": days_ago(1),
    },
    # ---- Chess Club post ----
    {
        "id": POST_UA_CHESS_RESULTS_ID, "owner_type": "CLUB", "owner_id": CLUB_CHESS_UA_ID,
        "author": "bob@ualberta.ca",
        "title": "Inter-Club Chess Tournament \u2014 Results",
        "content": "The tournament was a huge success with 24 participants across 6 clubs. Congratulations to our own Dave Brown for reaching the semi-finals! Full bracket and standings posted on the Discord.",
        "status": "PUBLISHED", "tags": ["chess", "events"], "created_at": days_ago(10),
    },
    # ---- Anime Society post ----
    {
        "id": POST_UA_ANIME_SCREENING_ID, "owner_type": "CLUB", "owner_id": CLUB_ANIME_UA_ID,
        "author": "carol@ualberta.ca",
        "title": "Screening Night: Spirited Away",
        "content": "Last week\u2019s Miyazaki night was magical! We watched Spirited Away on the big screen with 30+ members attending. Next screening: Princess Mononoke \u2014 April 18th, EEEL 161, 7 PM.",
        "status": "PUBLISHED", "tags": ["anime", "social"], "created_at": days_ago(6),
    },
    # ---- Event posts ----
    {
        "id": POST_UA_EV_ENG_WEEK_ID, "owner_type": "SU", "owner_id": SU_UA_ID,
        "author": "president@ualberta.ca",
        "title": "Engineering Week Social",
        "content": "Join us for the annual Engineering Week Social! Meet fellow engineers, enjoy activities, and celebrate the week together. All engineering students welcome.",
        "status": "PUBLISHED", "announce_at": days_ago(2), "tags": ["social", "events"], "created_at": days_ago(2),
        "event_start_at": _ev(2026, 4, 10, 18), "event_end_at": _ev(2026, 4, 10, 20),
        "location": "Students' Union Building, Main Hall",
    },
    {
        "id": POST_UA_EV_PLC_TOURNEY_ID, "owner_type": "CLUB", "owner_id": CLUB_PLC_ID,
        "author": "alice@ualberta.ca",
        "title": "Pokemon Lovers Spring Tournament",
        "content": "Our biggest tournament of the year! Single and double elimination brackets. Bring your best deck. Registration at the door — limited spots available.",
        "status": "PUBLISHED", "tags": ["gaming", "events"], "created_at": days_ago(1),
        "event_start_at": _ev(2026, 4, 14, 18), "event_end_at": _ev(2026, 4, 14, 22),
        "location": "CCIS L2-190",
    },
    {
        "id": POST_UA_EV_CHESS_CHAMP_ID, "owner_type": "CLUB", "owner_id": CLUB_CHESS_UA_ID,
        "author": "bob@ualberta.ca",
        "title": "Annual Chess Championship",
        "content": "The annual UAlberta Chess Championship returns! Open to all skill levels. Trophy and prizes for top three finishers. Sign up via Discord.",
        "status": "PUBLISHED", "tags": ["chess", "events"], "created_at": days_ago(1),
        "event_start_at": _ev(2026, 4, 15, 14), "event_end_at": _ev(2026, 4, 15, 18),
        "location": "ETLC Atrium",
    },
    {
        "id": POST_UA_EV_ANIME_ID, "owner_type": "CLUB", "owner_id": CLUB_ANIME_UA_ID,
        "author": "carol@ualberta.ca",
        "title": "Anime Society Year-End Screening",
        "content": "A spectacular year-end screening to cap off the semester! We\u2019ll be showing a fan-voted film lineup. Bring snacks and friends for a cozy night of anime.",
        "status": "PUBLISHED", "tags": ["anime", "social"], "created_at": days_ago(3),
        "event_start_at": _ev(2026, 4, 18, 18), "event_end_at": _ev(2026, 4, 18, 21, 30),
        "location": "CAB 235",
    },
    {
        "id": POST_UA_EV_CLEANUP_ID, "owner_type": "SU", "owner_id": SU_UA_ID,
        "author": "jordan@ualberta.ca",
        "title": "UASU Campus Cleanup",
        "content": "Join UASU in making our campus beautiful! Gloves and bags provided. Participate to earn volunteer hours. All are welcome — bring friends!",
        "status": "PUBLISHED", "announce_at": days_ago(4), "tags": ["social", "events"], "created_at": days_ago(4),
        "event_start_at": _ev(2026, 4, 25, 10), "event_end_at": _ev(2026, 4, 25, 14),
        "location": "University of Alberta Main Quad",
    },
]


def _post(pid) -> dict:
    return next(p for p in _POSTS if p["id"] == pid)


def _seed_posts(cur):
    for p in _POSTS:
        cur.execute(
            """
            INSERT INTO posts (id, owner_type, owner_id, author_id, title, content, announce_at,
                               status, links, recurrence_type, recurrence_interval, recurrence_end_at,
                               parent_post_id, created_at, updated_at,
                               event_start_at, event_end_at, location)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                str(p["id"]),
                p["owner_type"],
                str(p["owner_id"]),
                str(_u(p["author"])["user_id"]),
                p["title"],
                p["content"],
                p.get("announce_at"),
                p["status"],
                p.get("links"),
                "NONE",
                None, None, None,
                p["created_at"],
                p["created_at"],
                p.get("event_start_at"),
                p.get("event_end_at"),
                p.get("location"),
            ),
        )
    print(f"[UA] Inserted {len(_POSTS)} posts.")


# ---------------------------------------------------------------------------
# Post Tags
# ---------------------------------------------------------------------------

def _seed_post_tags(cur):
    count = 0
    for p in _POSTS:
        for slug in p.get("tags", []):
            cur.execute(
                "INSERT INTO post_tags (id, post_id, tag_id) VALUES (%s, %s, %s)",
                (str(uuid.uuid4()), str(p["id"]), str(_TAG_BY_SLUG[slug]["id"])),
            )
            count += 1
    print(f"[UA] Inserted {count} post tags.")


# ---------------------------------------------------------------------------
# Post Reactions
# ---------------------------------------------------------------------------

def _seed_post_reactions(cur):
    reactions = [
        (POST_UA_WELCOME_ID,         ALICE_UA_ID,     "\U0001f44d"),
        (POST_UA_WELCOME_ID,         BOB_UA_ID,       "\U0001f44d"),
        (POST_UA_WELCOME_ID,         CAROL_UA_ID,     "\u2764\ufe0f"),
        (POST_UA_WELCOME_ID,         DAVE_UA_ID,      "\U0001f389"),
        (POST_UA_FAIR_ID,            ALICE_UA_ID,     "\U0001f389"),
        (POST_UA_FAIR_ID,            CAROL_UA_ID,     "\U0001f44d"),
        (POST_UA_FAIR_ID,            DAVE_UA_ID,      "\U0001f389"),
        (POST_UA_FAIR_ID,            EVE_UA_ID,       "\U0001f44d"),
        (POST_UA_PLC_TRADING_ID,     BOB_UA_ID,       "\U0001f44d"),
        (POST_UA_PLC_TRADING_ID,     CAROL_UA_ID,     "\u2764\ufe0f"),
        (POST_UA_PLC_TRADING_ID,     DAVE_UA_ID,      "\U0001f389"),
        (POST_UA_PLC_TOURNEY_ID,     BOB_UA_ID,       "\U0001f389"),
        (POST_UA_PLC_TOURNEY_ID,     CAROL_UA_ID,     "\U0001f44d"),
        (POST_UA_PLC_TOURNEY_ID,     DAVE_UA_ID,      "\U0001f389"),
        (POST_UA_PLC_TOURNEY_ID,     PRESIDENT_UA_ID, "\U0001f44d"),
        (POST_UA_CHESS_RESULTS_ID,   ALICE_UA_ID,     "\U0001f44d"),
        (POST_UA_CHESS_RESULTS_ID,   CAROL_UA_ID,     "\U0001f44d"),
        (POST_UA_CHESS_RESULTS_ID,   PRESIDENT_UA_ID, "\U0001f3c6"),
        (POST_UA_ANIME_SCREENING_ID, ALICE_UA_ID,     "\u2764\ufe0f"),
        (POST_UA_ANIME_SCREENING_ID, BOB_UA_ID,       "\U0001f44d"),
        (POST_UA_ANIME_SCREENING_ID, DAVE_UA_ID,      "\U0001f602"),
        # New user reactions
        (POST_UA_WELCOME_ID,         FATIMA_UA_ID,    "\U0001f389"),
        (POST_UA_WELCOME_ID,         MARCUS_UA_ID,    "\U0001f44d"),
        (POST_UA_FAIR_ID,            PRIYA_UA_ID,     "\U0001f389"),
        (POST_UA_FAIR_ID,            TYLER_UA_ID,     "\U0001f44d"),
        (POST_UA_PLC_TRADING_ID,     CHLOE_UA_ID,     "\u2764\ufe0f"),
        (POST_UA_PLC_TOURNEY_ID,     FATIMA_UA_ID,    "\U0001f389"),
        (POST_UA_PLC_TOURNEY_ID,     MARCUS_UA_ID,    "\U0001f3c6"),
        (POST_UA_PLC_TOURNEY_ID,     TYLER_UA_ID,     "\U0001f389"),
        (POST_UA_CHESS_RESULTS_ID,   AISHA_UA_ID,     "\U0001f44d"),
        (POST_UA_CHESS_RESULTS_ID,   JAKE_UA_ID,      "\U0001f3c6"),
        (POST_UA_CHESS_RESULTS_ID,   ETHAN_UA_ID,     "\U0001f44d"),
        (POST_UA_ANIME_SCREENING_ID, MEI_UA_ID,       "\u2764\ufe0f"),
        (POST_UA_ANIME_SCREENING_ID, OMAR_UA_ID,      "\U0001f44d"),
        (POST_UA_ANIME_SCREENING_ID, SAM_UA_ID,       "\U0001f389"),
        (POST_UA_ANIME_SCREENING_ID, FATIMA_UA_ID,    "\u2764\ufe0f"),
    ]
    for post_id, user_id, emoji in reactions:
        cur.execute(
            """
            INSERT INTO post_reactions (id, post_id, user_id, emoji, created_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(post_id), str(user_id), emoji, now_utc()),
        )
    print(f"[UA] Inserted {len(reactions)} post reactions.")


# ---------------------------------------------------------------------------
# Post Comments
# ---------------------------------------------------------------------------

def _seed_post_comments(cur):
    comment_ids: dict = {}
    top_level = [
        ("c_welcome_alice", POST_UA_WELCOME_ID,         ALICE_UA_ID,   "Great event! Can't wait for more.",                      days_ago(4)),
        ("c_welcome_bob",   POST_UA_WELCOME_ID,         BOB_UA_ID,     "Agreed! The activities were really well organised.",      days_ago(4)),
        ("c_trade_bob",     POST_UA_PLC_TRADING_ID,     BOB_UA_ID,     "Got a shiny Eevee finally! Thanks for the session.",     days_ago(7)),
        ("c_trade_carol",   POST_UA_PLC_TRADING_ID,     CAROL_UA_ID,   "Looking forward to the next trade night.",               days_ago(7)),
        ("c_chess_alice",   POST_UA_CHESS_RESULTS_ID,   ALICE_UA_ID,   "Well played everyone!",                                  days_ago(9)),
        ("c_chess_carol",   POST_UA_CHESS_RESULTS_ID,   CAROL_UA_ID,   "The matches were intense, great turnout.",               days_ago(8)),
        ("c_anime_alice",   POST_UA_ANIME_SCREENING_ID, ALICE_UA_ID,   "Spirited Away is a classic, great choice!",              days_ago(5)),
        ("c_anime_bob",     POST_UA_ANIME_SCREENING_ID, BOB_UA_ID,     "The studio quality on the big screen was amazing.",      days_ago(5)),
        # New user comments
        ("c_welcome_fatima", POST_UA_WELCOME_ID,        FATIMA_UA_ID,  "So excited to be part of this community!",               days_ago(3)),
        ("c_tourney_marcus", POST_UA_PLC_TOURNEY_ID,    MARCUS_UA_ID,  "Been training for weeks — bring it on!",                 days_ago(2)),
        ("c_chess_aisha",    POST_UA_CHESS_RESULTS_ID,  AISHA_UA_ID,   "Amazing result, Dave! Inspired to join next time.",      days_ago(7)),
        ("c_anime_mei",      POST_UA_ANIME_SCREENING_ID, MEI_UA_ID,    "Princess Mononoke next? Perfect choice!",                days_ago(4)),
        ("c_fair_tyler",     POST_UA_FAIR_ID,           TYLER_UA_ID,   "30 clubs is wild, can't wait to explore them all.",      days_ago(1)),
    ]
    replies = [
        (POST_UA_WELCOME_ID,         CAROL_UA_ID,  "c_welcome_alice", "I had so much fun too!",             days_ago(3)),
        (POST_UA_PLC_TRADING_ID,     DAVE_UA_ID,   "c_trade_bob",     "No way! Lucky!",                     days_ago(6)),
        (POST_UA_ANIME_SCREENING_ID, DAVE_UA_ID,   "c_anime_alice",   "Agreed \u2014 Miyazaki is a genius.", days_ago(4)),
    ]
    for key, post_id, user_id, content, created_at in top_level:
        cid = uuid.uuid4()
        comment_ids[key] = cid
        cur.execute(
            """
            INSERT INTO post_comments (id, post_id, author_id, parent_comment_id, content, created_at)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (str(cid), str(post_id), str(user_id), None, content, created_at),
        )
    for post_id, user_id, parent_key, content, created_at in replies:
        cur.execute(
            """
            INSERT INTO post_comments (id, post_id, author_id, parent_comment_id, content, created_at)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(post_id), str(user_id), str(comment_ids[parent_key]), content, created_at),
        )
    total = len(top_level) + len(replies)
    print(f"[UA] Inserted {total} post comments.")


# ---------------------------------------------------------------------------
# Calendars & Events
# ---------------------------------------------------------------------------

def _seed_calendars(cur):
    global _UA_CALENDARS
    _UA_CALENDARS = {}
    for u in _USERS:
        cal_id = uuid.uuid4()
        _UA_CALENDARS[u["email"]] = cal_id
        cur.execute(
            "INSERT INTO user_calendar (calendar_id, user_id) VALUES (%s, %s)",
            (str(cal_id), str(u["user_id"])),
        )
    print(f"[UA] Inserted {len(_UA_CALENDARS)} calendars.")


_UA_CALENDARS: dict = {}


def _seed_calendar_events(cur):
    # Regular one-off events
    one_off = [
        ("admin@campusync.com",      "Platform Launch Planning",    "Boardroom A",   days_ago(10),  days_ago(10)  + _h(2),    "Planning session for the platform launch."),
        ("admin@campusync.com",      "Admin Review Meeting",        "Online",         days_ahead(5), days_ahead(5) + _h(1),    "Monthly platform review."),
        ("admin@campusync.com",      "System Maintenance Window",   "Server Room",    days_ahead(14),days_ahead(14)+ _h(3),    "Scheduled downtime for upgrades."),
        ("president@ualberta.ca",    "UASU General Assembly",       "MacEwan Hall",   days_ago(7),   days_ago(7)   + _h(2),    "Quarterly general assembly."),
        ("president@ualberta.ca",    "Welcome Event Planning",      "SU Office",      days_ahead(3), days_ahead(3) + _h(1, 30),"Plan the semester welcome event."),
        ("president@ualberta.ca",    "Budget Review",               "SU Boardroom",   days_ahead(10),days_ahead(10)+ _h(2),    "Annual budget review with executives."),
        ("jordan@ualberta.ca",       "Club Liaison Meeting",        "SU Room 201",    days_ago(5),   days_ago(5)   + _h(1),    "Check in with club presidents."),
        ("jordan@ualberta.ca",       "Event Coordination",          "Online",         days_ahead(7), days_ahead(7) + _h(1, 30),"Coordinating inter-club events."),
        ("alice@ualberta.ca",        "Pokemon Lovers Club Meeting", "ICT 102",        days_ago(3),   days_ago(3)   + _h(2),    "Weekly club meeting and trading session."),
        ("alice@ualberta.ca",        "SU Member Briefing",          "SU Lounge",      days_ahead(2), days_ahead(2) + _h(1),    "SU membership briefing."),
        ("alice@ualberta.ca",        "Exam Prep Session",           "Library",        days_ahead(20),days_ahead(20)+ _h(3),    "Group study for finals."),
        ("bob@ualberta.ca",          "Chess Tournament Prep",       "MSC 325",        days_ago(14),  days_ago(14)  + _h(2),    "Practice rounds before the tournament."),
        ("bob@ualberta.ca",          "Chess Club Exec Meeting",     "ICT 108",        days_ahead(4), days_ahead(4) + _h(1),    "Exec planning for next semester."),
        ("carol@ualberta.ca",        "Anime Society Screening",     "EEEL 161",       days_ago(2),   days_ago(2)   + _h(3),    "Weekly anime screening night."),
        ("carol@ualberta.ca",        "Club Treasurer Workshop",     "SU Office",      days_ahead(6), days_ahead(6) + _h(1, 30),"Budgeting workshop for club executives."),
        ("carol@ualberta.ca",        "Trivia Night",                "MacHall",        days_ahead(12),days_ahead(12)+ _h(2),    "Inter-club trivia night."),
        ("dave@ualberta.ca",          "Board Games Club Kickoff",    "SU Games Room",  days_ahead(1), days_ahead(1) + _h(3),    "First meeting for the new club."),
        ("dave@ualberta.ca",          "Chess Club Practice",         "MSC 325",        days_ago(4),   days_ago(4)   + _h(2),    "Regular practice session."),
        ("eve@ualberta.ca",           "Study Group - CPSC 331",      "Library Room 4", days_ago(1),   days_ago(1)   + _h(2),    "Study session for algorithms midterm."),
        ("eve@ualberta.ca",           "Hiking Trip Planning",        "Online",         days_ahead(8), days_ahead(8) + _h(1),    "Plan the spring hiking trip."),
        # New student users
        ("fatima@ualberta.ca",        "PLC Weekly Meeting",          "ICT 102",        days_ago(2),   days_ago(2)   + _h(2),    "Pokemon Lovers Club weekly session."),
        ("fatima@ualberta.ca",        "Anime Society Screening",     "EEEL 161",       days_ahead(3), days_ahead(3) + _h(3),    "Weekly anime screening night."),
        ("marcus@ualberta.ca",        "PLC Tournament Practice",     "ICT 102",        days_ago(3),   days_ago(3)   + _h(2),    "Prep for the monthly tournament."),
        ("marcus@ualberta.ca",        "Exam Prep - CMPUT 204",       "Library",        days_ahead(12),days_ahead(12)+ _h(3),    "Group study for algorithms final."),
        ("priya@ualberta.ca",         "PLC Trade Night",             "ICT 120",        days_ago(5),   days_ago(5)   + _h(2),    "Trading session with club members."),
        ("priya@ualberta.ca",         "Study Session - STAT 151",    "CAB 141",        days_ahead(6), days_ahead(6) + _h(2),    "Stats exam review group."),
        ("tyler@ualberta.ca",         "PLC Battle Night",            "ICT 120",        days_ahead(7), days_ahead(7) + _h(2),    "Members-only competitive battle night."),
        ("tyler@ualberta.ca",         "Anime Club Meetup",           "EEEL 161",       days_ahead(10),days_ahead(10)+ _h(3),    "Monthly anime society social."),
        ("aisha@ualberta.ca",         "Chess Club Practice",         "MSC 325",        days_ago(4),   days_ago(4)   + _h(2),    "Casual games with club members."),
        ("aisha@ualberta.ca",         "Exam Prep - MATH 214",        "Library",        days_ahead(15),days_ahead(15)+ _h(3),    "Study group for calculus final."),
        ("jake@ualberta.ca",          "Chess Club Tournament Prep",  "MSC 325",        days_ago(6),   days_ago(6)   + _h(2),    "Preparing for the championship."),
        ("jake@ualberta.ca",          "Study Group - PHYS 130",      "CCIS 1-160",     days_ahead(9), days_ahead(9) + _h(2),    "Physics midterm review."),
        ("mei@ualberta.ca",           "Anime Society Screening",     "EEEL 161",       days_ago(2),   days_ago(2)   + _h(3),    "Weekly anime screening night."),
        ("mei@ualberta.ca",           "Study Session - ENGL 102",    "HUB 23",         days_ahead(5), days_ahead(5) + _h(2),    "Writing workshop prep."),
        ("omar@ualberta.ca",          "Anime Club Social",           "CAB 235",        days_ahead(4), days_ahead(4) + _h(2),    "End-of-semester social event."),
        ("omar@ualberta.ca",          "Exam Prep - BIOL 207",        "Library",        days_ahead(13),days_ahead(13)+ _h(3),    "Genetics final study group."),
        ("chloe@ualberta.ca",         "PLC Weekly Meeting",          "ICT 102",        days_ago(3),   days_ago(3)   + _h(2),    "Pokemon Lovers Club weekly session."),
        ("chloe@ualberta.ca",         "Study Group - PSYC 104",      "ECHA L1-060",    days_ahead(11),days_ahead(11)+ _h(2),    "Psychology final review."),
        ("ethan@ualberta.ca",         "Chess Club Practice",         "MSC 325",        days_ago(7),   days_ago(7)   + _h(2),    "Opening theory practice session."),
        ("ethan@ualberta.ca",         "Exam Prep - CMPUT 301",       "ETLC E1-013",    days_ahead(14),days_ahead(14)+ _h(3),    "Software engineering final review."),
        ("nadia@ualberta.ca",         "Chess Club Meeting",          "MSC 325",        days_ago(5),   days_ago(5)   + _h(1, 30),"Regular club meeting."),
        ("nadia@ualberta.ca",         "Study Session - CHEM 101",    "CCIS 1-140",     days_ahead(8), days_ahead(8) + _h(2),    "Chemistry final prep group."),
        ("sam@ualberta.ca",           "Anime Society Year-End",      "CAB 235",        days_ahead(10),days_ahead(10)+ _h(3, 30),"Year-end screening event."),
        ("sam@ualberta.ca",           "Exam Prep - ECON 101",        "Library",        days_ahead(16),days_ahead(16)+ _h(2),    "Economics final study session."),
    ]
    for email, title, location, start_at, end_at, description in one_off:
        cur.execute(
            """
            INSERT INTO user_calendar_event
                (event_id, calendar_id, title, location, start_at, end_at, description, source_type,
                 is_recurring, recurrence_group_id, rrule)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(_UA_CALENDARS[email]), title, location,
             start_at, end_at, description, "manual", False, None, None),
        )

    # Recurring class events — MST = UTC-7 (winter), all times in UTC
    # One DB row per occurrence mirrors the backend's row-per-occurrence model.
    alice_classes = [
        # CMPUT 301 MWF 9:00-9:50 AM MST = 16:00-16:50 UTC
        ("alice@ualberta.ca", "CMPUT 301 — Software Process and Product Management", "ETLC E1-013",
         expand_weekly_class(["MO", "WE", "FR"], 16, 0, timedelta(minutes=50)), "rg-alice-cmput301", "#3B82F6"),
        # MATH 214 TuTh 11:00 AM-12:20 PM MST = 18:00-19:20 UTC
        ("alice@ualberta.ca", "MATH 214 — Intermediate Calculus", "CCIS 1-140",
         expand_weekly_class(["TU", "TH"], 18, 0, timedelta(minutes=80)), "rg-alice-math214", "#22C55E"),
        # ENGL 102 MWF 1:00-1:50 PM MST = 20:00-20:50 UTC
        ("alice@ualberta.ca", "ENGL 102 — Rhetoric and Writing", "HUB 23",
         expand_weekly_class(["MO", "WE", "FR"], 20, 0, timedelta(minutes=50)), "rg-alice-engl102", "#EAB308"),
    ]
    # Recurring class events — eve
    eve_classes = [
        # BIOL 207 TuTh 9:00-10:20 AM MST = 16:00-17:20 UTC
        ("eve@ualberta.ca", "BIOL 207 — Genetics", "BIOL 146",
         expand_weekly_class(["TU", "TH"], 16, 0, timedelta(minutes=80)), "rg-eve-biol207", "#22C55E"),
        # PSYC 104 MWF 11:00-11:50 AM MST = 18:00-18:50 UTC
        ("eve@ualberta.ca", "PSYC 104 — Introduction to Psychology", "ECHA L1-060",
         expand_weekly_class(["MO", "WE", "FR"], 18, 0, timedelta(minutes=50)), "rg-eve-psyc104", "#A855F7"),
        # STAT 151 TuTh 1:00-2:20 PM MST = 20:00-21:20 UTC
        ("eve@ualberta.ca", "STAT 151 — Introduction to Applied Statistics I", "MATH 160",
         expand_weekly_class(["TU", "TH"], 20, 0, timedelta(minutes=80)), "rg-eve-stat151", "#06B6D4"),
    ]
    # Recurring class events — fatima
    fatima_classes = [
        # CMPUT 175 TuTh 8:00-9:20 AM MST = 15:00-16:20 UTC
        ("fatima@ualberta.ca", "CMPUT 175 — Foundations of Computation I", "ETLC E1-017",
         expand_weekly_class(["TU", "TH"], 15, 0, timedelta(minutes=80)), "rg-fatima-cmput175", "#8B5CF6"),
        # PHIL 120 MWF 11:00-11:50 AM MST = 18:00-18:50 UTC
        ("fatima@ualberta.ca", "PHIL 120 — Symbolic Logic", "HUB 14",
         expand_weekly_class(["MO", "WE", "FR"], 18, 0, timedelta(minutes=50)), "rg-fatima-phil120", "#06B6D4"),
        # SOC 100 TuTh 1:00-2:20 PM MST = 20:00-21:20 UTC
        ("fatima@ualberta.ca", "SOC 100 — Introduction to Sociology", "ECHA L1-060",
         expand_weekly_class(["TU", "TH"], 20, 0, timedelta(minutes=80)), "rg-fatima-soc100", "#F97316"),
    ]
    # Recurring class events — marcus
    marcus_classes = [
        # CMPUT 174 MWF 8:00-8:50 AM MST = 15:00-15:50 UTC
        ("marcus@ualberta.ca", "CMPUT 174 — Introduction to the Study of Computers", "ETLC E1-013",
         expand_weekly_class(["MO", "WE", "FR"], 15, 0, timedelta(minutes=50)), "rg-marcus-cmput174", "#3B82F6"),
        # MATH 113 TuTh 9:00-10:20 AM MST = 16:00-17:20 UTC
        ("marcus@ualberta.ca", "MATH 113 — Calculus I", "CCIS 1-160",
         expand_weekly_class(["TU", "TH"], 16, 0, timedelta(minutes=80)), "rg-marcus-math113", "#22C55E"),
        # PHYS 130 MWF 2:00-2:50 PM MST = 21:00-21:50 UTC
        ("marcus@ualberta.ca", "PHYS 130 — Wave Motion, Optics and Sound", "CCIS 1-140",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-marcus-phys130", "#EAB308"),
    ]
    # Recurring class events — priya (ua)
    priya_ua_classes = [
        # CHEM 101 MWF 9:00-9:50 AM MST = 16:00-16:50 UTC
        ("priya@ualberta.ca", "CHEM 101 — General Chemistry", "E1-001",
         expand_weekly_class(["MO", "WE", "FR"], 16, 0, timedelta(minutes=50)), "rg-priya-ua-chem101", "#F97316"),
        # BIOL 107 TuTh 11:00 AM-12:20 PM MST = 18:00-19:20 UTC
        ("priya@ualberta.ca", "BIOL 107 — Introduction to Biology I", "SAB 3-46",
         expand_weekly_class(["TU", "TH"], 18, 0, timedelta(minutes=80)), "rg-priya-ua-biol107", "#22C55E"),
        # MATH 100 TuTh 2:00-3:20 PM MST = 21:00-22:20 UTC
        ("priya@ualberta.ca", "MATH 100 — Calculus I for Engineers", "ETLC E1-008",
         expand_weekly_class(["TU", "TH"], 21, 0, timedelta(minutes=80)), "rg-priya-ua-math100", "#8B5CF6"),
    ]
    # Recurring class events — tyler
    tyler_classes = [
        # ECON 101 TuTh 8:00-9:20 AM MST = 15:00-16:20 UTC
        ("tyler@ualberta.ca", "ECON 101 — Introduction to Microeconomics", "BUS 2-09",
         expand_weekly_class(["TU", "TH"], 15, 0, timedelta(minutes=80)), "rg-tyler-econ101", "#3B82F6"),
        # SOC 100 MWF 10:00-10:50 AM MST = 17:00-17:50 UTC
        ("tyler@ualberta.ca", "SOC 100 — Introduction to Sociology", "ECHA L1-190",
         expand_weekly_class(["MO", "WE", "FR"], 17, 0, timedelta(minutes=50)), "rg-tyler-soc100", "#EAB308"),
        # MUS 100 MWF 2:00-2:50 PM MST = 21:00-21:50 UTC
        ("tyler@ualberta.ca", "MUS 100 — Introduction to Music", "FAB 3-66",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-tyler-mus100", "#EC4899"),
    ]
    # Recurring class events — aisha
    aisha_classes = [
        # MATH 125 MWF 9:00-9:50 AM MST = 16:00-16:50 UTC
        ("aisha@ualberta.ca", "MATH 125 — Linear Algebra I", "CAB 239",
         expand_weekly_class(["MO", "WE", "FR"], 16, 0, timedelta(minutes=50)), "rg-aisha-math125", "#3B82F6"),
        # POLS 101 TuTh 10:00-11:20 AM MST = 17:00-18:20 UTC
        ("aisha@ualberta.ca", "POLS 101 — Introduction to Political Science", "ECHA L1-060",
         expand_weekly_class(["TU", "TH"], 17, 0, timedelta(minutes=80)), "rg-aisha-pols101", "#A855F7"),
        # HIST 103 MWF 2:00-2:50 PM MST = 21:00-21:50 UTC
        ("aisha@ualberta.ca", "HIST 103 — Western Civilization to 1500", "HUB 23",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-aisha-hist103", "#06B6D4"),
    ]
    # Recurring class events — jake
    jake_classes = [
        # PHYS 124 MWF 8:00-8:50 AM MST = 15:00-15:50 UTC
        ("jake@ualberta.ca", "PHYS 124 — Particles and Waves", "CCIS 1-140",
         expand_weekly_class(["MO", "WE", "FR"], 15, 0, timedelta(minutes=50)), "rg-jake-phys124", "#EF6F6C"),
        # CHEM 103 TuTh 11:00 AM-12:20 PM MST = 18:00-19:20 UTC
        ("jake@ualberta.ca", "CHEM 103 — General Chemistry for Engineers", "E1-001",
         expand_weekly_class(["TU", "TH"], 18, 0, timedelta(minutes=80)), "rg-jake-chem103", "#F97316"),
        # MATH 114 MWF 1:00-1:50 PM MST = 20:00-20:50 UTC
        ("jake@ualberta.ca", "MATH 114 — Calculus II", "CAB 239",
         expand_weekly_class(["MO", "WE", "FR"], 20, 0, timedelta(minutes=50)), "rg-jake-math114", "#22C55E"),
    ]
    # Recurring class events — mei
    mei_classes = [
        # ENGL 103 MWF 9:00-9:50 AM MST = 16:00-16:50 UTC
        ("mei@ualberta.ca", "ENGL 103 — The Craft of Writing", "HUB 23",
         expand_weekly_class(["MO", "WE", "FR"], 16, 0, timedelta(minutes=50)), "rg-mei-engl103", "#EAB308"),
        # ART 100 TuTh 10:00-11:20 AM MST = 17:00-18:20 UTC
        ("mei@ualberta.ca", "ART 100 — Introduction to Art History", "FAB 1-64",
         expand_weekly_class(["TU", "TH"], 17, 0, timedelta(minutes=80)), "rg-mei-art100", "#EC4899"),
        # SOC 210 MWF 2:00-2:50 PM MST = 21:00-21:50 UTC
        ("mei@ualberta.ca", "SOC 210 — Social Inequality", "ECHA L1-060",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-mei-soc210", "#8B5CF6"),
    ]
    # Recurring class events — omar
    omar_classes = [
        # BIOL 108 MWF 8:00-8:50 AM MST = 15:00-15:50 UTC
        ("omar@ualberta.ca", "BIOL 108 — Cell Biology and Genetics", "SAB 3-46",
         expand_weekly_class(["MO", "WE", "FR"], 15, 0, timedelta(minutes=50)), "rg-omar-biol108", "#22C55E"),
        # PSYC 225 TuTh 9:00-10:20 AM MST = 16:00-17:20 UTC
        ("omar@ualberta.ca", "PSYC 225 — Psychology of Personality", "ECHA L1-190",
         expand_weekly_class(["TU", "TH"], 16, 0, timedelta(minutes=80)), "rg-omar-psyc225", "#A855F7"),
        # CHEM 261 MWF 2:00-2:50 PM MST = 21:00-21:50 UTC
        ("omar@ualberta.ca", "CHEM 261 — Organic Chemistry I", "E1-001",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-omar-chem261", "#F97316"),
    ]
    # Recurring class events — chloe
    chloe_classes = [
        # PSYC 104 MWF 10:00-10:50 AM MST = 17:00-17:50 UTC
        ("chloe@ualberta.ca", "PSYC 104 — Introduction to Psychology", "ECHA L1-060",
         expand_weekly_class(["MO", "WE", "FR"], 17, 0, timedelta(minutes=50)), "rg-chloe-psyc104", "#A855F7"),
        # SOC 225 TuTh 11:00 AM-12:20 PM MST = 18:00-19:20 UTC
        ("chloe@ualberta.ca", "SOC 225 — Race, Ethnicity and Society", "HUB 14",
         expand_weekly_class(["TU", "TH"], 18, 0, timedelta(minutes=80)), "rg-chloe-soc225", "#3B82F6"),
        # ENGL 135 MWF 2:00-2:50 PM MST = 21:00-21:50 UTC
        ("chloe@ualberta.ca", "ENGL 135 — Reading Popular Culture", "HUB 23",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-chloe-engl135", "#06B6D4"),
    ]
    # Recurring class events — ethan
    ethan_classes = [
        # CMPUT 325 MWF 9:00-9:50 AM MST = 16:00-16:50 UTC
        ("ethan@ualberta.ca", "CMPUT 325 — Non-Procedural Programming", "ETLC E1-013",
         expand_weekly_class(["MO", "WE", "FR"], 16, 0, timedelta(minutes=50)), "rg-ethan-cmput325", "#3B82F6"),
        # ECE 240 TuTh 11:00 AM-12:20 PM MST = 18:00-19:20 UTC
        ("ethan@ualberta.ca", "ECE 240 — Electronic Systems", "ETLC E1-017",
         expand_weekly_class(["TU", "TH"], 18, 0, timedelta(minutes=80)), "rg-ethan-ece240", "#EF6F6C"),
        # MATH 228 MWF 1:00-1:50 PM MST = 20:00-20:50 UTC
        ("ethan@ualberta.ca", "MATH 228 — Numerical Methods I", "CCIS 1-160",
         expand_weekly_class(["MO", "WE", "FR"], 20, 0, timedelta(minutes=50)), "rg-ethan-math228", "#F97316"),
    ]
    # Recurring class events — nadia
    nadia_classes = [
        # CHEM 102 TuTh 8:00-9:20 AM MST = 15:00-16:20 UTC
        ("nadia@ualberta.ca", "CHEM 102 — Introductory University Chemistry II", "E1-001",
         expand_weekly_class(["TU", "TH"], 15, 0, timedelta(minutes=80)), "rg-nadia-chem102", "#F97316"),
        # MATH 315 MWF 10:00-10:50 AM MST = 17:00-17:50 UTC
        ("nadia@ualberta.ca", "MATH 315 — Ordinary Differential Equations", "CAB 239",
         expand_weekly_class(["MO", "WE", "FR"], 17, 0, timedelta(minutes=50)), "rg-nadia-math315", "#22C55E"),
        # BIOL 208 TuTh 1:00-2:20 PM MST = 20:00-21:20 UTC
        ("nadia@ualberta.ca", "BIOL 208 — Molecular Biology of the Cell", "SAB 3-46",
         expand_weekly_class(["TU", "TH"], 20, 0, timedelta(minutes=80)), "rg-nadia-biol208", "#3B82F6"),
    ]
    # Recurring class events — sam
    sam_classes = [
        # ECON 282 MWF 8:00-8:50 AM MST = 15:00-15:50 UTC
        ("sam@ualberta.ca", "ECON 282 — Intermediate Microeconomic Theory", "BUS 2-09",
         expand_weekly_class(["MO", "WE", "FR"], 15, 0, timedelta(minutes=50)), "rg-sam-econ282", "#EAB308"),
        # BUS 201 TuTh 10:00-11:20 AM MST = 17:00-18:20 UTC
        ("sam@ualberta.ca", "BUS 201 — Business Writing and Communication", "BUS 3-12",
         expand_weekly_class(["TU", "TH"], 17, 0, timedelta(minutes=80)), "rg-sam-bus201", "#06B6D4"),
        # SOC 350 MWF 2:00-2:50 PM MST = 21:00-21:50 UTC
        ("sam@ualberta.ca", "SOC 350 — Media and Society", "HUB 14",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-sam-soc350", "#8B5CF6"),
    ]
    # Recurring class events — bob
    bob_classes = [
        # CMPUT 229 MWF 8:00-8:50 AM MST = 15:00-15:50 UTC
        ("bob@ualberta.ca", "CMPUT 229 — Computer Organization and Architecture I", "ETLC E1-013",
         expand_weekly_class(["MO", "WE", "FR"], 15, 0, timedelta(minutes=50)), "rg-bob-cmput229", "#3B82F6"),
        # MATH 225 TuTh 10:00-11:20 AM MST = 17:00-18:20 UTC
        ("bob@ualberta.ca", "MATH 225 — Linear Algebra I", "CAB 239",
         expand_weekly_class(["TU", "TH"], 17, 0, timedelta(minutes=80)), "rg-bob-math225", "#22C55E"),
        # POLS 101 MWF 2:00-2:50 PM MST = 21:00-21:50 UTC
        ("bob@ualberta.ca", "POLS 101 — Introduction to Political Science", "HUB 14",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-bob-pols101", "#A855F7"),
    ]
    # Recurring class events — carol
    carol_classes = [
        # ENGL 303 MWF 9:00-9:50 AM MST = 16:00-16:50 UTC
        ("carol@ualberta.ca", "ENGL 303 — Introduction to Creative Writing", "HUB 14",
         expand_weekly_class(["MO", "WE", "FR"], 16, 0, timedelta(minutes=50)), "rg-carol-engl303", "#EAB308"),
        # ART 110 TuTh 11:00 AM-12:20 PM MST = 18:00-19:20 UTC
        ("carol@ualberta.ca", "ART 110 — Introduction to Visual Arts", "FAB 1-64",
         expand_weekly_class(["TU", "TH"], 18, 0, timedelta(minutes=80)), "rg-carol-art110", "#EC4899"),
        # LING 101 MWF 1:00-1:50 PM MST = 20:00-20:50 UTC
        ("carol@ualberta.ca", "LING 101 — Introduction to Linguistics", "HUB 23",
         expand_weekly_class(["MO", "WE", "FR"], 20, 0, timedelta(minutes=50)), "rg-carol-ling101", "#06B6D4"),
    ]
    # Recurring class events — dave
    dave_classes = [
        # CMPUT 272 TuTh 9:00-10:20 AM MST = 16:00-17:20 UTC
        ("dave@ualberta.ca", "CMPUT 272 — Formal Systems and Logic in Computing", "ETLC E1-017",
         expand_weekly_class(["TU", "TH"], 16, 0, timedelta(minutes=80)), "rg-dave-cmput272", "#8B5CF6"),
        # MATH 264 MWF 11:00-11:50 AM MST = 18:00-18:50 UTC
        ("dave@ualberta.ca", "MATH 264 — Multivariable Calculus for Engineers", "CCIS 1-140",
         expand_weekly_class(["MO", "WE", "FR"], 18, 0, timedelta(minutes=50)), "rg-dave-math264", "#22C55E"),
        # PHYS 244 TuTh 2:00-3:20 PM MST = 21:00-22:20 UTC
        ("dave@ualberta.ca", "PHYS 244 — Modern Physics Experiments", "CCIS 1-160",
         expand_weekly_class(["TU", "TH"], 21, 0, timedelta(minutes=80)), "rg-dave-phys244", "#EF6F6C"),
    ]
    # Recurring class events — president
    president_classes = [
        # POLS 306 MWF 9:00-9:50 AM MST = 16:00-16:50 UTC
        ("president@ualberta.ca", "POLS 306 — Canadian Government and Politics", "HUB 14",
         expand_weekly_class(["MO", "WE", "FR"], 16, 0, timedelta(minutes=50)), "rg-president-pols306", "#3B82F6"),
        # LAW 101 TuTh 11:00 AM-12:20 PM MST = 18:00-19:20 UTC
        ("president@ualberta.ca", "LAW 101 — Introduction to Law", "LAW 106",
         expand_weekly_class(["TU", "TH"], 18, 0, timedelta(minutes=80)), "rg-president-law101", "#EF6F6C"),
        # HIST 248 MWF 2:00-2:50 PM MST = 21:00-21:50 UTC
        ("president@ualberta.ca", "HIST 248 — Canadian History Since Confederation", "HUB 23",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-president-hist248", "#F97316"),
    ]
    # Recurring class events — jordan
    jordan_classes = [
        # BUS 311 MWF 9:00-9:50 AM MST = 16:00-16:50 UTC
        ("jordan@ualberta.ca", "BUS 311 — Introduction to Marketing", "BUS 2-09",
         expand_weekly_class(["MO", "WE", "FR"], 16, 0, timedelta(minutes=50)), "rg-jordan-bus311", "#06B6D4"),
        # ECON 102 TuTh 10:00-11:20 AM MST = 17:00-18:20 UTC
        ("jordan@ualberta.ca", "ECON 102 — Introduction to Macroeconomics", "BUS 3-12",
         expand_weekly_class(["TU", "TH"], 17, 0, timedelta(minutes=80)), "rg-jordan-econ102", "#EAB308"),
        # ENGL 225 MWF 1:00-1:50 PM MST = 20:00-20:50 UTC
        ("jordan@ualberta.ca", "ENGL 225 — Survey of British Literature", "HUB 23",
         expand_weekly_class(["MO", "WE", "FR"], 20, 0, timedelta(minutes=50)), "rg-jordan-engl225", "#22C55E"),
    ]
    count_recurring = 0
    all_recurring_classes = (
        alice_classes + eve_classes + fatima_classes + marcus_classes + priya_ua_classes +
        tyler_classes + aisha_classes + jake_classes + mei_classes + omar_classes +
        chloe_classes + ethan_classes + nadia_classes + sam_classes +
        bob_classes + carol_classes + dave_classes + president_classes + jordan_classes
    )
    for email, title, location, occurrences, rg_id, color in all_recurring_classes:
        for start_at, end_at in occurrences:
            cur.execute(
                """
                INSERT INTO user_calendar_event
                    (event_id, calendar_id, title, location, start_at, end_at, description, source_type,
                     is_recurring, recurrence_group_id, rrule, color)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (str(uuid.uuid4()), str(_UA_CALENDARS[email]), title, location,
                 start_at, end_at, "Class", "manual", True, rg_id, None, color),
            )
            count_recurring += 1

    total = len(one_off) + count_recurring
    print(f"[UA] Inserted {total} calendar events ({count_recurring} recurring).")


def _h(hours: int, minutes: int = 0):
    return timedelta(hours=hours, minutes=minutes)


# ---------------------------------------------------------------------------
# Activity Log
# ---------------------------------------------------------------------------

def _seed_activity_log(cur):
    entries = [
        ("UNIVERSITY_REQUESTED", PRESIDENT_UA_ID, "Sam President",   UNIV_UA_ID,       "University of Alberta", UNIV_UA_ID, "University of Alberta", days_ago(30)),
        ("UNIVERSITY_APPROVED",  ADMIN_ID,         "Admin User",      UNIV_UA_ID,       "University of Alberta", UNIV_UA_ID, "University of Alberta", days_ago(28)),
        ("STUDENT_UNION_CREATED",ADMIN_ID,         "Admin User",      SU_UA_ID,         "UASU",                  UNIV_UA_ID, "University of Alberta", days_ago(28)),
        ("CLUB_REQUESTED",       ALICE_UA_ID,      "Alice Smith",     CLUB_PLC_ID,      "Pokemon Lovers Club",   UNIV_UA_ID, "University of Alberta", days_ago(20)),
        ("CLUB_APPROVED",        PRESIDENT_UA_ID,  "Sam President",   CLUB_PLC_ID,      "Pokemon Lovers Club",   UNIV_UA_ID, "University of Alberta", days_ago(18)),
        ("CLUB_REQUESTED",       BOB_UA_ID,        "Bob Jones",       CLUB_CHESS_UA_ID, "Chess Club",            UNIV_UA_ID, "University of Alberta", days_ago(15)),
        ("CLUB_APPROVED",        PRESIDENT_UA_ID,  "Sam President",   CLUB_CHESS_UA_ID, "Chess Club",            UNIV_UA_ID, "University of Alberta", days_ago(13)),
        ("CLUB_REQUESTED",       CAROL_UA_ID,      "Carol White",     CLUB_ANIME_UA_ID, "Anime Society",         UNIV_UA_ID, "University of Alberta", days_ago(12)),
        ("CLUB_APPROVED",        PRESIDENT_UA_ID,  "Sam President",   CLUB_ANIME_UA_ID, "Anime Society",         UNIV_UA_ID, "University of Alberta", days_ago(10)),
        ("CLUB_REQUESTED",       DAVE_UA_ID,       "Dave Brown",      CLUB_BGC_UA_ID,   "Board Games Club",      UNIV_UA_ID, "University of Alberta", days_ago(5)),
        ("CLUB_REQUESTED",       EVE_UA_ID,        "Eve Taylor",      CLUB_HC_UA_ID,    "Hiking Club",           UNIV_UA_ID, "University of Alberta", days_ago(7)),
        ("CLUB_DENIED",          PRESIDENT_UA_ID,  "Sam President",   CLUB_HC_UA_ID,    "Hiking Club",           UNIV_UA_ID, "University of Alberta", days_ago(4)),
    ]
    for (activity_type, actor_id, actor_name, target_id, target_name, univ_id, univ_name, occurred_at) in entries:
        cur.execute(
            """
            INSERT INTO activity_log
                (id, activity_type, actor_user_id, actor_name,
                 target_id, target_name, university_id, university_name, occurred_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), activity_type, str(actor_id), actor_name,
             str(target_id), target_name, str(univ_id), univ_name, occurred_at),
        )
    print(f"[UA] Inserted {len(entries)} activity log entries.")
