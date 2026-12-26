from flask import Blueprint, request, g
from middleware.auth_middleware import require_auth
from utils.responses import ok, fail

bp = Blueprint("crud", __name__, url_prefix="/api")

# resource: (table, writable fields, required fields, search column)
RESOURCES = {
    "elections": ("elections", ("title", "description", "status", "start_date", "end_date"),
                  ("title", "status", "start_date", "end_date"), ("title",)),
    "candidates": ("candidates", ("election_id", "full_name", "student_id", "email", "department", "academic_year", "position", "manifesto"),
                   ("election_id", "full_name", "position"), ("full_name", "position")),
    "students": ("profiles", ("full_name", "student_id", "department", "academic_year"), ("full_name",),
                 ("full_name", "student_id", "department")),
    "departments": ("departments", (), (), ("department_name",)),
}

def resource(name):
    return RESOURCES.get(name)

def payload(fields, required):
    body = request.get_json(silent=True) or {}
    data = {k: str(body.get(k) or "").strip()[:2000] for k in fields}
    missing = [k for k in required if not data[k]]
    return data, missing

@bp.get("/<name>")
@require_auth()
def list_items(name):
    if not resource(name):
        return fail("Not found.", 404)
    if name == "students" and g.profile["role"] != "admin":
        return fail("Access denied.", 403)
    table, _, _, search = resource(name)
    page = max(request.args.get("page", 1, type=int), 1)
    size = min(max(request.args.get("size", 10, type=int), 1), 100)
    q = g.sb.table(table).select("*", count="exact")
    if name == "students":
        q = q.eq("role", "student")
    if request.args.get("q"):
        term = "".join(ch for ch in request.args["q"][:100] if ch.isalnum() or ch in " .-@")
        q = q.or_(",".join(f"{col}.ilike.*{term}*" for col in search))
    for key in ("status", "election_id", "department", "academic_year", "account_status"):
        allowed = resource(name)[1] + (("account_status",) if name == "students" else ())
        column = key
        if request.args.get(key) and key in allowed:
            q = q.eq(column, request.args[key])
    res = q.order("created_at", desc=True).order("id").range((page - 1) * size, page * size - 1).execute()
    return ok(res.data, total=res.count, page=page, size=size)

@bp.get("/<name>/<item_id>")
@require_auth()
def get_item(name, item_id):
    if name not in ("elections", "candidates") and not (name == "students" and g.profile["role"] == "admin"):
        return fail("Not found.", 404)
    rows = g.sb.table(resource(name)[0]).select("*").eq("id", item_id).execute().data
    return ok(rows[0]) if rows else fail("Record not found.", 404)

@bp.post("/<name>")
@bp.put("/<name>/<item_id>")
@require_auth(admin=True)
def save_item(name, item_id=None):
    if not resource(name) or not resource(name)[1] or (name == "students" and not item_id):
        return fail("Not allowed. Students register themselves.", 405)
    table, fields, required, _ = resource(name)
    data, missing = payload(fields, required)
    if missing:
        return fail("Required: " + ", ".join(missing))
    if name == "elections" and data["end_date"] < data["start_date"]:
        return fail("End date cannot be before start date.")
    q = g.sb.table(table)
    rows = (q.update(data).eq("id", item_id) if item_id else q.insert(data)).execute().data
    return ok(rows[0], 200 if item_id else 201) if rows else fail("Record not found.", 404)

@bp.delete("/<name>/<item_id>")
@require_auth(admin=True)
def delete_item(name, item_id):
    if not resource(name) or not resource(name)[1]:
        return fail("Not found.", 404)
    q = g.sb.table(resource(name)[0]).delete().eq("id", item_id)
    if name == "students":
        q = q.eq("role", "student")
    return ok() if q.execute().data else fail("Record not found.", 404)

@bp.patch("/students/<item_id>/status")
@require_auth(admin=True)
def student_status(item_id):
    status = (request.get_json(silent=True) or {}).get("account_status")
    if status not in ("active", "inactive"):
        return fail("account_status must be active or inactive.")
    rows = g.sb.table("profiles").update({"account_status": status}).eq("id", item_id).eq("role", "student").execute().data
    return ok(rows[0]) if rows else fail("Record not found.", 404)

@bp.get("/activity")
@require_auth(admin=True)
def activity():
    return ok(g.sb.table("admin_activity").select("*").order("created_at", desc=True).limit(50).execute().data)
