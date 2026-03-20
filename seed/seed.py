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
        "email": "president@ucalgary.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Jordan",
        "last_name": "Exec",
        "email": "jordan@ucalgary.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Alice",
        "last_name": "Smith",
        "email": "alice@ucalgary.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Bob",
        "last_name": "Jones",
        "email": "bob@ucalgary.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Carol",
        "last_name": "White",
        "email": "carol@ucalgary.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Dave",
        "last_name": "Brown",
        "email": "dave@ucalgary.ca",
        "role": "USER",
    },
    {
        "user_id": uuid.uuid4(),
        "first_name": "Eve",
        "last_name": "Taylor",
        "email": "eve@ucalgary.ca",
        "role": "USER",
    },
]

# Lookup helpers
def user(email: str) -> dict:
    return next(u for u in USERS if u["email"] == email)


def seed(conn):
    cur = conn.cursor()

    # -----------------------------------------------------------------------
    # Truncate all tables
    # -----------------------------------------------------------------------
    cur.execute(
        """
        TRUNCATE
            user_calendar_event,
            user_calendar,
            club_memberships,
            clubs,
            student_unions_memberships,
            student_unions,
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
        INSERT INTO universities (id, university_name, email_domain, approval_status, approved_by, requested_user_id)
        VALUES (%s, %s, %s, %s, %s, %s)
        """,
        (
            str(university_id),
            "University of Calgary",
            "ucalgary.ca",
            "APPROVED",
            str(user("admin@campusync.com")["user_id"]),
            str(user("president@ucalgary.ca")["user_id"]),
        ),
    )
    print("Inserted university.")

    # -----------------------------------------------------------------------
    # Student Union
    # -----------------------------------------------------------------------
    su_id = uuid.uuid4()
    cur.execute(
        """
        INSERT INTO student_unions (id, name, university_id, status)
        VALUES (%s, %s, %s, %s)
        """,
        (str(su_id), "UCSU", str(university_id), "APPROVED"),
    )
    print("Inserted student union.")

    # -----------------------------------------------------------------------
    # SU Memberships
    # -----------------------------------------------------------------------
    su_memberships = [
        (user("president@ucalgary.ca")["user_id"], "SU_PRESIDENT"),
        (user("jordan@ucalgary.ca")["user_id"], "SU_EXEC"),
        (user("alice@ucalgary.ca")["user_id"], "SU_MEMBER"),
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
            "description": "A club for Pokemon fans to battle, trade, and discuss everything Pokemon.",
            "status": "APPROVED",
            "requested_by": "alice@ucalgary.ca",
            "deny_reason": None,
        },
        {
            "id": uuid.uuid4(),
            "name": "Chess Club",
            "description": "Competitive and casual chess for all skill levels.",
            "status": "APPROVED",
            "requested_by": "bob@ucalgary.ca",
            "deny_reason": None,
        },
        {
            "id": uuid.uuid4(),
            "name": "Anime Society",
            "description": "Weekly screenings and discussions of Japanese animation.",
            "status": "APPROVED",
            "requested_by": "carol@ucalgary.ca",
            "deny_reason": None,
        },
        {
            "id": uuid.uuid4(),
            "name": "Board Games Club",
            "description": "Board game nights every Friday.",
            "status": "PENDING",
            "requested_by": "dave@ucalgary.ca",
            "deny_reason": None,
        },
        {
            "id": uuid.uuid4(),
            "name": "Hiking Club",
            "description": "Weekend hikes around Calgary and the Rockies.",
            "status": "DENIED",
            "requested_by": "eve@ucalgary.ca",
            "deny_reason": "Insufficient member count",
        },
    ]
    for c in clubs_data:
        cur.execute(
            """
            INSERT INTO clubs (id, name, description, student_union_id, status, requested_user_id, deny_reason)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (
                str(c["id"]),
                c["name"],
                c["description"],
                str(su_id),
                c["status"],
                str(user(c["requested_by"])["user_id"]),
                c["deny_reason"],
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
        (club("Pokemon Lovers Club")["id"], user("alice@ucalgary.ca")["user_id"], "CLUB_PRESIDENT"),
        (club("Pokemon Lovers Club")["id"], user("bob@ucalgary.ca")["user_id"], "CLUB_EXEC"),
        (club("Pokemon Lovers Club")["id"], user("carol@ucalgary.ca")["user_id"], "CLUB_MEMBER"),
        (club("Pokemon Lovers Club")["id"], user("dave@ucalgary.ca")["user_id"], "CLUB_MEMBER"),
        # Chess Club
        (club("Chess Club")["id"], user("bob@ucalgary.ca")["user_id"], "CLUB_PRESIDENT"),
        (club("Chess Club")["id"], user("dave@ucalgary.ca")["user_id"], "CLUB_EXEC"),
        (club("Chess Club")["id"], user("carol@ucalgary.ca")["user_id"], "CLUB_MEMBER"),
        # Anime Society
        (club("Anime Society")["id"], user("carol@ucalgary.ca")["user_id"], "CLUB_PRESIDENT"),
        (club("Anime Society")["id"], user("alice@ucalgary.ca")["user_id"], "CLUB_EXEC"),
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
        ("president@ucalgary.ca", "UCSU General Assembly", "MacEwan Hall", days_ago(7), days_ago(7) + timedelta(hours=2), "Quarterly general assembly."),
        ("president@ucalgary.ca", "Welcome Event Planning", "SU Office", days_ahead(3), days_ahead(3) + timedelta(hours=1, minutes=30), "Plan the semester welcome event."),
        ("president@ucalgary.ca", "Budget Review", "SU Boardroom", days_ahead(10), days_ahead(10) + timedelta(hours=2), "Annual budget review with executives."),
        # exec
        ("jordan@ucalgary.ca", "Club Liaison Meeting", "SU Room 201", days_ago(5), days_ago(5) + timedelta(hours=1), "Check in with club presidents."),
        ("jordan@ucalgary.ca", "Event Coordination", "Online", days_ahead(7), days_ahead(7) + timedelta(hours=1, minutes=30), "Coordinating inter-club events."),
        # alice
        ("alice@ucalgary.ca", "Pokemon Lovers Club Meeting", "ICT 102", days_ago(3), days_ago(3) + timedelta(hours=2), "Weekly club meeting and trading session."),
        ("alice@ucalgary.ca", "SU Member Briefing", "SU Lounge", days_ahead(2), days_ahead(2) + timedelta(hours=1), "SU membership briefing."),
        ("alice@ucalgary.ca", "Exam Prep Session", "Library", days_ahead(20), days_ahead(20) + timedelta(hours=3), "Group study for finals."),
        # bob
        ("bob@ucalgary.ca", "Chess Tournament Prep", "MSC 325", days_ago(14), days_ago(14) + timedelta(hours=2), "Practice rounds before the tournament."),
        ("bob@ucalgary.ca", "Chess Club Exec Meeting", "ICT 108", days_ahead(4), days_ahead(4) + timedelta(hours=1), "Exec planning for next semester."),
        # carol
        ("carol@ucalgary.ca", "Anime Society Screening", "EEEL 161", days_ago(2), days_ago(2) + timedelta(hours=3), "Weekly anime screening night."),
        ("carol@ucalgary.ca", "Club Treasurer Workshop", "SU Office", days_ahead(6), days_ahead(6) + timedelta(hours=1, minutes=30), "Budgeting workshop for club executives."),
        ("carol@ucalgary.ca", "Trivia Night", "MacHall", days_ahead(12), days_ahead(12) + timedelta(hours=2), "Inter-club trivia night."),
        # dave
        ("dave@ucalgary.ca", "Board Games Club Kickoff", "SU Games Room", days_ahead(1), days_ahead(1) + timedelta(hours=3), "First meeting for the new club."),
        ("dave@ucalgary.ca", "Chess Club Practice", "MSC 325", days_ago(4), days_ago(4) + timedelta(hours=2), "Regular practice session."),
        # eve
        ("eve@ucalgary.ca", "Study Group - CPSC 331", "Library Room 4", days_ago(1), days_ago(1) + timedelta(hours=2), "Study session for algorithms midterm."),
        ("eve@ucalgary.ca", "Hiking Trip Planning", "Online", days_ahead(8), days_ahead(8) + timedelta(hours=1), "Plan the spring hiking trip."),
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
