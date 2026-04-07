"""
CampuSync database seed script — thin orchestrator.

Truncates all application tables, clears SeaweedFS, then delegates to
university-specific modules.
Run from the seed/ directory after `pip install -r requirements.txt`.

WARNING: This wipes all existing data.
"""

import os
import sys

import psycopg2
import requests
from dotenv import load_dotenv
from seed_ualberta import seed_ualberta
from seed_ubc import seed_ubc
import upload_media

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

FILER_URL = os.getenv("SEAWEEDFS_FILER_URL", "http://localhost:8888")


# ---------------------------------------------------------------------------
# SeaweedFS cleanup
# ---------------------------------------------------------------------------

def _clear_seaweedfs():
    """Delete all uploaded files from SeaweedFS by removing the /uploads tree."""
    url = FILER_URL.rstrip("/") + "/uploads"
    try:
        resp = requests.delete(url, params={"recursive": "true", "ignoreRecursiveError": "true"}, timeout=15)
        if resp.status_code in (200, 204, 404):
            print("SeaweedFS /uploads cleared (or did not exist).")
        else:
            print(f"[WARN] SeaweedFS cleanup returned HTTP {resp.status_code} — continuing.")
    except requests.RequestException as exc:
        print(f"[WARN] SeaweedFS cleanup failed: {exc} — continuing.", file=sys.stderr)


def seed(conn):
    cur = conn.cursor()

    # -----------------------------------------------------------------------
    # Clear SeaweedFS media storage
    # -----------------------------------------------------------------------
    _clear_seaweedfs()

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

    seed_ualberta(cur)
    seed_ubc(cur)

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

    print("\nUploading media via backend API...")
    upload_media.main(dry_run=False)
