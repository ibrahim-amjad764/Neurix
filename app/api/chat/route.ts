import { NextRequest, NextResponse } from "next/server";
import { chatRequestSchema } from "@/lib/validation";
import { getChatCompletion, OpenRouterError } from "@/lib/ai";
import type { ChatErrorResponse, ChatResponse } from "@/types/chat";

// Only POST is implemented. Next.js automatically returns 405 Method Not
// Allowed (with the correct Allow header) for any other HTTP method sent
// to this route, so there is nothing to handle explicitly for that here.

export async function POST(
  req: NextRequest
): Promise<NextResponse<ChatResponse | ChatErrorResponse>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body." },
      { status: 400 }
    );
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  try {
    const content = await getChatCompletion(parsed.data.messages);
    return NextResponse.json({ content }, { status: 200 });
  } catch (err) {
    if (err instanceof OpenRouterError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }

    // Anything unexpected is logged server-side only — the client never
    // sees stack traces or internal error details.
    console.error("Unexpected error in /api/chat:", err);
    return NextResponse.json(
      { error: "Neurix AI couldn't complete your request. Please try again." },
      { status: 500 }
    );
  }
}
