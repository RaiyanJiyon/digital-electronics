import { NextResponse } from "next/server";
import { z } from "zod";
import { isAssistantRequestAllowed } from "@/lib/assistant-rate-limit";

const requestSchema = z.object({
  message: z.string().trim().min(1).max(1000),
});

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not configured");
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

  const prompt = `You are a helpful AI assistant for a digital e-commerce store.
The user asked: "${parsedBody.data.message}"

Help them find, compare, and understand digital products. Keep your response clear and helpful.`;

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 512 },
        }),
        signal: AbortSignal.timeout(15_000),
      }
    );

    if (!response.ok) {
      console.error("Gemini request failed:", response.status);
      return NextResponse.json(
        { error: "Assistant service is unavailable" },
        { status: 502 }
      );
    }

    const result = await response.json();
    const answer = result.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof answer !== "string" || answer.length === 0) {
      console.error("Gemini returned no assistant response");
      return NextResponse.json(
        { error: "Assistant returned an empty response" },
        { status: 502 }
      );
    }

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Gemini request failed:", error);
    return NextResponse.json(
      { error: "Assistant service is unavailable" },
      { status: 502 }
    );
  }
}
