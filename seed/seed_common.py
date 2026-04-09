"""
seed_common.py — Shared utilities and fixed UUID constants for all seed modules.

Fixed UUIDs (not uuid4() per-run) ensure upload_media.py can construct
SeaweedFS paths without querying the database.
"""

import uuid
import bcrypt
from datetime import datetime, timedelta, timezone

# ---------------------------------------------------------------------------
# Time helpers
# ---------------------------------------------------------------------------

def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def days_ago(n: int) -> datetime:
    return now_utc() - timedelta(days=n)


def days_ahead(n: int) -> datetime:
    return now_utc() + timedelta(days=n)


def semester_monday() -> datetime:
    """Monday of the week ~14 weeks before today — used as the recurring class start date.

    14 weeks back puts us near the start of a typical semester regardless of
    when the seed script is run, so the class history is always populated.
    """
    approx_start = now_utc().date() - timedelta(weeks=14)
    monday = approx_start - timedelta(days=approx_start.weekday())
    return datetime(monday.year, monday.month, monday.day, tzinfo=timezone.utc)


def semester_until() -> datetime:
    """End of semester: 17 weeks after semester_monday()."""
    return semester_monday() + timedelta(weeks=17)


# Weekday constants matching Python's date.weekday() (Mon=0 … Sun=6)
_BYDAY_MAP = {"MO": 0, "TU": 1, "WE": 2, "TH": 3, "FR": 4, "SA": 5, "SU": 6}


def expand_weekly_class(
    byday: list[str],
    hour: int,
    minute: int,
    duration: timedelta,
) -> list[tuple[datetime, datetime]]:
    """Return (start, end) pairs for every class occurrence this semester.

    Walks day-by-day from semester_monday() to semester_until(), emitting a
    pair whenever the weekday is in *byday*. Mirrors the backend row-per-
    occurrence model so all classes appear on the calendar.
    """
    until = semester_until()
    occurrences = []
    cursor = semester_monday()
    while cursor <= until:
        if _BYDAY_MAP[cursor.strftime("%a").upper()[:2]] in [_BYDAY_MAP[d] for d in byday]:
            start = cursor.replace(hour=hour, minute=minute)
            occurrences.append((start, start + duration))
        cursor += timedelta(days=1)
    return occurrences


def hash_password(plaintext: str) -> str:
    return bcrypt.hashpw(plaintext.encode(), bcrypt.gensalt(rounds=10)).decode()


PLAIN_PASSWORD = "Password123!"

# ---------------------------------------------------------------------------
# Fixed UUID constants
# UUID format: {prefix}-0000-4000-8000-{12-digit index}
# ---------------------------------------------------------------------------

# ---- Users ----
ADMIN_ID         = uuid.UUID("10000000-0000-4000-8000-000000000001")  # admin@campusync.com

# UAlberta users
PRESIDENT_UA_ID  = uuid.UUID("10000000-0000-4000-8000-000000000002")  # president@ualberta.ca
JORDAN_UA_ID     = uuid.UUID("10000000-0000-4000-8000-000000000003")  # jordan@ualberta.ca
ALICE_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000004")  # alice@ualberta.ca
BOB_UA_ID        = uuid.UUID("10000000-0000-4000-8000-000000000005")  # bob@ualberta.ca
CAROL_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000006")  # carol@ualberta.ca
DAVE_UA_ID       = uuid.UUID("10000000-0000-4000-8000-000000000007")  # dave@ualberta.ca
EVE_UA_ID        = uuid.UUID("10000000-0000-4000-8000-000000000008")  # eve@ualberta.ca

# UAlberta — additional student users (000009–000020)
FATIMA_UA_ID     = uuid.UUID("10000000-0000-4000-8000-000000000009")  # fatima@ualberta.ca
MARCUS_UA_ID     = uuid.UUID("10000000-0000-4000-8000-000000000010")  # marcus@ualberta.ca
PRIYA_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000011")  # priya@ualberta.ca
TYLER_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000012")  # tyler@ualberta.ca
AISHA_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000013")  # aisha@ualberta.ca
JAKE_UA_ID       = uuid.UUID("10000000-0000-4000-8000-000000000014")  # jake@ualberta.ca
MEI_UA_ID        = uuid.UUID("10000000-0000-4000-8000-000000000015")  # mei@ualberta.ca
OMAR_UA_ID       = uuid.UUID("10000000-0000-4000-8000-000000000016")  # omar@ualberta.ca
CHLOE_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000017")  # chloe@ualberta.ca
ETHAN_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000018")  # ethan@ualberta.ca
NADIA_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000019")  # nadia@ualberta.ca
SAM_UA_ID        = uuid.UUID("10000000-0000-4000-8000-000000000020")  # sam@ualberta.ca

# UAlberta — batch 1 additional students (000028–000037)
LUCAS_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000028")  # lucas@ualberta.ca
SARA_UA_ID       = uuid.UUID("10000000-0000-4000-8000-000000000029")  # sara@ualberta.ca
FELIX_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000030")  # felix@ualberta.ca
GRACE_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000031")  # grace@ualberta.ca
NOAH_UA_ID       = uuid.UUID("10000000-0000-4000-8000-000000000032")  # noah@ualberta.ca
DIANA_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000033")  # diana@ualberta.ca
RYAN_UA_ID       = uuid.UUID("10000000-0000-4000-8000-000000000034")  # ryan@ualberta.ca
AMY_UA_ID        = uuid.UUID("10000000-0000-4000-8000-000000000035")  # amy@ualberta.ca
KAI_UA_ID        = uuid.UUID("10000000-0000-4000-8000-000000000036")  # kai@ualberta.ca
ZOE_UA_ID        = uuid.UUID("10000000-0000-4000-8000-000000000037")  # zoe@ualberta.ca

# UAlberta — batch 2 additional students (000038–000047)
FION_UA_ID       = uuid.UUID("10000000-0000-4000-8000-000000000038")  # fion@ualberta.ca
LYCHELLE_UA_ID   = uuid.UUID("10000000-0000-4000-8000-000000000039")  # lychelle@ualberta.ca
PETER_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000040")  # peter@ualberta.ca
KAYLEE_UA_ID     = uuid.UUID("10000000-0000-4000-8000-000000000041")  # kaylee@ualberta.ca
JIN_UA_ID        = uuid.UUID("10000000-0000-4000-8000-000000000042")  # jin@ualberta.ca
AMARA_UA_ID      = uuid.UUID("10000000-0000-4000-8000-000000000043")  # amara@ualberta.ca
RAFAEL_UA_ID     = uuid.UUID("10000000-0000-4000-8000-000000000044")  # rafael@ualberta.ca
INGRID_UA_ID     = uuid.UUID("10000000-0000-4000-8000-000000000045")  # ingrid@ualberta.ca
HASSAN_UA_ID     = uuid.UUID("10000000-0000-4000-8000-000000000046")  # hassan@ualberta.ca
LILY_UA_ID       = uuid.UUID("10000000-0000-4000-8000-000000000047")  # lily@ualberta.ca

# UBC users (shifted to 000021–000027 to make room for UA students above)
LIAM_UBC_ID      = uuid.UUID("10000000-0000-4000-8000-000000000021")  # liam.chen@student.ubc.ca
MAYA_UBC_ID      = uuid.UUID("10000000-0000-4000-8000-000000000022")  # maya.patel@student.ubc.ca
SARAH_UBC_ID     = uuid.UUID("10000000-0000-4000-8000-000000000023")  # sarah.kim@student.ubc.ca
JAMES_UBC_ID     = uuid.UUID("10000000-0000-4000-8000-000000000024")  # james.okafor@student.ubc.ca
PRIYA_UBC_ID     = uuid.UUID("10000000-0000-4000-8000-000000000025")  # priya.sharma@student.ubc.ca
HENRY_UBC_ID     = uuid.UUID("10000000-0000-4000-8000-000000000026")  # henry.liu@student.ubc.ca
NINA_UBC_ID      = uuid.UUID("10000000-0000-4000-8000-000000000027")  # nina.ross@student.ubc.ca

# ---- Universities ----
UNIV_UA_ID       = uuid.UUID("20000000-0000-4000-8000-000000000001")
UNIV_UBC_ID      = uuid.UUID("20000000-0000-4000-8000-000000000002")

# ---- Student Unions ----
SU_UA_ID         = uuid.UUID("30000000-0000-4000-8000-000000000001")
SU_UBC_ID        = uuid.UUID("30000000-0000-4000-8000-000000000002")

# ---- Tags — UAlberta ----
TAG_GAMING_ID    = uuid.UUID("40000000-0000-4000-8000-000000000001")
TAG_ANIME_ID     = uuid.UUID("40000000-0000-4000-8000-000000000002")
TAG_CHESS_ID     = uuid.UUID("40000000-0000-4000-8000-000000000003")
TAG_SOCIAL_ID    = uuid.UUID("40000000-0000-4000-8000-000000000004")
TAG_STUDY_ID     = uuid.UUID("40000000-0000-4000-8000-000000000005")
TAG_EVENTS_ID    = uuid.UUID("40000000-0000-4000-8000-000000000006")
TAG_SPORTS_ID    = uuid.UUID("40000000-0000-4000-8000-000000000007")

# ---- Tags — UBC ----
TAG_ROBOTICS_ID  = uuid.UUID("40000000-0000-4000-8000-000000000011")
TAG_PHOTO_ID     = uuid.UUID("40000000-0000-4000-8000-000000000012")
TAG_DEBATE_ID    = uuid.UUID("40000000-0000-4000-8000-000000000013")
TAG_TECH_ID      = uuid.UUID("40000000-0000-4000-8000-000000000014")
TAG_OUTDOOR_ID   = uuid.UUID("40000000-0000-4000-8000-000000000015")
TAG_CREATIVE_ID  = uuid.UUID("40000000-0000-4000-8000-000000000016")
TAG_COMMUNITY_ID = uuid.UUID("40000000-0000-4000-8000-000000000017")

# ---- Clubs — UAlberta ----
CLUB_PLC_ID      = uuid.UUID("50000000-0000-4000-8000-000000000001")
CLUB_CHESS_UA_ID = uuid.UUID("50000000-0000-4000-8000-000000000002")
CLUB_ANIME_UA_ID = uuid.UUID("50000000-0000-4000-8000-000000000003")
CLUB_BGC_UA_ID   = uuid.UUID("50000000-0000-4000-8000-000000000004")
CLUB_HC_UA_ID    = uuid.UUID("50000000-0000-4000-8000-000000000005")

# ---- Clubs — UBC ----
CLUB_UBCR_ID     = uuid.UUID("50000000-0000-4000-8000-000000000011")
CLUB_UBCPS_ID    = uuid.UUID("50000000-0000-4000-8000-000000000012")
CLUB_UBCDC_ID    = uuid.UUID("50000000-0000-4000-8000-000000000013")
CLUB_CC_UBC_ID   = uuid.UUID("50000000-0000-4000-8000-000000000014")
CLUB_SSS_UBC_ID  = uuid.UUID("50000000-0000-4000-8000-000000000015")

# ---- Posts — UAlberta regular (01–08) ----
POST_UA_WELCOME_ID         = uuid.UUID("60000000-0000-4000-8000-000000000001")
POST_UA_FAIR_ID            = uuid.UUID("60000000-0000-4000-8000-000000000002")
POST_UA_SPRING_UPDATE_ID   = uuid.UUID("60000000-0000-4000-8000-000000000003")
POST_UA_PLC_TRADING_ID     = uuid.UUID("60000000-0000-4000-8000-000000000004")
POST_UA_PLC_TOURNEY_ID     = uuid.UUID("60000000-0000-4000-8000-000000000005")
POST_UA_PLC_BATTLE_ID      = uuid.UUID("60000000-0000-4000-8000-000000000006")
POST_UA_CHESS_RESULTS_ID   = uuid.UUID("60000000-0000-4000-8000-000000000007")
POST_UA_ANIME_SCREENING_ID = uuid.UUID("60000000-0000-4000-8000-000000000008")

# ---- Posts — UAlberta event (11–15) ----
POST_UA_EV_ENG_WEEK_ID     = uuid.UUID("60000000-0000-4000-8000-000000000011")
POST_UA_EV_PLC_TOURNEY_ID  = uuid.UUID("60000000-0000-4000-8000-000000000012")
POST_UA_EV_CHESS_CHAMP_ID  = uuid.UUID("60000000-0000-4000-8000-000000000013")
POST_UA_EV_ANIME_ID        = uuid.UUID("60000000-0000-4000-8000-000000000014")
POST_UA_EV_CLEANUP_ID      = uuid.UUID("60000000-0000-4000-8000-000000000015")

# ---- Posts — UBC regular (21–28) ----
POST_UBC_AMS_WELCOME_ID    = uuid.UUID("60000000-0000-4000-8000-000000000021")
POST_UBC_AMS_ANNOUNCE_ID   = uuid.UUID("60000000-0000-4000-8000-000000000022")
POST_UBC_AMS_DRAFT_ID      = uuid.UUID("60000000-0000-4000-8000-000000000023")
POST_UBC_ROBOTICS_POST_ID  = uuid.UUID("60000000-0000-4000-8000-000000000024")
POST_UBC_ROBOTICS_MEETUP_ID = uuid.UUID("60000000-0000-4000-8000-000000000025")
POST_UBC_ROBOTICS_BATTLE_ID = uuid.UUID("60000000-0000-4000-8000-000000000026")
POST_UBC_PHOTO_POST_ID     = uuid.UUID("60000000-0000-4000-8000-000000000027")
POST_UBC_DEBATE_POST_ID    = uuid.UUID("60000000-0000-4000-8000-000000000028")

# ---- Posts — UBC event (31–35) ----
POST_UBC_EV_AMS_SPRING_ID    = uuid.UUID("60000000-0000-4000-8000-000000000031")
POST_UBC_EV_ROBOTICS_DEMO_ID = uuid.UUID("60000000-0000-4000-8000-000000000032")
POST_UBC_EV_PHOTO_ID         = uuid.UUID("60000000-0000-4000-8000-000000000033")
POST_UBC_EV_DEBATE_ID        = uuid.UUID("60000000-0000-4000-8000-000000000034")
POST_UBC_EV_AMS_GALA_ID      = uuid.UUID("60000000-0000-4000-8000-000000000035")

# ---- Post Photos — UAlberta (101–112) ----
PHOTO_UA_WELCOME_0          = uuid.UUID("70000000-0000-4000-8000-000000000101")
PHOTO_UA_PLC_TRADING_0      = uuid.UUID("70000000-0000-4000-8000-000000000102")
PHOTO_UA_PLC_TOURNEY_0      = uuid.UUID("70000000-0000-4000-8000-000000000103")
PHOTO_UA_PLC_TOURNEY_1      = uuid.UUID("70000000-0000-4000-8000-000000000104")
PHOTO_UA_CHESS_0            = uuid.UUID("70000000-0000-4000-8000-000000000105")
PHOTO_UA_CHESS_1            = uuid.UUID("70000000-0000-4000-8000-000000000106")
PHOTO_UA_ANIME_0            = uuid.UUID("70000000-0000-4000-8000-000000000107")
PHOTO_UA_EV_ENG_WEEK_0      = uuid.UUID("70000000-0000-4000-8000-000000000108")
PHOTO_UA_EV_PLC_TOURNEY_0   = uuid.UUID("70000000-0000-4000-8000-000000000109")
PHOTO_UA_EV_CHESS_0         = uuid.UUID("70000000-0000-4000-8000-000000000110")
PHOTO_UA_EV_ANIME_0         = uuid.UUID("70000000-0000-4000-8000-000000000111")
PHOTO_UA_EV_CLEANUP_0       = uuid.UUID("70000000-0000-4000-8000-000000000112")

# ---- Post Photos — UBC (201–213) ----
PHOTO_UBC_AMS_WELCOME_0     = uuid.UUID("70000000-0000-4000-8000-000000000201")
PHOTO_UBC_AMS_ANNOUNCE_0    = uuid.UUID("70000000-0000-4000-8000-000000000202")
PHOTO_UBC_ROBOTICS_0        = uuid.UUID("70000000-0000-4000-8000-000000000203")
PHOTO_UBC_ROBOTICS_1        = uuid.UUID("70000000-0000-4000-8000-000000000204")
PHOTO_UBC_ROBOTICS_MEETUP_0 = uuid.UUID("70000000-0000-4000-8000-000000000205")
PHOTO_UBC_PHOTO_POST_0      = uuid.UUID("70000000-0000-4000-8000-000000000206")
PHOTO_UBC_DEBATE_POST_0     = uuid.UUID("70000000-0000-4000-8000-000000000207")
PHOTO_UBC_EV_AMS_SPRING_0   = uuid.UUID("70000000-0000-4000-8000-000000000208")
PHOTO_UBC_EV_AMS_SPRING_1   = uuid.UUID("70000000-0000-4000-8000-000000000209")
PHOTO_UBC_EV_ROBOTICS_DEMO_0 = uuid.UUID("70000000-0000-4000-8000-000000000210")
PHOTO_UBC_EV_PHOTO_0        = uuid.UUID("70000000-0000-4000-8000-000000000211")
PHOTO_UBC_EV_DEBATE_0       = uuid.UUID("70000000-0000-4000-8000-000000000212")
PHOTO_UBC_EV_AMS_GALA_0     = uuid.UUID("70000000-0000-4000-8000-000000000213")

# ---------------------------------------------------------------------------
# NAME_TO_UUID mapping — used by upload_media.py to resolve image filenames
# to SeaweedFS paths. Structure mirrors the images/ folder hierarchy.
#
# posts:  name -> (post_uuid, [photo_uuid_seq0, photo_uuid_seq1, ...])
# clubs:  name -> club_uuid
# avatars: name -> user_uuid
# ---------------------------------------------------------------------------
NAME_TO_UUID = {
    "ualberta": {
        "posts": {
            "uasu-welcome":         (POST_UA_WELCOME_ID,         [PHOTO_UA_WELCOME_0]),
            "plc-meetup":           (POST_UA_PLC_TRADING_ID,     [PHOTO_UA_PLC_TRADING_0]),
            "plc-tournament":       (POST_UA_PLC_TOURNEY_ID,     [PHOTO_UA_PLC_TOURNEY_0, PHOTO_UA_PLC_TOURNEY_1]),
            "chess-post":           (POST_UA_CHESS_RESULTS_ID,   [PHOTO_UA_CHESS_0, PHOTO_UA_CHESS_1]),
            "anime-post":           (POST_UA_ANIME_SCREENING_ID, [PHOTO_UA_ANIME_0]),
            "event-eng-week":       (POST_UA_EV_ENG_WEEK_ID,     [PHOTO_UA_EV_ENG_WEEK_0]),
            "event-plc-tourney":    (POST_UA_EV_PLC_TOURNEY_ID,  [PHOTO_UA_EV_PLC_TOURNEY_0]),
            "event-chess-champ":    (POST_UA_EV_CHESS_CHAMP_ID,  [PHOTO_UA_EV_CHESS_0]),
            "event-anime-screening":(POST_UA_EV_ANIME_ID,        [PHOTO_UA_EV_ANIME_0]),
            "event-cleanup":        (POST_UA_EV_CLEANUP_ID,      [PHOTO_UA_EV_CLEANUP_0]),
        },
        "clubs": {
            "plc":   CLUB_PLC_ID,
            "chess": CLUB_CHESS_UA_ID,
            "anime": CLUB_ANIME_UA_ID,
        },
        "avatars": {
            "admin":    ADMIN_ID,
            "alice":    ALICE_UA_ID,
            "bob":      BOB_UA_ID,
            "carol":    CAROL_UA_ID,
            "dave":     DAVE_UA_ID,
            "eve":      EVE_UA_ID,
            "president": PRESIDENT_UA_ID,
            "jordan":   JORDAN_UA_ID,
            "fatima":   FATIMA_UA_ID,
            "marcus":   MARCUS_UA_ID,
            "priya":    PRIYA_UA_ID,
            "tyler":    TYLER_UA_ID,
            "aisha":    AISHA_UA_ID,
            "jake":     JAKE_UA_ID,
            "mei":      MEI_UA_ID,
            "omar":     OMAR_UA_ID,
            "chloe":    CHLOE_UA_ID,
            "ethan":    ETHAN_UA_ID,
            "nadia":    NADIA_UA_ID,
            "sam":      SAM_UA_ID,
        },
    },
    "ubc": {
        "posts": {
            "ams-welcome":       (POST_UBC_AMS_WELCOME_ID,    [PHOTO_UBC_AMS_WELCOME_0]),
            "ams-announcement":  (POST_UBC_AMS_ANNOUNCE_ID,   [PHOTO_UBC_AMS_ANNOUNCE_0]),
            "robotics-post":     (POST_UBC_ROBOTICS_POST_ID,  [PHOTO_UBC_ROBOTICS_0, PHOTO_UBC_ROBOTICS_1]),
            "robotics-meetup":   (POST_UBC_ROBOTICS_MEETUP_ID,[PHOTO_UBC_ROBOTICS_MEETUP_0]),
            "photography-post":  (POST_UBC_PHOTO_POST_ID,     [PHOTO_UBC_PHOTO_POST_0]),
            "debate-post":       (POST_UBC_DEBATE_POST_ID,    [PHOTO_UBC_DEBATE_POST_0]),
            "event-ams-spring":  (POST_UBC_EV_AMS_SPRING_ID,  [PHOTO_UBC_EV_AMS_SPRING_0, PHOTO_UBC_EV_AMS_SPRING_1]),
            "event-robotics-demo":(POST_UBC_EV_ROBOTICS_DEMO_ID,[PHOTO_UBC_EV_ROBOTICS_DEMO_0]),
            "event-photo-exhibit":(POST_UBC_EV_PHOTO_ID,      [PHOTO_UBC_EV_PHOTO_0]),
            "event-debate-champ":(POST_UBC_EV_DEBATE_ID,      [PHOTO_UBC_EV_DEBATE_0]),
            "event-ams-gala":    (POST_UBC_EV_AMS_GALA_ID,    [PHOTO_UBC_EV_AMS_GALA_0]),
        },
        "clubs": {
            "robotics":    CLUB_UBCR_ID,
            "photography": CLUB_UBCPS_ID,
            "debate":      CLUB_UBCDC_ID,
        },
        "avatars": {
            "liam":  LIAM_UBC_ID,
            "maya":  MAYA_UBC_ID,
            "sarah": SARAH_UBC_ID,
            "james": JAMES_UBC_ID,
            "priya": PRIYA_UBC_ID,
            "henry": HENRY_UBC_ID,
            "nina":  NINA_UBC_ID,
        },
    },
}

# ---------------------------------------------------------------------------
# Avatar email mapping — used by upload_media.py to login as each user
# when uploading their profile picture via PUT /api/users/me/avatar.
# ---------------------------------------------------------------------------

ADMIN_EMAIL = "admin@campusync.com"

AVATAR_EMAILS: dict[str, dict[str, str]] = {
    "ualberta": {
        "admin":     "admin@campusync.com",
        "alice":     "alice@ualberta.ca",
        "bob":       "bob@ualberta.ca",
        "carol":     "carol@ualberta.ca",
        "dave":      "dave@ualberta.ca",
        "eve":       "eve@ualberta.ca",
        "president": "president@ualberta.ca",
        "jordan":    "jordan@ualberta.ca",
        "fatima":    "fatima@ualberta.ca",
        "marcus":    "marcus@ualberta.ca",
        "priya":     "priya@ualberta.ca",
        "tyler":     "tyler@ualberta.ca",
        "aisha":     "aisha@ualberta.ca",
        "jake":      "jake@ualberta.ca",
        "mei":       "mei@ualberta.ca",
        "omar":      "omar@ualberta.ca",
        "chloe":     "chloe@ualberta.ca",
        "ethan":     "ethan@ualberta.ca",
        "nadia":     "nadia@ualberta.ca",
        "sam":       "sam@ualberta.ca",
    },
    "ubc": {
        "liam":  "liam.chen@student.ubc.ca",
        "maya":  "maya.patel@student.ubc.ca",
        "sarah": "sarah.kim@student.ubc.ca",
        "james": "james.okafor@student.ubc.ca",
        "priya": "priya.sharma@student.ubc.ca",
        "henry": "henry.liu@student.ubc.ca",
        "nina":  "nina.ross@student.ubc.ca",
    },
}
