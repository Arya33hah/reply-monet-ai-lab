export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/generate" && request.method === "POST") {
      if (!env.GROQ_API_KEY) return json({ error: "GROQ_API_KEY belum disetel di Cloudflare Worker Settings." }, 500);
      let body;
      try { body = await request.json(); } catch { return json({ error: "Request JSON tidak valid." }, 400); }
      const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
      if (!prompt) return json({ error: "Prompt kosong." }, 400);
      if (prompt.length > 12000) return json({ error: "Prompt terlalu panjang (maksimum 12.000 karakter)." }, 413);
      try {
        const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Authorization": `Bearer ${env.GROQ_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: env.GROQ_MODEL || "openai/gpt-oss-120b",
            temperature: 0.35,
            max_tokens: 4096,
            messages: [
              { role: "system", content: "You are REPLY MONET AI LAB, a focused assistant for writing, explaining, debugging, and improving Lua scripts for GTA San Andreas Android MonetLoader. Give useful, technically grounded answers. Do not invent APIs: clearly note uncertain functions and provide verification guidance. Keep scripts readable and include script_name/script_author when appropriate. Do not assist with credential theft, malware, data exfiltration, or attacks against servers or players." },
              { role: "user", content: prompt }
            ]
          })
        });
        const result = await upstream.json().catch(() => ({}));
        if (!upstream.ok) return json({ error: result?.error?.message || `Groq API error (${upstream.status})` }, upstream.status >= 500 ? 502 : upstream.status);
        const output = result?.choices?.[0]?.message?.content?.trim();
        if (!output) return json({ error: "AI tidak mengembalikan teks." }, 502);
        return json({ output });
      } catch (e) { return json({ error: "Gagal menghubungi Groq. Coba lagi." }, 502); }
    }
    return env.ASSETS.fetch(request);
  }
};
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
