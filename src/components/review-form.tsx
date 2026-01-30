"use client";

import { useState } from "react";

type FormState = "idle" | "submitting" | "success" | "error";

const today = () => new Date().toISOString().slice(0, 10);

export default function ReviewForm() {
  const [formState, setFormState] = useState<FormState>("idle");
  const [message, setMessage] = useState<string>("");
  const [reviewDate, setReviewDate] = useState<string>(today());
  const [userEmail, setUserEmail] = useState<string>("");
  const [reviewText, setReviewText] = useState<string>("");

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormState("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewDate,
          userEmail,
          reviewText,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setFormState("error");
        setMessage(payload?.error ?? "Submission failed. Try again.");
        return;
      }

      setFormState("success");
      setMessage("Thanks! Your review has been sent.");
      setReviewText("");
    } catch {
      setFormState("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-[#efe4d7] bg-white/80 p-8 shadow-[0_18px_50px_-35px_rgba(21,25,29,0.5)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#9a6b55]">
            Add a review
          </p>
          <h3 className="font-display text-2xl text-[#1b1b1b]">
            Share your experience
          </h3>
        </div>
        <span className="rounded-full border border-[#e9ded2] bg-[#fbf7f1] px-3 py-1 text-xs text-[#5a4b41]">
          {formState === "submitting" ? "Sending..." : "Live on submit"}
        </span>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-[180px_1fr]">
        <label className="text-sm text-[#5a4b41]">
          Review date
          <input
            type="date"
            className="mt-2 w-full rounded-xl border border-[#e6d8cb] bg-white px-4 py-2 text-sm text-[#1b1b1b]"
            value={reviewDate}
            onChange={(event) => setReviewDate(event.target.value)}
            required
          />
        </label>
        <label className="text-sm text-[#5a4b41]">
          Email
          <input
            type="email"
            className="mt-2 w-full rounded-xl border border-[#e6d8cb] bg-white px-4 py-2 text-sm text-[#1b1b1b]"
            value={userEmail}
            onChange={(event) => setUserEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>
      </div>

      <label className="mt-4 block text-sm text-[#5a4b41]">
        Review
        <textarea
          className="mt-2 min-h-[140px] w-full resize-none rounded-2xl border border-[#e6d8cb] bg-white px-4 py-3 text-sm text-[#1b1b1b]"
          value={reviewText}
          onChange={(event) => setReviewText(event.target.value)}
          placeholder="Tell us what worked, what surprised you, and what could improve."
          required
        />
      </label>

      {message ? (
        <p
          className={`mt-4 text-sm ${
            formState === "error" ? "text-[#a5442a]" : "text-[#19535f]"
          }`}
        >
          {message}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={formState === "submitting"}
          className="rounded-full bg-[#1b1b1b] px-6 py-3 text-sm uppercase tracking-[0.3em] text-[#f6f0e6] transition hover:bg-[#2b2b2b] disabled:opacity-60"
        >
          Send review
        </button>
        <p className="text-xs text-[#5a4b41]">
          This sends your review to the workflow for sentiment analysis.
        </p>
      </div>
    </form>
  );
}
