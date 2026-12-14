/*
 * OneDreamEach — Dream Chain stats (read-only, additive)
 *
 * GET /api/chain-stats?number=18
 *   -> { number, direct, chain }
 *
 * direct = how many dreams were claimed through THIS dream's invite link
 * chain  = how many dreams belong to the same chain overall
 *
 * Uses the same Dreams columns the checkout/webhook already write
 * (referred_by_dream_id, chain_root_id). It exposes counts only.
 */

const ONE_MILLION = 1000000;

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      "content-type": "application/json; charset=UTF-8",
      "cache-control": status && status >= 400
        ? "no-store"
        : "public, max-age=30, s-maxage=60",
      "x-content-type-options": "nosniff"
    }
  });
}

export async function handleChainStats(request, env) {
  try {
    const url = new URL(request.url);
    const number = Number(url.searchParams.get("number"));

    if (!Number.isInteger(number) || number < 1 || number > ONE_MILLION) {
      return json({ error: "Invalid dream number" }, 400);
    }

    const base = env.SUPABASE_URL;
    const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY;

    if (!base || !key) {
      return json({ error: "Stats unavailable" }, 500);
    }

    const headers = { apikey: key, Authorization: "Bearer " + key };

    const own = await fetch(
      base + "/rest/v1/Dreams?select=id,chain_root_id&dream_number=eq." + number + "&limit=1",
      { headers: headers }
    );

    if (!own.ok) return json({ error: "Stats unavailable" }, 502);

    const rows = await own.json();
    if (!Array.isArray(rows) || !rows.length) {
      return json({ error: "Dream not found" }, 404);
    }

    const dream = rows[0];

    async function count(filter) {
      const r = await fetch(
        base + "/rest/v1/Dreams?select=id&" + filter + "&limit=1",
        { headers: Object.assign({ Prefer: "count=exact" }, headers) }
      );
      if (!r.ok) return 0;
      const range = r.headers.get("content-range") || "";
      const total = Number(range.split("/")[1]);
      return Number.isFinite(total) ? total : 0;
    }

    const root = dream.chain_root_id || dream.id;

    const results = await Promise.all([
      count("referred_by_dream_id=eq." + encodeURIComponent(dream.id)),
      count("chain_root_id=eq." + encodeURIComponent(root))
    ]);

    return json({ number: number, direct: results[0], chain: results[1] }, 200);
  } catch (error) {
    console.error("CHAIN STATS ERROR:", error);
    return json({ error: "Stats unavailable" }, 500);
  }
}
