"""
upload_media.py — Upload seed images via the CampuSync backend API.

Run AFTER seed.py has populated the database and the backend is running.
The backend handles SeaweedFS storage and DB record creation for every upload,
so no direct SeaweedFS access or manual DB updates are needed here.

Usage:
    python upload_media.py [--dry-run]

Image directory conventions:
  images/ualberta/posts/{name}/{seq}.jpg   e.g. plc-tournament/0.jpg
  images/ualberta/clubs/{name}/logo.jpg
  images/ualberta/clubs/{name}/banner.jpg
  images/ualberta/avatars/{first-name}.jpg
  images/ubc/...  (same structure)

Supported formats: .jpg, .jpeg, .png, .webp
"""

import argparse
import os
import sys
from pathlib import Path

import requests
from dotenv import load_dotenv

from seed_common import ADMIN_EMAIL, AVATAR_EMAILS, NAME_TO_UUID, PLAIN_PASSWORD

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

_BASE = Path(__file__).parent

load_dotenv(dotenv_path=_BASE.parent / ".env")

API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8080")
IMAGES_DIR = _BASE / "images"

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

MIME_MAP = {
    ".jpg":  "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png":  "image/png",
    ".webp": "image/webp",
}


# ---------------------------------------------------------------------------
# Auth helpers
# ---------------------------------------------------------------------------

def _login(email: str, password: str) -> str:
    """POST /api/auth/login → JWT token string."""
    resp = requests.post(
        f"{API_BASE_URL}/api/auth/login",
        json={"email": email, "password": password},
        timeout=10,
    )
    resp.raise_for_status()
    return resp.json()["token"]


def _auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


# ---------------------------------------------------------------------------
# HTTP helpers
# ---------------------------------------------------------------------------

def _post_file(url: str, file_path: Path, token: str, dry_run: bool) -> bool:
    """POST multipart/form-data with field name 'file'."""
    if dry_run:
        print(f"  [dry-run] POST {url} ({file_path.name})")
        return True
    content_type = MIME_MAP.get(file_path.suffix.lower(), "image/jpeg")
    try:
        with open(file_path, "rb") as f:
            resp = requests.post(
                url,
                files={"file": (file_path.name, f, content_type)},
                headers=_auth_headers(token),
                timeout=60,
            )
        resp.raise_for_status()
        return True
    except requests.RequestException as exc:
        print(f"  [ERROR] POST {url} failed: {exc}", file=sys.stderr)
        return False


def _put_file(url: str, file_path: Path, token: str, dry_run: bool) -> bool:
    """PUT multipart/form-data with field name 'file'."""
    if dry_run:
        print(f"  [dry-run] PUT {url} ({file_path.name})")
        return True
    content_type = MIME_MAP.get(file_path.suffix.lower(), "image/jpeg")
    try:
        with open(file_path, "rb") as f:
            resp = requests.put(
                url,
                files={"file": (file_path.name, f, content_type)},
                headers=_auth_headers(token),
                timeout=60,
            )
        resp.raise_for_status()
        return True
    except requests.RequestException as exc:
        print(f"  [ERROR] PUT {url} failed: {exc}", file=sys.stderr)
        return False


# ---------------------------------------------------------------------------
# Upload logic
# ---------------------------------------------------------------------------

def _upload_post_photos(uni: str, admin_token: str, dry_run: bool) -> int:
    """POST each photo to /api/posts/{postId}/photos in sequence order.

    The backend appends photos in insertion order, so uploading seq 0 then 1
    produces the correct display sequence.
    """
    uploads = 0
    posts_dir = IMAGES_DIR / uni / "posts"
    if not posts_dir.exists():
        return 0

    post_map = NAME_TO_UUID[uni]["posts"]
    for post_name, post_dir in sorted((d.name, d) for d in posts_dir.iterdir() if d.is_dir()):
        if post_name not in post_map:
            print(f"  [WARN] Unknown post folder '{post_name}' — add it to NAME_TO_UUID in seed_common.py")
            continue

        post_uuid, _unused_photo_uuids = post_map[post_name]

        # Upload in ascending sequence order (0.jpg first, then 1.jpg, …)
        image_files = sorted(
            (f for f in post_dir.iterdir() if f.suffix.lower() in ALLOWED_EXTENSIONS),
            key=lambda f: int(f.stem) if f.stem.isdigit() else 999,
        )
        for image_file in image_files:
            url = f"{API_BASE_URL}/api/posts/{post_uuid}/photos"
            print(f"  [posts/{uni}] {post_name}/{image_file.name} → POST {url}")
            if _post_file(url, image_file, admin_token, dry_run):
                uploads += 1

    return uploads


def _upload_club_media(uni: str, admin_token: str, dry_run: bool) -> int:
    """POST logos and banners to /api/clubs/{clubId}/logo and /banner."""
    uploads = 0
    clubs_dir = IMAGES_DIR / uni / "clubs"
    if not clubs_dir.exists():
        return 0

    club_map = NAME_TO_UUID[uni]["clubs"]
    for club_name, club_dir in sorted((d.name, d) for d in clubs_dir.iterdir() if d.is_dir()):
        if club_name not in club_map:
            print(f"  [WARN] Unknown club folder '{club_name}' — add it to NAME_TO_UUID in seed_common.py")
            continue

        club_uuid = club_map[club_name]

        for image_file in club_dir.iterdir():
            if image_file.suffix.lower() not in ALLOWED_EXTENSIONS:
                continue

            stem = image_file.stem.lower()
            if stem == "logo":
                url = f"{API_BASE_URL}/api/clubs/{club_uuid}/logo"
            elif stem == "banner":
                url = f"{API_BASE_URL}/api/clubs/{club_uuid}/banner"
            else:
                print(f"  [WARN] Unrecognised club image '{image_file.name}' — expected logo.* or banner.*")
                continue

            print(f"  [clubs/{uni}] {club_name}/{image_file.name} → POST {url}")
            if _post_file(url, image_file, admin_token, dry_run):
                uploads += 1

    return uploads


def _upload_avatars(uni: str, dry_run: bool) -> int:
    """PUT each avatar to /api/users/me/avatar, authenticated as that user."""
    uploads = 0
    avatars_dir = IMAGES_DIR / uni / "avatars"
    if not avatars_dir.exists():
        return 0

    avatar_map = NAME_TO_UUID[uni]["avatars"]
    email_map = AVATAR_EMAILS[uni]

    for image_file in sorted(avatars_dir.iterdir()):
        if image_file.suffix.lower() not in ALLOWED_EXTENSIONS:
            continue

        name = image_file.stem.lower()
        if name not in avatar_map:
            print(f"  [WARN] Unknown avatar '{image_file.name}' — add it to NAME_TO_UUID in seed_common.py")
            continue
        if name not in email_map:
            print(f"  [WARN] No email for avatar '{name}' — add it to AVATAR_EMAILS in seed_common.py")
            continue

        email = email_map[name]
        url = f"{API_BASE_URL}/api/users/me/avatar"
        print(f"  [avatars/{uni}] {image_file.name} → PUT {url} (as {email})")

        if dry_run:
            uploads += 1
            continue

        try:
            token = _login(email, PLAIN_PASSWORD)
        except requests.RequestException as exc:
            print(f"  [ERROR] Login failed for {email}: {exc}", file=sys.stderr)
            continue

        if _put_file(url, image_file, token, dry_run=False):
            uploads += 1

    return uploads


# ---------------------------------------------------------------------------
# Entrypoint
# ---------------------------------------------------------------------------

def main(dry_run: bool = False):
    if not IMAGES_DIR.exists():
        print(f"[ERROR] Images directory not found: {IMAGES_DIR}", file=sys.stderr)
        sys.exit(1)

    print(f"Uploading media via backend at {API_BASE_URL} (dry_run={dry_run})...")
    if not dry_run:
        try:
            admin_token = _login(ADMIN_EMAIL, PLAIN_PASSWORD)
            print("  Admin login successful.")
        except requests.RequestException as exc:
            print(f"[ERROR] Admin login failed: {exc}", file=sys.stderr)
            sys.exit(1)
    else:
        admin_token = "dry-run-token"

    total = 0
    for uni in sorted(NAME_TO_UUID.keys()):
        print(f"\n--- Uploading {uni} ---")
        total += _upload_post_photos(uni, admin_token, dry_run)
        total += _upload_club_media(uni, admin_token, dry_run)
        total += _upload_avatars(uni, dry_run)

    print(f"\nDone. {total} file(s) uploaded.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Upload seed images via the CampuSync backend API.")
    parser.add_argument("--dry-run", action="store_true", help="Print what would be uploaded without actually uploading.")
    args = parser.parse_args()
    main(dry_run=args.dry_run)
