"""Authentication for the web app: PBKDF2 password hashing, progressive lockout (5 min, 15 min, permanent), security-question reset, HttpOnly JWT cookie sessions. Independent of any UI framework."""
import re, os, hmac, hashlib, secrets, sqlite3, datetime, threading
import jwt
from config import DB_PATH, JWT_SECRET_KEY, ADMIN_EMAIL_ID, ADMIN_PASSWORD, KIND, DEMO_MODE
QUESTIONS = ["What was the name of your first pet?", "What is your mother's maiden name?", "What was the name of your first school?", "What city were you born in?", "What is your favorite book/movie?"]
LOCK_LADDER = {3: 300, 4: 900}; PERMA = 5
ROLES = {"Franchise": ["Admin", "Franchise Owner", "Store Manager", "Staff", "Customer"], "Freight": ["Admin", "Operations Manager", "Freight Broker", "Auditor", "Customer"]}[KIND]
DEMO = {"Franchise": [("owner", "owner@infosys.com", "Franchise Owner"), ("manager", "manager@infosys.com", "Store Manager"), ("staff", "staff@infosys.com", "Staff"), ("customer", "customer@infosys.com", "Customer")],
        "Freight": [("ops", "ops@infosys.com", "Operations Manager"), ("broker", "broker@infosys.com", "Freight Broker"), ("auditor", "auditor@infosys.com", "Auditor"), ("customer", "customer@infosys.com", "Customer")]}[KIND]
_L = threading.RLock()
def _c():
    c = sqlite3.connect(DB_PATH, timeout=30); c.execute("PRAGMA journal_mode=WAL;"); c.row_factory = sqlite3.Row; return c
def hash_pw(pw, salt=None):
    salt = salt or secrets.token_hex(8); return f"pbkdf2${salt}${hashlib.pbkdf2_hmac('sha256', pw.encode(), salt.encode(), 120_000).hex()}"
def check_pw(pw, h):
    try: _, salt, _ = h.split("$"); return hmac.compare_digest(hash_pw(pw, salt), h)
    except Exception: return False
def init():
    with _L, _c() as c:
        c.execute("CREATE TABLE IF NOT EXISTS app_users(email TEXT PRIMARY KEY, username TEXT UNIQUE, pw TEXT, role TEXT, sq TEXT, sa TEXT, failed INT DEFAULT 0, lock_until TEXT, status TEXT DEFAULT 'active', created TEXT, last_login TEXT, avatar TEXT DEFAULT '', last_seen REAL DEFAULT 0, must_change INT DEFAULT 0, pw_kind TEXT DEFAULT 'permanent')")
        have = {r[1] for r in c.execute("PRAGMA table_info(app_users)")}          # databases made by older versions get the new columns once
        for col, ddl in [("avatar", "TEXT DEFAULT ''"), ("last_seen", "REAL DEFAULT 0"), ("must_change", "INT DEFAULT 0"), ("pw_kind", "TEXT DEFAULT 'permanent'")]:
            if col not in have: c.execute(f"ALTER TABLE app_users ADD COLUMN {col} {ddl}")
        def add(u, e, r, pw):
            if not c.execute("SELECT 1 FROM app_users WHERE email=?", (e,)).fetchone(): c.execute("INSERT INTO app_users(email,username,pw,role,sq,sa,created) VALUES(?,?,?,?,?,?,?)", (e, u, hash_pw(pw), r, QUESTIONS[0], hashlib.sha256(b"infosys").hexdigest(), now()))
        add("admin", ADMIN_EMAIL_ID, "Admin", ADMIN_PASSWORD)
        for u, e, r in (DEMO if DEMO_MODE else []): add(u, e, r, "Demo@1234")
def now(): return datetime.datetime.now().isoformat(timespec="seconds")
PW_RULES = [("8+ characters", lambda p: len(p) >= 8), ("an uppercase letter", lambda p: re.search(r"[A-Z]", p)), ("a lowercase letter", lambda p: re.search(r"[a-z]", p)), ("a number", lambda p: re.search(r"\d", p)), ("a special character", lambda p: re.search(r"[^A-Za-z0-9]", p))]
def strength(pw):
    miss = [n for n, f in PW_RULES if not f(pw or "")]
    if miss: return False, "Password too weak. It needs: " + ", ".join(miss) + "."
    return True, "ok"
def gen_password():
    """A random password that passes every rule (used for temporary passwords)."""
    import string
    pick = lambda s: secrets.choice(s); chars = [pick(string.ascii_uppercase.replace("O", "")), pick(string.ascii_lowercase.replace("l", "")), pick("23456789"), pick("@#$%!")]
    chars += [pick("ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$%!") for _ in range(8)]; secrets.SystemRandom().shuffle(chars); return "".join(chars)
def register(username, email, pw, role, sq, sa):
    if not (username and email and pw and sa.strip()): return False, "Fill in every field."
    ok, m = strength(pw)
    if not ok: return False, m
    role = (role or "Customer").strip()
    if role not in ROLES or role == "Admin": return False, "Select a valid role (Admin cannot be self-registered)."
    try:
        with _L, _c() as c: c.execute("INSERT INTO app_users(email,username,pw,role,sq,sa,created) VALUES(?,?,?,?,?,?,?)", (email.lower().strip(), username.strip(), hash_pw(pw), role, sq, hashlib.sha256(sa.strip().lower().encode()).hexdigest(), now()))
        return True, "Account created. Sign in."
    except sqlite3.IntegrityError: return False, "An account with this email or username already exists."
def login(login_id, pw):
    """-> (ok, message, user_dict|None)"""
    lid = (login_id or "").strip().lower()
    with _L, _c() as c:
        r = c.execute("SELECT * FROM app_users WHERE lower(email)=? OR lower(username)=?", (lid, lid)).fetchone()
        if not r: return False, "Invalid username/email or password.", None
        if r["status"] == "locked": return False, "Account locked after 5 failed attempts. An Admin must unlock it.", None
        if r["lock_until"] and now() < r["lock_until"]: return False, f"Temporarily locked until {r['lock_until'][11:16]} UTC.", None
        if check_pw(pw, r["pw"]):
            c.execute("UPDATE app_users SET failed=0, lock_until=NULL, last_login=?, last_seen=? WHERE email=?", (now(), _time.time(), r["email"])); _SEEN[r["email"].lower()] = _time.time(); return True, "ok", {"email": r["email"], "username": r["username"], "role": r["role"], "must_change": bool(r["must_change"])}
        n = (r["failed"] or 0) + 1; lock = None; st = r["status"]
        if n >= PERMA: st = "locked"
        elif n in LOCK_LADDER: lock = (datetime.datetime.now() + datetime.timedelta(seconds=LOCK_LADDER[n])).isoformat(timespec="seconds")
        c.execute("UPDATE app_users SET failed=?, lock_until=?, status=? WHERE email=?", (n, lock, st, r["email"]))
        return False, f"Wrong password. {max(0, PERMA - n)} attempt(s) left before lockout.", None
def _email_of(ident):
    """The sign-in screen accepts a user name or an e-mail address everywhere."""
    i = (ident or "").lower().strip()
    with _c() as c: r = c.execute("SELECT email FROM app_users WHERE lower(email)=? OR lower(username)=?", (i, i)).fetchone(); return r["email"].lower() if r else i
def question_for(email):
    with _c() as c: r = c.execute("SELECT sq FROM app_users WHERE lower(email)=?", (_email_of(email),)).fetchone(); return r["sq"] if r else None
def reset(email, answer, new_pw):
    ok, m = strength(new_pw)
    if not ok: return False, m
    email = _email_of(email)
    with _L, _c() as c:
        r = c.execute("SELECT sa FROM app_users WHERE lower(email)=?", (email.lower().strip(),)).fetchone()
        if not r or r["sa"] != hashlib.sha256(answer.strip().lower().encode()).hexdigest(): return False, "Security answer does not match."
        c.execute("UPDATE app_users SET pw=?, failed=0, lock_until=NULL, status='active', must_change=0, pw_kind='permanent' WHERE lower(email)=?", (hash_pw(new_pw), email.lower().strip())); return True, "Password reset. Sign in."
def users():
    with _c() as c: return [dict(r) for r in c.execute("SELECT email, username, role, status, failed, last_login, created, avatar, last_seen, must_change, pw_kind FROM app_users ORDER BY created")]
def set_role(email, role):
    with _L, _c() as c: c.execute("UPDATE app_users SET role=? WHERE email=?", (role, email))
def change_role(actor, target, role):
    """Admin changes another user's role. Admin accounts are protected: an Admin's role (also your own) cannot be changed here, and nobody is promoted to Admin from this form."""
    actor = (actor or "").lower().strip(); target = (target or "").lower().strip()
    if role not in ROLES: return False, "Unknown role."
    if role == "Admin": return False, "The Admin role cannot be given from here."
    with _L, _c() as c:
        r = c.execute("SELECT role FROM app_users WHERE lower(email)=?", (target,)).fetchone()
        if not r: return False, "No such user."
        if r["role"] == "Admin": return False, "An Admin account's role cannot be changed."
        if target == actor: return False, "You cannot change your own role."
        if r["role"] == role: return False, f"That user is already {role}."
        c.execute("UPDATE app_users SET role=? WHERE lower(email)=?", (role, target))
    return True, f"Role changed to {role}. It applies on their next request."
def unlock(email):
    with _L, _c() as c: c.execute("UPDATE app_users SET status='active', failed=0, lock_until=NULL WHERE email=?", (email,))
import time as _time
_SEEN = {}
def touch(email):
    """Presence: remember that this user is using the app (one write per 20 s per user)."""
    e = (email or "").lower(); t = _time.time()
    if t - _SEEN.get(e, 0) < 20: return
    _SEEN[e] = t
    try:
        with _L, _c() as c: c.execute("UPDATE app_users SET last_seen=? WHERE lower(email)=?", (t, e))
    except Exception: pass
def clear_seen(email):
    _SEEN.pop((email or "").lower(), None)
    with _L, _c() as c: c.execute("UPDATE app_users SET last_seen=0 WHERE lower(email)=?", ((email or "").lower(),))
ACTIVE_SECONDS = 180         # Active = signed in and the app was used within the last 3 minutes
def revoke(email):
    with _L, _c() as c:
        c.execute("CREATE TABLE IF NOT EXISTS revoked_before(email TEXT PRIMARY KEY, ts REAL)"); c.execute("INSERT OR REPLACE INTO revoked_before VALUES(?,?)", (email, _time.time()))
def token(u): return jwt.encode({**u, "iatf": _time.time(), "iat": datetime.datetime.utcnow(), "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=10)}, JWT_SECRET_KEY, algorithm="HS256")
def decode(t):
    try:
        p = jwt.decode(t, JWT_SECRET_KEY, algorithms=["HS256"])
        with _c() as c:
            c.execute("CREATE TABLE IF NOT EXISTS revoked_before(email TEXT PRIMARY KEY, ts REAL)")
            r = c.execute("SELECT role, status, must_change FROM app_users WHERE email=?", (p["email"],)).fetchone(); rv = c.execute("SELECT ts FROM revoked_before WHERE email=?", (p["email"],)).fetchone()
        if rv and float(p.get("iatf") or 0) <= float(rv[0]): return None
        return (touch(p["email"]) or {"email": p["email"], "username": p["username"], "role": r["role"], "must_change": bool(r["must_change"])}) if r and r["status"] != "locked" else None      # role is re-read so an Admin's change applies at once
    except Exception: return None

# ---------------------------------------------------------------- e-mail OTP, profile, preferences, invitations
import mailer
def _otp_init():
    with _L, _c() as c:
        c.execute("CREATE TABLE IF NOT EXISTS otp(email TEXT, purpose TEXT, code TEXT, expires TEXT, tries INT DEFAULT 0, PRIMARY KEY(email, purpose))")
        c.execute("CREATE TABLE IF NOT EXISTS user_prefs(email TEXT PRIMARY KEY, lang TEXT DEFAULT 'English', email_alerts INT DEFAULT 0, daily_digest INT DEFAULT 0, last_digest TEXT)")
_otp_init()
def send_otp(email, purpose):
    """Mails a 6-digit code (valid 10 min). Returns (ok, message). Without SMTP settings it says so and the caller falls back to the security question."""
    email = (email or "").lower().strip()
    if "@" not in email: return False, "Enter a valid e-mail address."
    if not mailer.configured(): return False, "E-mail is not configured on this server, so codes cannot be sent. Use the security question instead."
    if purpose == "reset":
        with _c() as c:
            if not c.execute("SELECT 1 FROM app_users WHERE lower(email)=?", (email,)).fetchone(): return True, "If the account exists, a code was sent."
    code = f"{secrets.randbelow(10**6):06d}"; exp = (datetime.datetime.now() + datetime.timedelta(minutes=10)).isoformat(timespec="seconds")
    with _L, _c() as c: c.execute("INSERT OR REPLACE INTO otp(email,purpose,code,expires,tries) VALUES(?,?,?,?,0)", (email, purpose, hashlib.sha256(code.encode()).hexdigest(), exp))
    brand = "FreightQuote AI" if KIND == "Freight" else "FranchiseOps AI"
    action = "Reset your password" if purpose == "reset" else "Verify your email"
    desc = "Use the verification code below to reset your password." if purpose == "reset" else "Use the verification code below to finish setting up your account."
    html_body = f"""<!doctype html><html><body style="margin:0;padding:24px;background:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;box-shadow:0 6px 20px rgba(15,23,42,0.06);">
  <tr><td style="background:linear-gradient(135deg,#54668E,#3d4d70);padding:20px 28px;color:#ffffff;">
    <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;opacity:0.85;font-weight:600;">{brand}</div>
    <div style="font-size:20px;font-weight:700;margin-top:4px;">{action}</div>
  </td></tr>
  <tr><td style="padding:28px;">
    <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;">{desc}</p>
    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:18px 16px;text-align:center;margin:0 0 18px;">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.4px;color:#64748b;font-weight:600;margin-bottom:6px;">One-time verification code</div>
      <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#0f172a;font-family:'Courier New',Courier,monospace;">{code}</div>
    </div>
    <div style="display:inline-block;background:#eef2ff;color:#4338ca;font-size:12px;font-weight:600;padding:5px 12px;border-radius:99px;margin-bottom:16px;">Expires in 10 minutes</div>
    <p style="margin:0;font-size:12.5px;line-height:1.5;color:#64748b;border-top:1px solid #e2e8f0;padding-top:14px;">If you did not request this code, you can safely ignore this email.</p>
  </td></tr>
</table></body></html>"""
    ok, m = mailer.send(email, f"Your {brand} verification code: {code}", f"Your {brand} verification code is {code}. It expires in 10 minutes. If you did not ask for it, ignore this message.", html=html_body)
    return ok, ("Code sent to " + email + ". It expires in 10 minutes.") if ok else m
def check_otp(email, purpose, code):
    email = (email or "").lower().strip()
    with _L, _c() as c:
        r = c.execute("SELECT * FROM otp WHERE email=? AND purpose=?", (email, purpose)).fetchone()
        if not r or now() > r["expires"] or (r["tries"] or 0) >= 5: return False
        c.execute("UPDATE otp SET tries=tries+1 WHERE email=? AND purpose=?", (email, purpose))
        if hmac.compare_digest(hashlib.sha256(str(code).strip().encode()).hexdigest(), r["code"]): c.execute("DELETE FROM otp WHERE email=? AND purpose=?", (email, purpose)); return True
    return False
def reset_with_otp(email, code, new_pw):
    ok, m = strength(new_pw)
    if not ok: return False, m
    if not check_otp(email, "reset", code): return False, "The code is wrong or has expired."
    with _L, _c() as c: c.execute("UPDATE app_users SET pw=?, failed=0, lock_until=NULL, status='active', must_change=0, pw_kind='permanent' WHERE lower(email)=?", (hash_pw(new_pw), email.lower().strip()))
    return True, "Password reset. Sign in."
def register_verified(username, email, pw, role, sq, sa, code):
    if mailer.configured() and not check_otp(email, "register", code): return False, "Enter the 6-digit code that was e-mailed to you."
    return register(username, email, pw, role, sq, sa or "-")
def profile(email):
    with _c() as c:
        r = c.execute("SELECT email, username, role, created, last_login, avatar, must_change, pw_kind FROM app_users WHERE lower(email)=?", (email.lower(),)).fetchone(); p = c.execute("SELECT * FROM user_prefs WHERE email=?", (email.lower(),)).fetchone()
    d = dict(r) if r else {}; d["prefs"] = dict(p) if p else {"lang": "English", "email_alerts": 0, "daily_digest": 0}; return d
def set_prefs(email, **kw):
    with _L, _c() as c:
        c.execute("INSERT OR IGNORE INTO user_prefs(email) VALUES(?)", (email.lower(),))
        for k in ("lang", "email_alerts", "daily_digest", "last_digest"):
            if k in kw: c.execute(f"UPDATE user_prefs SET {k}=? WHERE email=?", (kw[k], email.lower()))
def update_name(email, username):
    username = (username or "").strip()
    if len(username) < 3: return False, "User name needs at least 3 characters."
    try:
        with _L, _c() as c: c.execute("UPDATE app_users SET username=? WHERE lower(email)=?", (username, email.lower()))
        return True, "Saved."
    except sqlite3.IntegrityError: return False, "That user name is taken."
def change_password(email, old, new):
    ok, m = strength(new)
    if not ok: return False, m
    with _L, _c() as c:
        r = c.execute("SELECT pw FROM app_users WHERE lower(email)=?", (email.lower(),)).fetchone()
        if not r or not check_pw(old, r["pw"]): return False, "Current password is wrong."
        if old == new: return False, "The new password must be different from the current one."
        c.execute("UPDATE app_users SET pw=?, must_change=0, pw_kind='permanent' WHERE lower(email)=?", (hash_pw(new), email.lower())); return True, "Password changed."
EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+-]{2,}@[A-Za-z0-9-]{2,}(\.[A-Za-z0-9-]{2,})+$")
def invite(email, username, role, password="", kind="temporary"):
    """Admin creates a user or customer and decides the password. kind='temporary': the user must choose their own password at first sign-in.
    kind='permanent': the user keeps it, and can change it at any time under My profile. Blank password = a random temporary one is generated."""
    if role not in ROLES: return False, "Unknown role."
    email = (email or "").lower().strip(); username = (username or "").strip(); kind = "permanent" if kind == "permanent" else "temporary"
    if not EMAIL_RE.match(email): return False, "Enter a valid e-mail address."
    if len(username) < 3: return False, "User name needs at least 3 characters."
    generated = not (password or "").strip(); pw = gen_password() if generated else password
    if generated and kind == "permanent": return False, "Type the password you want to give, or choose Temporary and leave it blank to generate one."
    ok, m = strength(pw)
    if not ok: return False, m
    try:
        with _L, _c() as c: c.execute("INSERT INTO app_users(email,username,pw,role,sq,sa,created,must_change,pw_kind) VALUES(?,?,?,?,?,?,?,?,?)", (email, username, hash_pw(pw), role, QUESTIONS[0], hashlib.sha256(secrets.token_hex(8).encode()).hexdigest(), now(), 1 if kind == "temporary" else 0, kind))
    except sqlite3.IntegrityError: return False, "An account with this email or user name already exists."
    how = ("They must set a new password at first sign-in." if kind == "temporary" else "They can change it themselves under My profile.")
    sent = mailer.send(email, "You have been invited", f"An account was created for you as {role}.\nSign in with {email} and the {kind} password you were given. " + ("You will be asked to choose your own password straight away." if kind == "temporary" else "You can change it under My Profile.")) if mailer.configured() else (False, "")
    return True, f"{role} account created with a {kind} password. {how}" + (" Invitation e-mailed." if sent[0] else "") + (f" Give them this password: {pw}" if generated else "")
def admin_set_password(email, pw, kind):
    ok, m = strength(pw)
    if not ok: return False, m
    kind = "permanent" if kind == "permanent" else "temporary"
    with _L, _c() as c:
        if not c.execute("SELECT 1 FROM app_users WHERE lower(email)=?", (email.lower(),)).fetchone(): return False, "No such user."
        c.execute("UPDATE app_users SET pw=?, must_change=?, pw_kind=?, failed=0, lock_until=NULL, status='active', last_seen=0 WHERE lower(email)=?", (hash_pw(pw), 1 if kind == "temporary" else 0, kind, email.lower()))
    revoke(email); _SEEN.pop(email.lower(), None)
    return True, f"New {kind} password set. They were signed out." + (" They must change it at next sign-in." if kind == "temporary" else " They can change it themselves under My profile.")
def delete_user(email):
    with _L, _c() as c:
        r = c.execute("SELECT role FROM app_users WHERE lower(email)=?", (email.lower(),)).fetchone()
        if not r: return False, "No such user."
        if r["role"] == "Admin": return False, "Admin accounts are protected and cannot be deleted."
        c.execute("DELETE FROM app_users WHERE lower(email)=?", (email.lower(),)); c.execute("DELETE FROM user_prefs WHERE email=?", (email.lower(),))
    return True, "User deleted."
# ---------------------------------------------------------------- profile picture
AVATAR_PRESETS = 12; AVATAR_MAX = 90000
def set_avatar(email, value):
    import base64, binascii
    v = (value or "").strip()
    if v:
        if v.startswith("preset:"):
            if not (v[7:].isdigit() and int(v[7:]) < AVATAR_PRESETS): return False, "Unknown avatar."
        else:
            m = re.match(r"^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$", v)
            if not m: return False, "Use a JPG, PNG or WebP picture."
            if len(v) > AVATAR_MAX: return False, "That picture is too large. Choose a smaller one."
            try: raw = base64.b64decode(m.group(2), validate=True)
            except (binascii.Error, ValueError): return False, "That picture could not be read."
            if not (raw[:3] == b"\xff\xd8\xff" or raw[:8] == b"\x89PNG\r\n\x1a\n" or (raw[:4] == b"RIFF" and raw[8:12] == b"WEBP")): return False, "That file is not a valid picture."
    with _L, _c() as c: c.execute("UPDATE app_users SET avatar=? WHERE lower(email)=?", (v, email.lower()))
    return True, "Profile picture updated." if v else "Profile picture removed."
def avatar_of(email):
    with _c() as c: r = c.execute("SELECT avatar FROM app_users WHERE lower(email)=?", ((email or "").lower(),)).fetchone(); return (r["avatar"] if r else "") or ""
def deactivate(email, on=True):
    with _L, _c() as c:
        r = c.execute("SELECT role FROM app_users WHERE lower(email)=?", (email.lower(),)).fetchone()
        if not r: return False, "No such user."
        if on and r["role"] == "Admin": return False, "Admin accounts are protected and cannot be deactivated."
        c.execute("UPDATE app_users SET status=? WHERE lower(email)=?", ("locked" if on else "active", email.lower()))
    if on: revoke(email); clear_seen(email)
    return True, "Account locked." if on else "Account unlocked."
