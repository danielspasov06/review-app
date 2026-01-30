import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

type ReviewPayload = {
  reviewDate: string;
  userEmail: string;
  reviewText: string;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_REVIEW_LENGTH = 4000;

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export async function POST(request: Request) {
  let body: ReviewPayload | null = null;

  try {
    body = (await request.json()) as ReviewPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const reviewDateRaw = body?.reviewDate?.trim();
  const userEmailRaw = body?.userEmail?.trim().toLowerCase();
  const reviewTextRaw = body?.reviewText ?? "";
  const reviewText = normalizeText(reviewTextRaw);

  if (!reviewDateRaw || !userEmailRaw || !reviewText) {
    return NextResponse.json(
      { error: "reviewDate, userEmail, and reviewText are required." },
      { status: 400 }
    );
  }

  if (!emailRegex.test(userEmailRaw)) {
    return NextResponse.json({ error: "Invalid userEmail." }, { status: 400 });
  }

  if (reviewText.length > MAX_REVIEW_LENGTH) {
    return NextResponse.json(
      { error: `reviewText must be <= ${MAX_REVIEW_LENGTH} characters.` },
      { status: 400 }
    );
  }

  const parsedDate = new Date(reviewDateRaw);
  if (Number.isNaN(parsedDate.getTime())) {
    return NextResponse.json(
      { error: "reviewDate must be a valid date." },
      { status: 400 }
    );
  }

  const normalizedDate = parsedDate.toISOString().slice(0, 10);
  const webhookUrl = process.env.N8N_WEBHOOK_URL;

  if (!webhookUrl) {
    return NextResponse.json(
      { error: "N8N webhook is not configured." },
      { status: 500 }
    );
  }

  const payload = {
    review_date: normalizedDate,
    user_email: userEmailRaw,
    review_text: reviewText,
    received_at: new Date().toISOString(),
  };

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    return NextResponse.json(
      { error: "Failed to forward review to workflow." },
      { status: 502 }
    );
  }

  revalidatePath("/");

  return NextResponse.json({ ok: true }, { status: 200 });
}
