export const config = { runtime: "edge" };

export default async function handler(req: Request) {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const body = await req.json();
    const { model, messages, max_tokens = 2048, temperature = 0.7 } = body;

    if (!model || !messages) {
      return new Response(
        JSON.stringify({ error: "Missing model or messages" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://rlhf-workbench.vercel.app",
          "X-Title": "RLHF Workbench",
        },
        body: JSON.stringify({ model, messages, max_tokens, temperature }),
      },
    );

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
