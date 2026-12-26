import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()
load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))

def client(token=None):
    """New anon-key client per request; with a user token, RLS applies to that user."""
    sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_ANON_KEY"])
    if token:
        sb.postgrest.auth(token)
    return sb
