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
  "https://guarka.store",
  "https://www.guarka.store",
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

function todayAshgabat(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ashgabat",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return part("year") + "-" + part("month") + "-" + part("day");
}

async function requireOperator(req: Request) {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token || !token.startsWith("eyJ")) {
    return { user: null, error: "Authentication required." };
  }
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) {
    return { user: null, error: "Session is not valid. Please sign in again." };
  }
  const role = data.user.app_metadata?.role;
  if (role !== "admin" && role !== "support_operator") {
    return { user: null, error: "You do not have permission to use this action." };
  }
  return { user: data.user, error: null };
}

async function listAllAuthUsers() {
  const allUsers: any[] = [];
  const perPage = 1000;
  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw new Error("Could not load user accounts.");
    const users = data.users ?? [];
    allUsers.push(...users);
    if (users.length < perPage) break;
  }
  return allUsers;
}

async function loadProfiles(userIds: string[]) {
  const profiles: any[] = [];
  for (let offset = 0; offset < userIds.length; offset += 500) {
    const batch = userIds.slice(offset, offset + 500);
    if (!batch.length) continue;
    const { data, error } = await admin
      .from("profiles")
      .select("id, public_id, username, display_name, avatar_url, bio, created_at, updated_at")
      .in("id", batch);
    if (error) throw new Error("Could not load user profiles.");
    profiles.push(...(data ?? []));
  }
  return profiles;
}

function mapAdminUser(authUser: any, profile: any) {
  return {
    id: authUser.id,
    publicId: profile?.public_id ?? null,
    phone: authUser.phone ?? "",
    email: authUser.email ?? "",
    emailConfirmedAt: authUser.email_confirmed_at ?? null,
    phoneConfirmedAt: authUser.phone_confirmed_at ?? null,
    displayName: profile?.display_name || authUser.user_metadata?.display_name || "",
    username: profile?.username ?? "",
    avatarUrl: profile?.avatar_url ?? "",
    bio: profile?.bio ?? "",
    createdAt: authUser.created_at ?? profile?.created_at ?? null,
    lastSignInAt: authUser.last_sign_in_at ?? null,
    bannedUntil: authUser.banned_until ?? null,
    role: authUser.app_metadata?.role ?? "user",
  };
}

async function fetchRowsPaged(table: string, columns: string, applyFilter: (query: any) => any) {
  const rows: any[] = [];
  for (let offset = 0; offset < 100000; offset += 1000) {
    let query = admin.from(table).select(columns);
    query = applyFilter(query);
    const { data, error } = await query.range(offset, offset + 999);
    if (error) throw new Error("Could not load " + table + " records.");
    const batch = data ?? [];
    rows.push(...batch);
    if (batch.length < 1000) break;
  }
  return rows;
}

function countUniqueVisitors(rows: any[]) {
  const identities = new Set<string>();
  for (const row of rows) {
    identities.add(row.user_id ? "user:" + row.user_id : "visitor:" + row.visitor_key);
  }
  return identities.size;
}

async function getSiteMetrics() {
  const today = todayAshgabat();
  const onlineAfter = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  const [todayRows, onlineRows] = await Promise.all([
    fetchRowsPaged("site_visits", "visitor_key, user_id", (query) => query.eq("visit_date", today)),
    fetchRowsPaged("site_presence", "visitor_key, user_id", (query) => query.gte("last_seen_at", onlineAfter)),
  ]);
  return {
    today,
    todayVisitors: countUniqueVisitors(todayRows),
    onlineNow: countUniqueVisitors(onlineRows),
  };
}

async function findUserBySearch(search: string) {
  const q = search.trim();
  if (!q) return [];

  if (/^GK-\d{6,}$/i.test(q)) {
    const { data: profile, error } = await admin
      .from("profiles")
      .select("id, public_id, username, display_name, avatar_url, bio, created_at, updated_at")
      .ilike("public_id", q.toUpperCase())
      .maybeSingle();
    if (error) throw new Error("Could not search user ID.");
    if (!profile) return [];
    const { data, error: userError } = await admin.auth.admin.getUserById(profile.id);
    if (userError || !data.user) return [];
    return [mapAdminUser(data.user, profile)];
  }

  const digits = phoneDigits(q);
  if (digits.length >= 4) {
    const authUsers = await listAllAuthUsers();
    const matches = authUsers
      .filter((user) => phoneDigits(user.phone ?? "").includes(digits))
      .slice(0, 50);
    const profiles = await loadProfiles(matches.map((item) => item.id));
    const profileMap = new Map(profiles.map((profile) => [profile.id, profile]));
    return matches.map((item) => mapAdminUser(item, profileMap.get(item.id)));
  }

  const safe = q.replace(/[,%()]/g, "").trim();
  if (!safe) return [];
  const { data: profiles, error } = await admin
    .from("profiles")
    .select("id, public_id, username, display_name, avatar_url, bio, created_at, updated_at")
    .or("display_name.ilike.%" + safe + "%,username.ilike.%" + safe + "%,public_id.ilike.%" + safe + "%")
    .limit(50);
  if (error) throw new Error("Could not search user profiles.");
  const authUsers = await Promise.all((profiles ?? []).map(async (profile) => {
    const { data } = await admin.auth.admin.getUserById(profile.id);
    return data.user ? mapAdminUser(data.user, profile) : null;
  }));
  return authUsers.filter(Boolean);
}

async function loadAdminUserDetail(userId: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    throw new Error("Invalid user ID.");
  }
  const [{ data: authData, error: authError }, { data: profile, error: profileError }] = await Promise.all([
    admin.auth.admin.getUserById(userId),
    admin.from("profiles")
      .select("id, public_id, username, display_name, avatar_url, bio, created_at, updated_at")
      .eq("id", userId)
      .maybeSingle(),
  ]);
  if (authError || !authData.user) throw new Error("User account was not found.");
  if (profileError) throw new Error("Could not load user profile.");

  const [products, orders, reviews] = await Promise.all([
    fetchRowsPaged("products", "id, name, game, category, description, price, currency, status, created_at", (query) =>
      query.eq("seller_id", userId).order("created_at", { ascending: false })),
    fetchRowsPaged("orders", "id, product_name, price, currency, status, created_at, updated_at, buyer_id, seller_id", (query) =>
      query.or("buyer_id.eq." + userId + ",seller_id.eq." + userId).order("created_at", { ascending: false })),
    fetchRowsPaged("seller_reviews", "id, rating, comment, created_at, order_id, buyer_id, seller_id", (query) =>
      query.or("buyer_id.eq." + userId + ",seller_id.eq." + userId).order("created_at", { ascending: false })),
  ]);

  const [balanceBundle] = await Promise.all([loadBalanceBundle(userId)]);
  const account = mapAdminUser(authData.user, profile);
  return {
    account,
    balance: Number(balanceBundle.wallet.balance),
    balanceCurrency: balanceBundle.wallet.currency,
    balanceTransactions: balanceBundle.transactions,
    counts: {
      products: products.length,
      orders: orders.length,
      buyerOrders: orders.filter((item) => item.buyer_id === userId).length,
      sellerOrders: orders.filter((item) => item.seller_id === userId).length,
      reviews: reviews.length,
    },
    products,
    orders,
    reviews,
  };
}

async function loadBalanceBundle(userId: string) {
  const { data: wallet, error: walletError } = await admin
    .from("user_balances")
    .upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true })
    .select("user_id, balance, currency, created_at, updated_at")
    .maybeSingle();

  let balanceRow = wallet;
  if (walletError || !balanceRow) {
    const { data, error } = await admin
      .from("user_balances")
      .select("user_id, balance, currency, created_at, updated_at")
      .eq("user_id", userId)
      .single();
    if (error || !data) throw new Error("Could not load user balance.");
    balanceRow = data;
  }

  const { data: transactions, error: transactionsError } = await admin
    .from("balance_transactions")
    .select("id, amount, balance_after, currency, description, created_by, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (transactionsError) throw new Error("Could not load balance history.");

  return { wallet: balanceRow, transactions: transactions ?? [] };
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

  // A signed-in user can read only their own wallet through this endpoint.
  if (action === "get_my_balance") {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
    if (!token.startsWith("eyJ")) return reply({ error: "Please sign in to view your balance." }, 401, origin);
    const { data, error } = await admin.auth.getUser(token);
    if (error || !data.user) return reply({ error: "Session is not valid. Please sign in again." }, 401, origin);
    try {
      const bundle = await loadBalanceBundle(data.user.id);
      return reply({
        balance: Number(bundle.wallet.balance),
        currency: bundle.wallet.currency,
        transactions: bundle.transactions,
      }, 200, origin);
    } catch (error) {
      return reply({ error: error instanceof Error ? error.message : "Could not load balance." }, 500, origin);
    }
  }

  // Public, low-data analytics endpoint. It stores only a random browser ID
  // and an optional authenticated user ID. No IP address or fingerprint is collected.
  if (action === "track_site_activity") {
    const visitorKey = typeof body.visitorKey === "string" ? body.visitorKey : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(visitorKey)) {
      return reply({ error: "Invalid visitor key." }, 400, origin);
    }

    let trackedUserId: string | null = null;
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
    if (token.startsWith("eyJ")) {
      const { data } = await admin.auth.getUser(token);
      trackedUserId = data.user?.id ?? null;
    }

    const now = new Date().toISOString();
    const visitPayload: Record<string, unknown> = {
      visitor_key: visitorKey,
      visit_date: todayAshgabat(),
      last_seen_at: now,
    };
    const presencePayload: Record<string, unknown> = {
      visitor_key: visitorKey,
      last_seen_at: now,
    };
    if (trackedUserId) {
      visitPayload.user_id = trackedUserId;
      presencePayload.user_id = trackedUserId;
    }

    const [visitResult, presenceResult] = await Promise.all([
      admin.from("site_visits")
        .upsert(visitPayload, { onConflict: "visitor_key,visit_date" }),
      admin.from("site_presence")
        .upsert(presencePayload, { onConflict: "visitor_key" }),
    ]);
    if (visitResult.error || presenceResult.error) {
      return reply({ error: "Could not record site activity." }, 500, origin);
    }
    return reply({ ok: true }, 200, origin);
  }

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

  if (action === "admin_dashboard") {
    if (role !== "admin") return reply({ error: "Only an administrator can view user statistics." }, 403, origin);
    try {
      const authUsers = await listAllAuthUsers();
      authUsers.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      const latestUsers = authUsers.slice(0, 50);
      const profiles = await loadProfiles(latestUsers.map((item) => item.id));
      const profileMap = new Map(profiles.map((profile) => [profile.id, profile]));
      const metrics = await getSiteMetrics();
      return reply({
        metrics: { ...metrics, totalRegistered: authUsers.length },
        users: latestUsers.map((item) => mapAdminUser(item, profileMap.get(item.id))),
      }, 200, origin);
    } catch (error) {
      return reply({ error: error instanceof Error ? error.message : "Could not load admin dashboard." }, 500, origin);
    }
  }

  if (action === "admin_search_users") {
    if (role !== "admin") return reply({ error: "Only an administrator can search users." }, 403, origin);
    try {
      const search = typeof body.search === "string" ? body.search.slice(0, 100) : "";
      const users = await findUserBySearch(search);
      return reply({ users }, 200, origin);
    } catch (error) {
      return reply({ error: error instanceof Error ? error.message : "Could not search users." }, 500, origin);
    }
  }

  if (action === "admin_user_detail") {
    if (role !== "admin") return reply({ error: "Only an administrator can view user details." }, 403, origin);
    try {
      let userId = typeof body.userId === "string" ? body.userId : "";
      const publicId = typeof body.publicId === "string" ? body.publicId.trim() : "";
      if (!userId && /^GK-\d{6,}$/i.test(publicId)) {
        const { data: profile, error } = await admin.from("profiles")
          .select("id")
          .ilike("public_id", publicId)
          .maybeSingle();
        if (error) throw new Error("Could not find profile ID.");
        userId = profile?.id ?? "";
      }
      const detail = await loadAdminUserDetail(userId);
      return reply(detail, 200, origin);
    } catch (error) {
      return reply({ error: error instanceof Error ? error.message : "Could not load user details." }, 404, origin);
    }
  }

  if (action === "admin_credit_balance") {
    if (role !== "admin") return reply({ error: "Only an administrator can top up balances." }, 403, origin);

    const publicId = typeof body.publicId === "string" ? body.publicId.trim().toUpperCase() : "";
    const amount = Number(body.amount);
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const requestId = typeof body.requestId === "string" ? body.requestId : "";

    if (!/^GK-\d{6,}$/.test(publicId)) {
      return reply({ error: "Enter the user's GuArKa ID, for example GK-000001." }, 400, origin);
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 10000000 || Math.round(amount * 100) !== amount * 100) {
      return reply({ error: "Enter an amount greater than 0 TMT with no more than 2 decimal places." }, 400, origin);
    }
    if (description.length < 3 || description.length > 300) {
      return reply({ error: "Add a short reason for this top-up (3–300 characters)." }, 400, origin);
    }
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)) {
      return reply({ error: "Invalid payment request ID. Please submit again." }, 400, origin);
    }

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id, public_id")
      .ilike("public_id", publicId)
      .maybeSingle();
    if (profileError) return reply({ error: "Could not find this GuArKa ID." }, 500, origin);
    if (!profile) return reply({ error: "No user was found with this GuArKa ID." }, 404, origin);

    const { data: credit, error: creditError } = await admin.rpc("admin_credit_user_balance", {
      p_user_id: profile.id,
      p_amount: amount,
      p_description: description,
      p_admin_id: user.id,
      p_request_id: requestId,
    });
    if (creditError) return reply({ error: creditError.message || "Could not credit this balance." }, 400, origin);

    try {
      const bundle = await loadBalanceBundle(profile.id);
      return reply({
        ok: true,
        publicId: profile.public_id,
        credit,
        balance: Number(bundle.wallet.balance),
        currency: bundle.wallet.currency,
        transactions: bundle.transactions,
      }, 200, origin);
    } catch (error) {
      return reply({ error: error instanceof Error ? error.message : "Balance credited but could not reload its history." }, 500, origin);
    }
  }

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
