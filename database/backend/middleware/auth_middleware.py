from functools import wraps
from flask import request, g
from config.supabase_config import client
from utils.responses import fail

def require_auth(admin=False):
    def wrap(fn):
        @wraps(fn)
        def inner(*args, **kwargs):
            token = request.headers.get("Authorization", "").removeprefix("Bearer ").strip()
            if not token:
                return fail("Please log in.", 401)
            try:
                sb = client(token)
                user = sb.auth.get_user(token).user
                rows = sb.table("profiles").select("*").eq("id", user.id).execute().data
            except Exception:
                return fail("Session invalid or expired.", 401)
            if not rows or (admin and rows[0]["role"] != "admin"):
                return fail("Access denied.", 403)
            if rows[0]["account_status"] != "active":
                return fail("This account is deactivated.", 403)
            g.sb, g.profile = sb, rows[0]
            return fn(*args, **kwargs)
        return inner
    return wrap
