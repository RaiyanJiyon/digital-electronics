import { NextResponse } from "next/server";
import { z } from "zod";
import { isAssistantRequestAllowed } from "@/lib/assistant-rate-limit";

const requestSchema = z.object({
  message: z.string().trim().min(1).max(1000),
});

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL;
  if (!apiKey || !model) {
    console.error("OpenRouter is not configured");
    return NextResponse.json(
      { error: "Assistant is not configured" },
      { status: 503 }
    );
  }

  const parsedBody = requestSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsedBody.success) {
    return NextResponse.json({ error: "Invalid message" }, { status: 400 });
  }

  try {
    if (!(await isAssistantRequestAllowed(request))) {
      return NextResponse.json(
        { error: "Too many assistant requests. Try again shortly." },
        { status: 429 }
      );
    }
  } catch (error) {
    console.error("Assistant rate limit check failed:", error);
    return NextResponse.json(
      { error: "Assistant service is unavailable" },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          max_tokens: 512,
          messages: [
            {
              role: "system",
              content:
                "You are a helpful shopping assistant for an e-commerce store that sells physical consumer electronics, including smartphones such as iPhones, televisions, computers, cameras, audio equipment, and accessories. Treat requests to buy phones and other hardware as normal shopping requests. Never claim that the store only sells software, gift cards, subscriptions, or other non-physical digital goods. Help customers choose products and direct them to browse the Shop page when useful. Do not invent stock, prices, or product details; if you do not know whether a specific item is available, say so and suggest checking the Shop page.",
            },
            { role: "user", content: parsedBody.data.message },
          ],
        }),
        signal: AbortSignal.timeout(15_000),
      }
    );

    if (!response.ok) {
      console.error("OpenRouter request failed:", response.status);
      return NextResponse.json(
        { error: "Assistant service is unavailable" },
        { status: 502 }
      );
    }

    const result = await response.json();
    const answer = result.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || answer.length === 0) {
      console.error("OpenRouter returned no assistant response");
      return NextResponse.json(
        { error: "Assistant returned an empty response" },
        { status: 502 }
      );
    }

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("OpenRouter request failed:", error);
    return NextResponse.json(
      { error: "Assistant service is unavailable" },
      { status: 502 }
    );
  }
}
