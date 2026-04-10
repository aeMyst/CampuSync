"""
seed_ubc.py — Seeds the University of British Columbia dataset.

Called by seed.py after seed_ualberta().
All UUIDs are fixed constants from seed_common so upload_media.py can
resolve SeaweedFS paths without querying the DB.
"""

import uuid
from datetime import datetime, timedelta, timezone

from seed_common import (
    now_utc, days_ago, days_ahead, expand_weekly_class, PLAIN_PASSWORD, hash_password,
    # Admin (shared — already inserted by seed_ualberta)
    ADMIN_ID,
    # UBC users
    LIAM_UBC_ID, MAYA_UBC_ID, SARAH_UBC_ID, JAMES_UBC_ID,
    PRIYA_UBC_ID, HENRY_UBC_ID, NINA_UBC_ID,
    # University / SU
    UNIV_UBC_ID, SU_UBC_ID,
    # Tags (UBC)
    TAG_ROBOTICS_ID, TAG_PHOTO_ID, TAG_DEBATE_ID, TAG_TECH_ID,
    TAG_OUTDOOR_ID, TAG_CREATIVE_ID, TAG_COMMUNITY_ID,
    # Clubs
    CLUB_UBCR_ID, CLUB_UBCPS_ID, CLUB_UBCDC_ID, CLUB_CC_UBC_ID, CLUB_SSS_UBC_ID,
    # Posts (regular)
    POST_UBC_AMS_WELCOME_ID, POST_UBC_AMS_ANNOUNCE_ID, POST_UBC_AMS_DRAFT_ID,
    POST_UBC_ROBOTICS_POST_ID, POST_UBC_ROBOTICS_MEETUP_ID, POST_UBC_ROBOTICS_BATTLE_ID,
    POST_UBC_PHOTO_POST_ID, POST_UBC_DEBATE_POST_ID,
    # Posts (event)
    POST_UBC_EV_AMS_SPRING_ID, POST_UBC_EV_ROBOTICS_DEMO_ID, POST_UBC_EV_PHOTO_ID,
    POST_UBC_EV_DEBATE_ID, POST_UBC_EV_AMS_GALA_ID,
)


def seed_ubc(cur):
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
# Users  (UBC only — admin is already inserted by seed_ualberta)
# ---------------------------------------------------------------------------

_USERS = [
    {"user_id": LIAM_UBC_ID,  "first_name": "Liam",   "last_name": "Chen",    "email": "liam.chen@student.ubc.ca",    "role": "USER"},
    {"user_id": MAYA_UBC_ID,  "first_name": "Maya",   "last_name": "Patel",   "email": "maya.patel@student.ubc.ca",   "role": "USER"},
    {"user_id": SARAH_UBC_ID, "first_name": "Sarah",  "last_name": "Kim",     "email": "sarah.kim@student.ubc.ca",    "role": "USER"},
    {"user_id": JAMES_UBC_ID, "first_name": "James",  "last_name": "Okafor",  "email": "james.okafor@student.ubc.ca", "role": "USER"},
    {"user_id": PRIYA_UBC_ID, "first_name": "Priya",  "last_name": "Sharma",  "email": "priya.sharma@student.ubc.ca", "role": "USER"},
    {"user_id": HENRY_UBC_ID, "first_name": "Henry",  "last_name": "Liu",     "email": "henry.liu@student.ubc.ca",    "role": "USER"},
    {"user_id": NINA_UBC_ID,  "first_name": "Nina",   "last_name": "Ross",    "email": "nina.ross@student.ubc.ca",    "role": "USER"},
]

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
    print(f"[UBC] Inserted {len(_USERS)} users.")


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
            str(UNIV_UBC_ID),
            "University of British Columbia",
            "student.ubc.ca",
            "APPROVED",
            str(ADMIN_ID),
            str(LIAM_UBC_ID),
            "#002145",
        ),
    )
    print("[UBC] Inserted university.")


# ---------------------------------------------------------------------------
# Student Union (AMS)
# ---------------------------------------------------------------------------

def _seed_su(cur):
    cur.execute(
        """
        INSERT INTO student_unions (id, name, university_id, status, discord_url, instagram_url, linkedin_url, external_url, primary_email, contact_email)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """,
        (
            str(SU_UBC_ID), "AMS", str(UNIV_UBC_ID), "APPROVED",
            "https://discord.gg/amsubc", "https://instagram.com/amsubc", None, "https://ams.ubc.ca",
            "ams@ubc.ca", "ams.contact@ubc.ca",
        ),
    )
    print("[UBC] Inserted student union.")


def _seed_su_memberships(cur):
    rows = [
        (LIAM_UBC_ID,  "SU_PRESIDENT"),
        (MAYA_UBC_ID,  "SU_EXEC"),
        (SARAH_UBC_ID, "SU_MEMBER"),
    ]
    for uid, role in rows:
        cur.execute(
            """
            INSERT INTO student_unions_memberships (id, student_union_id, user_id, role, join_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(SU_UBC_ID), str(uid), role, days_ago(60)),
        )
    print(f"[UBC] Inserted {len(rows)} SU memberships.")


# ---------------------------------------------------------------------------
# Clubs
# ---------------------------------------------------------------------------

_CLUBS = [
    {
        "id": CLUB_UBCR_ID,
        "name": "UBC Robotics Club", "acronym": "UBCR",
        "description": "Building autonomous robots and competing at regional and national competitions.",
        "status": "APPROVED", "requested_by": "james.okafor@student.ubc.ca", "deny_reason": None,
        "discord_url": "https://discord.gg/ubcrobotics", "instagram_url": "https://instagram.com/ubcrobotics",
    },
    {
        "id": CLUB_UBCPS_ID,
        "name": "UBC Photography Society", "acronym": "UBCPS",
        "description": "Celebrating photography through workshops, exhibits, and campus photo walks.",
        "status": "APPROVED", "requested_by": "priya.sharma@student.ubc.ca", "deny_reason": None,
        "discord_url": "https://discord.gg/ubcphoto", "instagram_url": "https://instagram.com/ubcphotosociety",
    },
    {
        "id": CLUB_UBCDC_ID,
        "name": "UBC Debate Club", "acronym": "UBCDC",
        "description": "Competitive parliamentary debate and public speaking for all levels.",
        "status": "APPROVED", "requested_by": "nina.ross@student.ubc.ca", "deny_reason": None,
        "discord_url": "https://discord.gg/ubcdebate", "instagram_url": None,
    },
    {
        "id": CLUB_CC_UBC_ID,
        "name": "Coding & Coffee", "acronym": "CC",
        "description": "Weekly coding sessions with free coffee and collaborative problem-solving.",
        "status": "PENDING", "requested_by": "henry.liu@student.ubc.ca", "deny_reason": None,
        "discord_url": None, "instagram_url": None,
    },
    {
        "id": CLUB_SSS_UBC_ID,
        "name": "Skiing & Snowboarding Society", "acronym": "SSS",
        "description": "Organized ski and snowboard trips to Whistler and local mountains.",
        "status": "DENIED", "requested_by": "maya.patel@student.ubc.ca",
        "deny_reason": "Overlaps with existing outdoor recreation club",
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
                str(SU_UBC_ID), c["status"],
                str(_u(c["requested_by"])["user_id"]), c["deny_reason"],
                c["discord_url"], c["instagram_url"], None, None, None, None, None, None,
            ),
        )
    print(f"[UBC] Inserted {len(_CLUBS)} clubs.")


def _seed_club_memberships(cur):
    rows = [
        # UBC Robotics Club
        (CLUB_UBCR_ID,  JAMES_UBC_ID, "CLUB_PRESIDENT"),
        (CLUB_UBCR_ID,  PRIYA_UBC_ID, "CLUB_EXEC"),
        (CLUB_UBCR_ID,  SARAH_UBC_ID, "CLUB_MEMBER"),
        (CLUB_UBCR_ID,  HENRY_UBC_ID, "CLUB_MEMBER"),
        # UBC Photography Society
        (CLUB_UBCPS_ID, PRIYA_UBC_ID, "CLUB_PRESIDENT"),
        (CLUB_UBCPS_ID, HENRY_UBC_ID, "CLUB_EXEC"),
        (CLUB_UBCPS_ID, NINA_UBC_ID,  "CLUB_MEMBER"),
        # UBC Debate Club
        (CLUB_UBCDC_ID, NINA_UBC_ID,  "CLUB_PRESIDENT"),
        (CLUB_UBCDC_ID, JAMES_UBC_ID, "CLUB_EXEC"),
    ]
    for cid, uid, role in rows:
        cur.execute(
            """
            INSERT INTO club_memberships (id, club_id, user_id, role, join_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(cid), str(uid), role, days_ago(30)),
        )
    print(f"[UBC] Inserted {len(rows)} club memberships.")


# ---------------------------------------------------------------------------
# Tags
# ---------------------------------------------------------------------------

_TAGS = [
    {"id": TAG_ROBOTICS_ID,  "name": "Robotics",     "slug": "robotics"},
    {"id": TAG_PHOTO_ID,     "name": "Photography",  "slug": "photography"},
    {"id": TAG_DEBATE_ID,    "name": "Debate",       "slug": "debate"},
    {"id": TAG_TECH_ID,      "name": "Tech",         "slug": "tech"},
    {"id": TAG_OUTDOOR_ID,   "name": "Outdoor",      "slug": "outdoor"},
    {"id": TAG_CREATIVE_ID,  "name": "Creative",     "slug": "creative"},
    {"id": TAG_COMMUNITY_ID, "name": "Community",    "slug": "community"},
]

_TAG_BY_SLUG = {t["slug"]: t for t in _TAGS}


def _seed_tags(cur):
    for t in _TAGS:
        cur.execute(
            "INSERT INTO tags (id, name, slug) VALUES (%s, %s, %s)",
            (str(t["id"]), t["name"], t["slug"]),
        )
    print(f"[UBC] Inserted {len(_TAGS)} tags.")


def _seed_club_tags(cur):
    rows = [
        (CLUB_UBCR_ID,  TAG_ROBOTICS_ID),
        (CLUB_UBCR_ID,  TAG_TECH_ID),
        (CLUB_UBCPS_ID, TAG_PHOTO_ID),
        (CLUB_UBCPS_ID, TAG_CREATIVE_ID),
        (CLUB_UBCDC_ID, TAG_DEBATE_ID),
        (CLUB_UBCDC_ID, TAG_COMMUNITY_ID),
    ]
    for cid, tid in rows:
        cur.execute(
            "INSERT INTO club_tags (id, club_id, tag_id, created_at) VALUES (%s, %s, %s, %s)",
            (str(uuid.uuid4()), str(cid), str(tid), days_ago(30)),
        )
    print(f"[UBC] Inserted {len(rows)} club tags.")


# ---------------------------------------------------------------------------
# Posts (regular + event)
# ---------------------------------------------------------------------------

def _ev(y, mo, d, h, mi=0):
    return datetime(y, mo, d, h, mi, 0, tzinfo=timezone.utc)


_POSTS = [
    # ---- AMS (SU) posts ----
    {
        "id": POST_UBC_AMS_WELCOME_ID, "owner_type": "SU", "owner_id": SU_UBC_ID,
        "author": "liam.chen@student.ubc.ca",
        "title": "AMS Fall Welcome — You Belong Here",
        "content": "Welcome to UBC! The AMS is here to support your journey from day one. Check out our events calendar, connect with clubs, and stop by the Nest to say hello. We\u2019re so glad you\u2019re here.",
        "status": "PUBLISHED", "announce_at": days_ago(5), "tags": ["community"], "created_at": days_ago(5),
    },
    {
        "id": POST_UBC_AMS_ANNOUNCE_ID, "owner_type": "SU", "owner_id": SU_UBC_ID,
        "author": "maya.patel@student.ubc.ca",
        "title": "Spring Events Announcement",
        "content": "The AMS has a packed schedule of spring events including the Spring Social, end-of-year gala, and more. Full details coming soon \u2014 watch this space!",
        "status": "PUBLISHED", "announce_at": days_ago(2), "tags": ["community"], "created_at": days_ago(2),
    },
    {
        "id": POST_UBC_AMS_DRAFT_ID, "owner_type": "SU", "owner_id": SU_UBC_ID,
        "author": "liam.chen@student.ubc.ca",
        "title": "End-of-Year Thank You",
        "content": "Draft: A message from the AMS President thanking all students, volunteers, and club executives for an incredible year.",
        "status": "DRAFT", "tags": ["community"], "created_at": days_ago(1),
    },
    # ---- Robotics Club posts ----
    {
        "id": POST_UBC_ROBOTICS_POST_ID, "owner_type": "CLUB", "owner_id": CLUB_UBCR_ID,
        "author": "james.okafor@student.ubc.ca",
        "title": "Demo Day Recap \u2014 Our Best Build Yet",
        "content": "Last week\u2019s demo was a massive success! Our autonomous navigation robot completed all three challenge courses without manual intervention. Huge thanks to everyone who stayed late in the lab. Check out the photos below!",
        "status": "PUBLISHED", "tags": ["robotics", "tech"], "created_at": days_ago(8),
    },
    {
        "id": POST_UBC_ROBOTICS_MEETUP_ID, "owner_type": "CLUB", "owner_id": CLUB_UBCR_ID,
        "author": "priya.sharma@student.ubc.ca",
        "title": "Robotics Meetup \u2014 Session 3",
        "content": "Session 3 was all about sensor integration and PID tuning. We walked through practical examples and everyone got hands-on time with the hardware. Next session: path-planning algorithms.",
        "status": "PUBLISHED", "tags": ["robotics", "tech"], "created_at": days_ago(4),
    },
    {
        "id": POST_UBC_ROBOTICS_BATTLE_ID, "owner_type": "CLUB", "owner_id": CLUB_UBCR_ID,
        "author": "james.okafor@student.ubc.ca",
        "title": "Members-Only Build Sprint",
        "content": "Exclusive build sprint for club members! We\u2019ll be completing the chassis assembly and wiring harness for the spring competition bot. Snacks provided. RSVP required.",
        "status": "SCHEDULED", "announce_at": days_ahead(6), "tags": ["robotics"], "created_at": days_ago(1),
    },
    # ---- Photography Society post ----
    {
        "id": POST_UBC_PHOTO_POST_ID, "owner_type": "CLUB", "owner_id": CLUB_UBCPS_ID,
        "author": "priya.sharma@student.ubc.ca",
        "title": "Campus Through the Lens",
        "content": "Our latest campus photo walk was amazing! Members captured everything from the rose garden to the Marine Drive fog. Submissions are open \u2014 add your best shot to the shared album by Friday.",
        "status": "PUBLISHED", "tags": ["photography", "creative"], "created_at": days_ago(5),
    },
    # ---- Debate Club post ----
    {
        "id": POST_UBC_DEBATE_POST_ID, "owner_type": "CLUB", "owner_id": CLUB_UBCDC_ID,
        "author": "nina.ross@student.ubc.ca",
        "title": "Parliamentary Debate Workshop Results",
        "content": "Twelve members practiced British Parliamentary format this week. Standout performances from our two newest members! Recordings available on our shared drive. See you at the championships.",
        "status": "PUBLISHED", "tags": ["debate", "community"], "created_at": days_ago(6),
    },
    # ---- Event posts ----
    {
        "id": POST_UBC_EV_AMS_SPRING_ID, "owner_type": "SU", "owner_id": SU_UBC_ID,
        "author": "liam.chen@student.ubc.ca",
        "title": "AMS Spring Social",
        "content": "The biggest AMS social of the semester is here! Join us at the Nest for live music, food trucks, and a chance to connect with the UBC community before exams. Free entry for UBC students.",
        "status": "PUBLISHED", "announce_at": days_ago(3), "tags": ["community"], "created_at": days_ago(3),
        "event_start_at": _ev(2026, 4, 11, 17), "event_end_at": _ev(2026, 4, 11, 20),
        "location": "UBC Nest Building, Great Hall",
    },
    {
        "id": POST_UBC_EV_ROBOTICS_DEMO_ID, "owner_type": "CLUB", "owner_id": CLUB_UBCR_ID,
        "author": "james.okafor@student.ubc.ca",
        "title": "Robotics Club Demo Day",
        "content": "Open to the public! Come see our autonomous robots in action at the ICCS Building Atrium. Live demonstrations, Q&A with the team, and hands-on mini challenges for visitors.",
        "status": "PUBLISHED", "tags": ["robotics", "tech"], "created_at": days_ago(2),
        "event_start_at": _ev(2026, 4, 16, 13), "event_end_at": _ev(2026, 4, 16, 17),
        "location": "ICCS Building Atrium",
    },
    {
        "id": POST_UBC_EV_PHOTO_ID, "owner_type": "CLUB", "owner_id": CLUB_UBCPS_ID,
        "author": "priya.sharma@student.ubc.ca",
        "title": "Photography Society Spring Exhibit",
        "content": "Our annual spring exhibit showcases student photography from across the semester. Free admission, light refreshments served. Come support your fellow UBC photographers!",
        "status": "PUBLISHED", "tags": ["photography", "creative"], "created_at": days_ago(1),
        "event_start_at": _ev(2026, 4, 17, 15), "event_end_at": _ev(2026, 4, 17, 19),
        "location": "UBC Nest Gallery",
    },
    {
        "id": POST_UBC_EV_DEBATE_ID, "owner_type": "CLUB", "owner_id": CLUB_UBCDC_ID,
        "author": "nina.ross@student.ubc.ca",
        "title": "UBC Debate Championships",
        "content": "The annual UBC inter-club debate championships! Eight teams compete in British Parliamentary format. Finals round open to spectators. Come cheer on your club.",
        "status": "PUBLISHED", "tags": ["debate", "community"], "created_at": days_ago(2),
        "event_start_at": _ev(2026, 4, 22, 18), "event_end_at": _ev(2026, 4, 22, 21),
        "location": "Buchanan Building, Room D317",
    },
    {
        "id": POST_UBC_EV_AMS_GALA_ID, "owner_type": "SU", "owner_id": SU_UBC_ID,
        "author": "maya.patel@student.ubc.ca",
        "title": "AMS End-of-Year Celebration",
        "content": "Celebrate an incredible year with the AMS at the Chan Centre! Dress code: smart casual. Tickets available at the Nest front desk. Limited seats \u2014 grab yours before they\u2019re gone!",
        "status": "PUBLISHED", "announce_at": days_ago(3), "tags": ["community"], "created_at": days_ago(3),
        "event_start_at": _ev(2026, 4, 29, 18), "event_end_at": _ev(2026, 4, 29, 22),
        "location": "Chan Centre for the Performing Arts",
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
    print(f"[UBC] Inserted {len(_POSTS)} posts.")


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
    print(f"[UBC] Inserted {count} post tags.")


# ---------------------------------------------------------------------------
# Post Reactions
# ---------------------------------------------------------------------------

def _seed_post_reactions(cur):
    reactions = [
        (POST_UBC_AMS_WELCOME_ID,    SARAH_UBC_ID, "\U0001f389"),
        (POST_UBC_AMS_WELCOME_ID,    JAMES_UBC_ID, "\U0001f44d"),
        (POST_UBC_AMS_WELCOME_ID,    PRIYA_UBC_ID, "\u2764\ufe0f"),
        (POST_UBC_AMS_ANNOUNCE_ID,   SARAH_UBC_ID, "\U0001f44d"),
        (POST_UBC_AMS_ANNOUNCE_ID,   NINA_UBC_ID,  "\U0001f389"),
        (POST_UBC_ROBOTICS_POST_ID,  SARAH_UBC_ID, "\U0001f44d"),
        (POST_UBC_ROBOTICS_POST_ID,  HENRY_UBC_ID, "\U0001f44d"),
        (POST_UBC_ROBOTICS_POST_ID,  LIAM_UBC_ID,  "\U0001f3c6"),
        (POST_UBC_ROBOTICS_MEETUP_ID,JAMES_UBC_ID, "\U0001f44d"),
        (POST_UBC_ROBOTICS_MEETUP_ID,HENRY_UBC_ID, "\U0001f44d"),
        (POST_UBC_PHOTO_POST_ID,     MAYA_UBC_ID,  "\u2764\ufe0f"),
        (POST_UBC_PHOTO_POST_ID,     NINA_UBC_ID,  "\U0001f44d"),
        (POST_UBC_PHOTO_POST_ID,     SARAH_UBC_ID, "\U0001f389"),
        (POST_UBC_DEBATE_POST_ID,    JAMES_UBC_ID, "\U0001f44d"),
        (POST_UBC_DEBATE_POST_ID,    HENRY_UBC_ID, "\U0001f44d"),
        (POST_UBC_DEBATE_POST_ID,    LIAM_UBC_ID,  "\U0001f3c6"),
    ]
    for post_id, user_id, emoji in reactions:
        cur.execute(
            """
            INSERT INTO post_reactions (id, post_id, user_id, emoji, created_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(post_id), str(user_id), emoji, now_utc()),
        )
    print(f"[UBC] Inserted {len(reactions)} post reactions.")


# ---------------------------------------------------------------------------
# Post Comments
# ---------------------------------------------------------------------------

def _seed_post_comments(cur):
    comment_ids: dict = {}
    top_level = [
        ("c_ams_liam",     POST_UBC_AMS_WELCOME_ID,    LIAM_UBC_ID,  "So excited for this year!",                          days_ago(4)),
        ("c_ams_maya",     POST_UBC_AMS_WELCOME_ID,    MAYA_UBC_ID,  "Let\u2019s make this semester unforgettable.",       days_ago(4)),
        ("c_robotics_priya",POST_UBC_ROBOTICS_POST_ID, PRIYA_UBC_ID, "The sensor calibration finally paid off!",           days_ago(7)),
        ("c_robotics_henry",POST_UBC_ROBOTICS_POST_ID, HENRY_UBC_ID, "Best build we\u2019ve ever put together.",           days_ago(7)),
        ("c_photo_henry",  POST_UBC_PHOTO_POST_ID,     HENRY_UBC_ID, "The fog shots near Marine Drive are stunning.",      days_ago(4)),
        ("c_debate_james", POST_UBC_DEBATE_POST_ID,    JAMES_UBC_ID, "Great prep session everyone. See you at champs!",    days_ago(5)),
    ]
    replies = [
        (POST_UBC_AMS_WELCOME_ID,    SARAH_UBC_ID, "c_ams_liam",      "Can\u2019t wait to meet everyone!",          days_ago(3)),
        (POST_UBC_ROBOTICS_POST_ID,  JAMES_UBC_ID, "c_robotics_priya","Agreed! Late nights in the lab paid off.",   days_ago(6)),
        (POST_UBC_PHOTO_POST_ID,     NINA_UBC_ID,  "c_photo_henry",   "They really are. Post them to the album!",  days_ago(3)),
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
    print(f"[UBC] Inserted {total} post comments.")


# ---------------------------------------------------------------------------
# Calendars & Events
# ---------------------------------------------------------------------------

_UBC_CALENDARS: dict = {}


def _seed_calendars(cur):
    global _UBC_CALENDARS
    for u in _USERS:
        cal_id = uuid.uuid4()
        _UBC_CALENDARS[u["email"]] = cal_id
        cur.execute(
            "INSERT INTO user_calendar (calendar_id, user_id) VALUES (%s, %s)",
            (str(cal_id), str(u["user_id"])),
        )
    print(f"[UBC] Inserted {len(_UBC_CALENDARS)} calendars.")


def _seed_calendar_events(cur):
    one_off = [
        ("liam.chen@student.ubc.ca",    "AMS Spring Social Planning",      "AMS Boardroom",    days_ago(5),   days_ago(5)   + _h(1, 30), "Event planning for spring social."),
        ("liam.chen@student.ubc.ca",    "AMS Executive Meeting",           "AMS Office",       days_ahead(4), days_ahead(4) + _h(1),    "Monthly executive meeting."),
        ("liam.chen@student.ubc.ca",    "Budget Allocation Review",        "AMS Boardroom",    days_ahead(10),days_ahead(10)+ _h(2),    "Review club funding applications."),
        ("maya.patel@student.ubc.ca",   "Event Coordination Call",         "Online",           days_ago(3),   days_ago(3)   + _h(1),    "Coordinate gala logistics."),
        ("maya.patel@student.ubc.ca",   "AMS Promotions Workshop",         "Nest Room 214",    days_ahead(7), days_ahead(7) + _h(1, 30),"Social media strategy workshop."),
        ("priya.sharma@student.ubc.ca", "Photography Contest Planning",    "UBCPS Studio",     days_ago(2),   days_ago(2)   + _h(1),    "Plan the spring exhibit."),
        ("priya.sharma@student.ubc.ca", "Robotics Lab Session",            "ICCS 112",         days_ahead(3), days_ahead(3) + _h(2),    "Integration testing session."),
        ("henry.liu@student.ubc.ca",    "Photography Portfolio Review",    "UBCPS Studio",     days_ago(1),   days_ago(1)   + _h(2),    "Review member portfolios."),
        ("henry.liu@student.ubc.ca",    "Coding Workshop",                 "ICCS 246",         days_ahead(5), days_ahead(5) + _h(2),    "Intro to competitive programming."),
        ("nina.ross@student.ubc.ca",    "Debate Prep Session",             "Buchanan D330",    days_ago(3),   days_ago(3)   + _h(2),    "Practice rounds before championships."),
        ("nina.ross@student.ubc.ca",    "Debate Finals Review",            "Online",           days_ahead(9), days_ahead(9) + _h(1),    "Review championship strategy."),
        ("james.okafor@student.ubc.ca", "Robotics Competition Prep",       "ICCS 112",         days_ago(4),   days_ago(4)   + _h(3),    "Final prep for regional competition."),
        ("james.okafor@student.ubc.ca", "Robotics Exec Meeting",           "Online",           days_ahead(2), days_ahead(2) + _h(1),    "Club logistics and budget."),
    ]
    for email, title, location, start_at, end_at, description in one_off:
        cur.execute(
            """
            INSERT INTO user_calendar_event
                (event_id, calendar_id, title, location, start_at, end_at, description, source_type,
                 is_recurring, recurrence_group_id, rrule)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (str(uuid.uuid4()), str(_UBC_CALENDARS[email]), title, location,
             start_at, end_at, description, "manual", False, None, None),
        )

    # Recurring class events — sarah.kim (PST = UTC-8)
    # One DB row per occurrence mirrors the backend's row-per-occurrence model.
    sarah_classes = [
        # CPSC 310 TuTh 9:30-11:00 AM PST = 17:30-19:00 UTC
        ("sarah.kim@student.ubc.ca", "CPSC 310 — Introduction to Software Engineering", "DMP 110",
         expand_weekly_class(["TU", "TH"], 17, 30, timedelta(minutes=90)), "rg-sarah-cpsc310", "#3B82F6"),
        # MATH 221 MWF 8:00-8:50 AM PST = 16:00-16:50 UTC
        ("sarah.kim@student.ubc.ca", "MATH 221 — Matrix Algebra", "MATH 100",
         expand_weekly_class(["MO", "WE", "FR"], 16, 0, timedelta(minutes=50)), "rg-sarah-math221", "#22C55E"),
        # ENGL 110 TuTh 1:00-2:30 PM PST = 21:00-22:30 UTC
        ("sarah.kim@student.ubc.ca", "ENGL 110 — Approaching the Essay", "Buchanan A201",
         expand_weekly_class(["TU", "TH"], 21, 0, timedelta(minutes=90)), "rg-sarah-engl110", "#EAB308"),
    ]
    # Recurring class events — james.okafor
    james_classes = [
        # CPSC 213 TuTh 11:00 AM-12:30 PM PST = 19:00-20:30 UTC
        ("james.okafor@student.ubc.ca", "CPSC 213 — Introduction to Computer Systems", "DMP 110",
         expand_weekly_class(["TU", "TH"], 19, 0, timedelta(minutes=90)), "rg-james-cpsc213", "#8B5CF6"),
        # STAT 200 MWF 10:00-10:50 AM PST = 18:00-18:50 UTC
        ("james.okafor@student.ubc.ca", "STAT 200 — Elementary Statistics for Applications", "WESB 100",
         expand_weekly_class(["MO", "WE", "FR"], 18, 0, timedelta(minutes=50)), "rg-james-stat200", "#06B6D4"),
        # PHYS 101 MWF 2:00-2:50 PM PST = 22:00-22:50 UTC
        ("james.okafor@student.ubc.ca", "PHYS 101 — Energy and Waves", "Hebb Theatre",
         expand_weekly_class(["MO", "WE", "FR"], 22, 0, timedelta(minutes=50)), "rg-james-phys101", "#EF6F6C"),
    ]
    # Recurring class events — liam.chen
    liam_classes = [
        # POLI 260 MWF 9:00-9:50 AM PST = 17:00-17:50 UTC
        ("liam.chen@student.ubc.ca", "POLI 260 — Introduction to Canadian Politics", "Buchanan A201",
         expand_weekly_class(["MO", "WE", "FR"], 17, 0, timedelta(minutes=50)), "rg-liam-poli260", "#3B82F6"),
        # LAW 201 TuTh 11:00 AM-12:30 PM PST = 19:00-20:30 UTC
        ("liam.chen@student.ubc.ca", "LAW 201 — Introduction to Business Law", "BUCH D228",
         expand_weekly_class(["TU", "TH"], 19, 0, timedelta(minutes=90)), "rg-liam-law201", "#EF6F6C"),
        # COMM 292 MWF 2:00-2:50 PM PST = 22:00-22:50 UTC
        ("liam.chen@student.ubc.ca", "COMM 292 — Organizational Behaviour", "BUCH A104",
         expand_weekly_class(["MO", "WE", "FR"], 22, 0, timedelta(minutes=50)), "rg-liam-comm292", "#F97316"),
    ]
    # Recurring class events — maya.patel
    maya_classes = [
        # COMM 296 MWF 9:00-9:50 AM PST = 17:00-17:50 UTC
        ("maya.patel@student.ubc.ca", "COMM 296 — Introduction to Marketing", "BUCH A202",
         expand_weekly_class(["MO", "WE", "FR"], 17, 0, timedelta(minutes=50)), "rg-maya-comm296", "#EC4899"),
        # PSYC 217 TuTh 9:30-11:00 AM PST = 17:30-19:00 UTC
        ("maya.patel@student.ubc.ca", "PSYC 217 — Research Methods", "BUCH D228",
         expand_weekly_class(["TU", "TH"], 17, 30, timedelta(minutes=90)), "rg-maya-psyc217", "#A855F7"),
        # ENGL 301 MWF 1:00-1:50 PM PST = 21:00-21:50 UTC
        ("maya.patel@student.ubc.ca", "ENGL 301 — Introduction to Research Writing", "Buchanan A201",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-maya-engl301", "#06B6D4"),
    ]
    # Recurring class events — priya.sharma
    priya_sharma_classes = [
        # CPSC 221 TuTh 9:30-11:00 AM PST = 17:30-19:00 UTC
        ("priya.sharma@student.ubc.ca", "CPSC 221 — Basic Algorithms and Data Structures", "DMP 110",
         expand_weekly_class(["TU", "TH"], 17, 30, timedelta(minutes=90)), "rg-priya-sharma-cpsc221", "#3B82F6"),
        # MATH 302 MWF 11:00-11:50 AM PST = 19:00-19:50 UTC
        ("priya.sharma@student.ubc.ca", "MATH 302 — Introduction to Differential Equations", "MATH 100",
         expand_weekly_class(["MO", "WE", "FR"], 19, 0, timedelta(minutes=50)), "rg-priya-sharma-math302", "#22C55E"),
        # PHYS 158 MWF 2:00-2:50 PM PST = 22:00-22:50 UTC
        ("priya.sharma@student.ubc.ca", "PHYS 158 — Introductory Physics for Engineers II", "Hebb Theatre",
         expand_weekly_class(["MO", "WE", "FR"], 22, 0, timedelta(minutes=50)), "rg-priya-sharma-phys158", "#EF6F6C"),
    ]
    # Recurring class events — henry.liu
    henry_classes = [
        # CPSC 110 MWF 9:00-9:50 AM PST = 17:00-17:50 UTC
        ("henry.liu@student.ubc.ca", "CPSC 110 — Computation, Programs and Programming", "DMP 110",
         expand_weekly_class(["MO", "WE", "FR"], 17, 0, timedelta(minutes=50)), "rg-henry-cpsc110", "#8B5CF6"),
        # MATH 103 TuTh 11:00 AM-12:30 PM PST = 19:00-20:30 UTC
        ("henry.liu@student.ubc.ca", "MATH 103 — Integral Calculus with Applications", "MATH 100",
         expand_weekly_class(["TU", "TH"], 19, 0, timedelta(minutes=90)), "rg-henry-math103", "#22C55E"),
        # COMM 291 MWF 2:00-2:50 PM PST = 22:00-22:50 UTC
        ("henry.liu@student.ubc.ca", "COMM 291 — Application of Statistics in Business", "BUCH A104",
         expand_weekly_class(["MO", "WE", "FR"], 22, 0, timedelta(minutes=50)), "rg-henry-comm291", "#06B6D4"),
    ]
    # Recurring class events — nina.ross
    nina_classes = [
        # ENGL 220 MWF 9:00-9:50 AM PST = 17:00-17:50 UTC
        ("nina.ross@student.ubc.ca", "ENGL 220 — Introduction to Literary Studies", "Buchanan A201",
         expand_weekly_class(["MO", "WE", "FR"], 17, 0, timedelta(minutes=50)), "rg-nina-engl220", "#EAB308"),
        # POLI 363 TuTh 9:30-11:00 AM PST = 17:30-19:00 UTC
        ("nina.ross@student.ubc.ca", "POLI 363 — International Relations", "BUCH D228",
         expand_weekly_class(["TU", "TH"], 17, 30, timedelta(minutes=90)), "rg-nina-poli363", "#3B82F6"),
        # PHIL 220 MWF 1:00-1:50 PM PST = 21:00-21:50 UTC
        ("nina.ross@student.ubc.ca", "PHIL 220 — Ethics", "Buchanan A201",
         expand_weekly_class(["MO", "WE", "FR"], 21, 0, timedelta(minutes=50)), "rg-nina-phil220", "#A855F7"),
    ]
    count_recurring = 0
    all_recurring_classes = (
        sarah_classes + james_classes + liam_classes + maya_classes +
        priya_sharma_classes + henry_classes + nina_classes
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
                (str(uuid.uuid4()), str(_UBC_CALENDARS[email]), title, location,
                 start_at, end_at, "Class", "manual", True, rg_id, None, color),
            )
            count_recurring += 1

    total = len(one_off) + count_recurring
    print(f"[UBC] Inserted {total} calendar events ({count_recurring} recurring).")


def _h(hours: int, minutes: int = 0):
    return timedelta(hours=hours, minutes=minutes)


# ---------------------------------------------------------------------------
# Activity Log
# ---------------------------------------------------------------------------

def _seed_activity_log(cur):
    entries = [
        ("UNIVERSITY_REQUESTED", LIAM_UBC_ID,  "Liam Chen",    UNIV_UBC_ID,   "University of British Columbia", UNIV_UBC_ID, "University of British Columbia", days_ago(30)),
        ("UNIVERSITY_APPROVED",  ADMIN_ID,      "Admin User",   UNIV_UBC_ID,   "University of British Columbia", UNIV_UBC_ID, "University of British Columbia", days_ago(28)),
        ("STUDENT_UNION_CREATED",ADMIN_ID,      "Admin User",   SU_UBC_ID,     "AMS",                            UNIV_UBC_ID, "University of British Columbia", days_ago(28)),
        ("CLUB_REQUESTED",       JAMES_UBC_ID,  "James Okafor", CLUB_UBCR_ID,  "UBC Robotics Club",              UNIV_UBC_ID, "University of British Columbia", days_ago(20)),
        ("CLUB_APPROVED",        LIAM_UBC_ID,   "Liam Chen",    CLUB_UBCR_ID,  "UBC Robotics Club",              UNIV_UBC_ID, "University of British Columbia", days_ago(18)),
        ("CLUB_REQUESTED",       PRIYA_UBC_ID,  "Priya Sharma", CLUB_UBCPS_ID, "UBC Photography Society",        UNIV_UBC_ID, "University of British Columbia", days_ago(15)),
        ("CLUB_APPROVED",        LIAM_UBC_ID,   "Liam Chen",    CLUB_UBCPS_ID, "UBC Photography Society",        UNIV_UBC_ID, "University of British Columbia", days_ago(13)),
        ("CLUB_REQUESTED",       NINA_UBC_ID,   "Nina Ross",    CLUB_UBCDC_ID, "UBC Debate Club",                UNIV_UBC_ID, "University of British Columbia", days_ago(12)),
        ("CLUB_APPROVED",        LIAM_UBC_ID,   "Liam Chen",    CLUB_UBCDC_ID, "UBC Debate Club",                UNIV_UBC_ID, "University of British Columbia", days_ago(10)),
        ("CLUB_REQUESTED",       HENRY_UBC_ID,  "Henry Liu",    CLUB_CC_UBC_ID,"Coding & Coffee",                UNIV_UBC_ID, "University of British Columbia", days_ago(5)),
        ("CLUB_REQUESTED",       MAYA_UBC_ID,   "Maya Patel",   CLUB_SSS_UBC_ID,"Skiing & Snowboarding Society", UNIV_UBC_ID, "University of British Columbia", days_ago(7)),
        ("CLUB_DENIED",          LIAM_UBC_ID,   "Liam Chen",    CLUB_SSS_UBC_ID,"Skiing & Snowboarding Society", UNIV_UBC_ID, "University of British Columbia", days_ago(4)),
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
    print(f"[UBC] Inserted {len(entries)} activity log entries.")
