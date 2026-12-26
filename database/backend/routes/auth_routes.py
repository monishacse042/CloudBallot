
import os
from flask import Blueprint, request, g, current_app
from config.supabase_config import client
from middleware.auth_middleware import require_auth
from utils.responses import ok, fail

bp = Blueprint("auth", __name__, url_prefix="/api")


@bp.get("/health")
def health():
    return ok({
        "status": "ok",
        "data": {
            "status": "ok",
            "supabase_configured": bool(
                os.getenv("SUPABASE_URL") and
                os.getenv("SUPABASE_ANON_KEY")
            )
        }
    })


@bp.post("/auth/<action>")
def auth(action):
    body = request.get_json(silent=True) or {}

    email = str(body.get("email", "")).strip()
    password = str(body.get("password", ""))

    if action not in ("login", "register") or "@" not in email or len(password) < 8:
        return fail("Enter a valid email and a password of 8+ characters.")

    try:
        if action == "register":
            name = str(body.get("full_name", "")).strip()[:100]

            if not name:
                return fail("Full name is required.")

            res = client().auth.sign_up({
                "email": email,
                "password": password,
                "options": {
                    "data": {
                        "full_name": name,
                        **{
                            k: str(body.get(k, ""))[:50]
                            for k in (
                                "student_id",
                                "department",
                                "academic_year"
                            )
                        }
                    }
                }
            })

        else:
            res = client().auth.sign_in_with_password({
                "email": email,
                "password": password
            })

    except Exception:
        current_app.logger.exception("Supabase authentication error")
        return fail("Authentication failed. Check your details.", 401)

    return ok({
        "token": res.session.access_token if res.session else None,
        "refresh_token": res.session.refresh_token if res.session else None
    })


@bp.get("/me")
@require_auth()
def me():
    return ok(g.profile)


@bp.put("/me")
@require_auth()
def update_me():
    body = request.get_json(silent=True) or {}

    data = {
        k: str(body[k]).strip()[:100]
        for k in (
            "full_name",
            "student_id",
            "department",
            "academic_year"
        )
        if k in body
    }

    if not data.get("full_name"):
        return fail("Full name is required.")

    rows = (
        g.sb.table("profiles")
        .update(data)
        .eq("id", g.profile["id"])
        .execute()
        .data
    )

    return ok(rows[0]) if rows else fail("Profile not found.", 404)


@bp.put("/me/email")
@require_auth(admin=True)
def update_email():
    body = request.get_json(silent=True) or {}

    new_email = str(body.get("email", "")).strip()
    refresh_token = str(body.get("refresh_token", "")).strip()

    if "@" not in new_email or len(new_email) > 254:
        return fail("Enter a valid email address.")

    if not refresh_token:
        return fail("Please log in again before changing your email.", 401)

    try:
        auth_client = client()

        access_token = (
            request.headers.get("Authorization", "")
            .removeprefix("Bearer ")
            .strip()
        )

        session = auth_client.auth.set_session(
            access_token,
            refresh_token
        )

        if not session.user or str(session.user.id) != str(g.profile["id"]):
            return fail("Session does not match the logged-in account.", 401)

        auth_client.auth.update_user(
            {"email": new_email},
            options={
                "email_redirect_to": "http://localhost:5500"
            }
        )

        return ok({
            "message": "Email change requested. Check your email inbox for confirmation."
        })
        return ok({
            "message": "Email change requested. Check your email inbox for confirmation."
        })

    except Exception:
        current_app.logger.exception("Email update error")
        return fail("Unable to request email change. Check the email and try again.", 400)


@bp.get("/dashboard/summary")
@require_auth()
def dashboard():
    def count(table, **where):
        q = g.sb.table(table).select("id", count="exact")

        for k, v in where.items():
            q = q.eq(k, v)

        return q.execute().count

    data = {
        s + " elections": count("elections", status=s)
        for s in ("active", "upcoming", "completed")
    }

    data["candidates"] = count("candidates")

    if g.profile["role"] == "admin":
        data["students"] = count("profiles", role="student")

    return ok(data)
