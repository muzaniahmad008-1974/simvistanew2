// Cloudflare Worker (model Workers + Static Assets terpadu).
// Menangani /api/claude sebagai proxy ke Anthropic API, dan menyajikan file statis
// (index.html, dll di folder public/) untuk semua rute lain lewat binding ASSETS.
//
// API key disimpan sebagai Secret di Cloudflare (ANTHROPIC_API_KEY),
// TIDAK PERNAH dikirim atau terlihat oleh peramban pengguna.

const MODEL = "claude-sonnet-4-6";
const MAX_TOKENS = 1000; // dikunci di server agar biaya per permintaan terkendali.
const MAX_INPUT_CHARS = 12000; // batas wajar untuk mencegah penyalahgunaan/permintaan raksasa.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/claude") {
      return handleClaude(request, env);
    }

    // Semua rute lain: sajikan file statis dari folder public/ (index.html, dll).
    return env.ASSETS.fetch(request);
  }
};

async function handleClaude(request, env) {
  if (request.method !== "POST") {
    return json({ error: { message: "Metode tidak diizinkan. Gunakan POST." } }, 405);
  }

  const apiKey = env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return json(
      { error: { message: "ANTHROPIC_API_KEY belum diatur di Cloudflare. Tambahkan di Settings → Variables and Secrets." } },
      500
    );
  }

  let body;
  try {
    body = await request.json();
  } catch (_e) {
    return json({ error: { message: "Body permintaan bukan JSON yang valid." } }, 400);
  }

  const { system, messages } = body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return json({ error: { message: "Field 'messages' wajib diisi." } }, 400);
  }

  const totalChars =
    (typeof system === "string" ? system.length : 0) +
    messages.reduce((n, m) => n + (typeof m.content === "string" ? m.content.length : 0), 0);

  if (totalChars > MAX_INPUT_CHARS) {
    return json({ error: { message: "Permintaan terlalu panjang." } }, 400);
  }

  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: typeof system === "string" ? system : undefined,
        messages
      })
    });

    const data = await upstream.json();
    return json(data, upstream.status);
  } catch (err) {
    return json({ error: { message: "Gagal menghubungi server Anthropic. Coba lagi sesaat lagi." } }, 502);
  }
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}
