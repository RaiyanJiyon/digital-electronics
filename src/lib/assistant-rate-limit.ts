import { createHmac } from "node:crypto";
import { connectToDB } from "@/lib/connectDB";
import { ApiRateLimit } from "@/models/api-rate-limit.model";

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 10;

export async function isAssistantRequestAllowed(request: Request) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET is required for rate limiting");

  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = request.headers.get("x-real-ip") ?? forwardedIp ?? "unknown";
  const window = Math.floor(Date.now() / WINDOW_MS);
  const ipHash = createHmac("sha256", secret).update(ip).digest("hex");
  const key = `${ipHash}:${window}`;

  await connectToDB();
  const counter = await ApiRateLimit.findByIdAndUpdate(
    key,
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date((window + 2) * WINDOW_MS) },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();

  return (counter?.count ?? 0) <= MAX_REQUESTS_PER_WINDOW;
}
