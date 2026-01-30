import ReviewForm from "@/components/review-form";
import { getSupabaseClient } from "@/lib/supabase";

type Review = {
  id: string;
  created_at: string;
  review_date: string;
  user_email: string;
  review_text: string;
  sentiment_score: number | null;
  sentiment_label: string | null;
};

type Summary = {
  id: number;
  updated_at: string;
  overall_score: number;
  sentiment_label: string;
  total_reviews: number;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function describeSentiment(label?: string, score?: number) {
  if (!label) {
    return "Awaiting enough feedback to calculate sentiment.";
  }

  const normalized = label.toLowerCase();
  if (normalized.includes("positive")) {
    return "Customers are broadly satisfied and highlighting wins.";
  }
  if (normalized.includes("neutral")) {
    return "Feedback is balanced with no strong lean yet.";
  }
  if (normalized.includes("negative")) {
    return "Recent feedback shows pain points that need attention.";
  }
  if (typeof score === "number") {
    return "Sentiment is trending with the latest signals.";
  }

  return "Sentiment overview reflects the latest customer voice.";
}

export default async function Home() {
  const supabase = getSupabaseClient();

  if (!supabase) {
    return (
      <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-12 sm:px-10">
        <header className="flex flex-col gap-3">
          <p className="text-xs uppercase tracking-[0.3em] text-[#9a6b55]">
            Review app
          </p>
          <h1 className="text-4xl font-semibold text-[#1b1b1b] sm:text-5xl">
            Sentiment dashboard is almost ready.
          </h1>
          <p className="max-w-2xl text-lg text-[#4b4b4b]">
            Configure <span className="font-semibold">NEXT_PUBLIC_SUPABASE_URL</span>{" "}
            and <span className="font-semibold">NEXT_PUBLIC_SUPABASE_ANON_KEY</span>{" "}
            to load live data.
          </p>
        </header>
      </main>
    );
  }

  const [{ data: summary }, { data: reviews }] = await Promise.all([
    supabase.from("sentiment_summary").select("*").eq("id", 1).single(),
    supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const sentiment = summary as Summary | null;
  const reviewList = (reviews as Review[]) ?? [];

  return (
    <div className="relative overflow-hidden">
      <div className="absolute -left-24 top-16 h-64 w-64 rounded-full bg-[#f7d6b4] blur-3xl opacity-70" />
      <div className="absolute -right-32 top-40 h-72 w-72 rounded-full bg-[#c8e3ee] blur-3xl opacity-70" />
      <main className="relative mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-6 py-12 sm:px-10">
        <header className="flex flex-col gap-4">
          <p className="text-xs uppercase tracking-[0.3em] text-[#9a6b55]">
            Review app
          </p>
          <h1 className="text-4xl font-semibold text-[#1b1b1b] sm:text-6xl">
            Customer sentiment at a glance.
          </h1>
          <p className="max-w-2xl text-lg text-[#4b4b4b]">
            Every new review feeds the sentiment score and updates the story
            your customers are telling.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-3xl border border-white/70 bg-white/70 p-8 shadow-[0_20px_60px_-45px_rgba(21,25,29,0.45)] backdrop-blur">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-[#9a6b55]">
                    Overall sentiment
                  </p>
                  <p className="text-sm text-[#4b4b4b]">
                    Updated{" "}
                    {sentiment?.updated_at
                      ? dateFormatter.format(new Date(sentiment.updated_at))
                      : "just now"}
                  </p>
                </div>
                <div className="rounded-full bg-[#1b1b1b] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[#f6f0e6]">
                  {sentiment?.sentiment_label ?? "No data"}
                </div>
              </div>
              <div className="flex flex-wrap items-end gap-6">
                <p className="font-display text-6xl text-[#1b1b1b] sm:text-7xl">
                  {sentiment ? sentiment.overall_score.toFixed(2) : "0.00"}
                </p>
                <div className="rounded-2xl bg-[#f0f4f7] px-5 py-3 text-sm text-[#32535b]">
                  {describeSentiment(sentiment?.sentiment_label, sentiment?.overall_score)}
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-[#4b4b4b]">
                <div className="rounded-full border border-[#e9ded2] bg-[#fbf7f1] px-4 py-2">
                  {sentiment?.total_reviews ?? 0} total reviews
                </div>
                <div className="rounded-full border border-[#e9ded2] bg-[#fbf7f1] px-4 py-2">
                  Latest reviews appear first
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-[#f0e7dc] bg-[#fffaf4] p-8 shadow-[0_20px_60px_-50px_rgba(21,25,29,0.4)]">
            <h2 className="font-display text-2xl text-[#1b1b1b]">
              What customers say
            </h2>
            <p className="mt-3 text-sm text-[#5a4b41]">
              The feed below updates as soon as the workflow processes a new
              review.
            </p>
            <div className="mt-6 grid gap-4 text-sm text-[#5a4b41]">
              <div className="rounded-2xl bg-white/70 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-[#a3735c]">
                  Tip
                </p>
                <p className="mt-2">
                  Pipe reviews into the API endpoint and the dashboard will
                  reflect the updated sentiment on reload.
                </p>
              </div>
              <div className="rounded-2xl bg-white/70 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-[#a3735c]">
                  Data
                </p>
                <p className="mt-2">
                  The workflow will update the overall score once sentiment is
                  calculated in n8n.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6">
          <ReviewForm />
        </section>

        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl text-[#1b1b1b]">
              Latest reviews
            </h2>
            <span className="text-xs uppercase tracking-[0.3em] text-[#9a6b55]">
              {reviewList.length} entries
            </span>
          </div>
          <div className="grid gap-4">
            {reviewList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#e6d8cb] bg-white/60 p-8 text-sm text-[#5a4b41]">
                Reviews will appear here as soon as the workflow writes them to
                Supabase.
              </div>
            ) : (
              reviewList.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-[#efe4d7] bg-white/80 p-6 shadow-[0_12px_40px_-30px_rgba(21,25,29,0.5)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-[#9a6b55]">
                        {dateFormatter.format(new Date(review.review_date))}
                      </p>
                      <p className="text-sm text-[#5a4b41]">
                        {review.user_email}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {review.sentiment_label ? (
                        <span className="rounded-full bg-[#1b1b1b] px-3 py-1 text-xs uppercase tracking-[0.3em] text-[#f6f0e6]">
                          {review.sentiment_label}
                        </span>
                      ) : null}
                      {typeof review.sentiment_score === "number" ? (
                        <span className="rounded-full border border-[#e9ded2] bg-[#fbf7f1] px-3 py-1 text-xs text-[#5a4b41]">
                          Score {review.sentiment_score.toFixed(2)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <p className="mt-4 text-base text-[#2b2b2b]">
                    {review.review_text}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
