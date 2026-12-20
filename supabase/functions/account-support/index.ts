import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
let serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
if (secretKeysRaw) {
  try {
    const keys = JSON.parse(secretKeysRaw);
    serviceKey = keys.default ?? serviceKey;
  } catch {
    // Fall back to the legacy service-role environment variable.
  }
}
if (!supabaseUrl || !serviceKey) {
  throw new Error("Supabase server credentials are not configured.");
}

const admin = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const allowedOrigins = new Set([
  "https://turkmenbaba11-web.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function corsHeaders(origin: string | null) {
  const safeOrigin = origin && allowedOrigins.has(origin)
    ? origin
    : "https://turkmenbaba11-web.github.io";
  return {
    "Access-Control-Allow-Origin": safeOrigin,
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function reply(body: Record<string, unknown>, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

function cleanPhone(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/[^0-9+]/g, "") : "";
}

function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

async function requireOperator(req: Request) {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return { user: null, error: "Authentication required." };
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return { user: null, error: "Session is not valid. Please sign in again." };
  const role = data.user.app_metadata?.role;
  if (role !== "admin" && role !== "support_operator") {
    return { user: null, error: "You do not have permission to use this action." };
  }
  return { user: data.user, error: null };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405, origin);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply({ error: "Invalid request body." }, 400, origin);
  }

  const action = body.action;

  if (action === "submit_password_recovery") {
    const phone = cleanPhone(body.phone);
    const digits = phoneDigits(phone);
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (digits.length < 6 || digits.length > 16 || message.length < 3 || message.length > 1000) {
      return reply({ error: "Enter a valid phone number and a short message." }, 400, origin);
    }

    const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { data: recent, error: recentError } = await admin
      .from("password_recovery_requests")
      .select("id")
      .eq("phone", phone)
      .in("status", ["new", "in_progress"])
      .gte("created_at", cutoff)
      .limit(1)
      .maybeSingle();
    if (recentError) return reply({ error: "Could not check recent requests." }, 500, origin);
    if (recent) return reply({ error: "A request for this number is already being reviewed. Please try again later." }, 429, origin);

    const { data, error } = await admin
      .from("password_recovery_requests")
      .insert({ phone, message })
      .select("id, created_at, status")
      .single();
    if (error) return reply({ error: "Could not send your request. Please try again." }, 500, origin);
    return reply({ ok: true, request: data }, 200, origin);
  }

  const { user, error: authError } = await requireOperator(req);
  if (!user) return reply({ error: authError ?? "Not authorized." }, 401, origin);
  const role = user.app_metadata?.role;

  if (action === "list_password_requests") {
    const { data, error } = await admin
      .from("password_recovery_requests")
      .select("id, phone, message, status, operator_note, handled_by, created_at, updated_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return reply({ error: "Could not load recovery requests." }, 500, origin);
    return reply({ requests: data ?? [] }, 200, origin);
  }

  if (action === "update_password_request") {
    const requestId = typeof body.requestId === "string" ? body.requestId : "";
    const status = body.status;
    const operatorNote = typeof body.operatorNote === "string" ? body.operatorNote.trim().slice(0, 1000) : null;
    if (!requestId || !["new", "in_progress", "resolved"].includes(String(status))) {
      return reply({ error: "Invalid request update." }, 400, origin);
    }
    const { data, error } = await admin
      .from("password_recovery_requests")
      .update({
        status,
        operator_note: operatorNote,
        handled_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId)
      .select("id, phone, message, status, operator_note, handled_by, created_at, updated_at")
      .single();
    if (error) return reply({ error: "Could not update this request." }, 500, origin);
    return reply({ request: data }, 200, origin);
  }

  if (action === "change_user_password") {
    if (role !== "admin") return reply({ error: "Only an administrator can change user passwords." }, 403, origin);
    const phone = cleanPhone(body.phone);
    const digits = phoneDigits(phone);
    const newPassword = typeof body.password === "string" ? body.password : "";
    if (digits.length < 6 || digits.length > 16 || newPassword.length < 6 || newPassword.length > 72) {
      return reply({ error: "Enter a valid phone number and a password of at least 6 characters." }, 400, origin);
    }

    let target: { id: string; phone?: string; app_metadata?: Record<string, unknown> } | null = null;
    for (let page = 1; page <= 20 && !target; page += 1) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) return reply({ error: "Could not search user accounts." }, 500, origin);
      const users = data.users ?? [];
      target = users.find((candidate) => phoneDigits(candidate.phone ?? "") === digits) ?? null;
      if (users.length < 1000) break;
    }
    if (!target) return reply({ error: "No account was found with this phone number." }, 404, origin);
    if (target.app_metadata?.role === "admin" && target.id !== user.id) {
      return reply({ error: "For security, an administrator cannot change another administrator's password here." }, 403, origin);
    }

    const { error } = await admin.auth.admin.updateUserById(target.id, { password: newPassword });
    if (error) return reply({ error: "Could not change this user's password." }, 500, origin);

    await admin.from("password_recovery_requests")
      .update({
        status: "resolved",
        operator_note: "Password changed by an administrator after identity verification.",
        handled_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("phone", phone)
      .in("status", ["new", "in_progress"]);

    return reply({ ok: true, message: "The user's password was updated." }, 200, origin);
  }

  return reply({ error: "Unknown action." }, 400, origin);
});
