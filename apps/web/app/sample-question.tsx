"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import s from "./landing.module.css";

const questions = [
  "Your queue retries failed jobs three times. What happens if the fourth attempt fails?",
  "How do you keep two workers from picking up the same job?",
  "Your cache cut database reads by 80%. How did you measure that?",
  "When a user types quickly, how do you stop an older result from replacing the latest one?",
  "Your feed loads more posts as you scroll. How does a keyboard user reach the footer?",
  "Why did you split the chart into a separate bundle? How did that affect load time?",
  "You show a new comment before the server responds. What does the user see if it fails?",
  "Why did you choose polling over WebSockets for your live dashboard?",
  "If a customer clicks Pay twice, what keeps you from charging them twice?",
];

export function SampleQuestion() {
  const [index, setIndex] = useState(0);
  const question = questions[index];

  return (
    <section aria-label="Sample interview questions" className={s.sample}>
      <div className={s.questionCard}>
        <p aria-live="polite">{question}</p>
        <div className={s.controls}>
          <small>{index + 1} / {questions.length}</small>
          <button type="button" className={s.primary} aria-label="Next sample question" title="Next question"
            onClick={() => setIndex((index + 1) % questions.length)}>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
