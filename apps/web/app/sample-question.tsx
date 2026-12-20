"use client";

import { useState } from "react";
import { ArrowRight, FileCode2, Layers, PanelsTopLeft, Server } from "lucide-react";
import s from "./landing.module.css";

const samples = [
  {
    role: "Backend", Icon: Server,
    questions: [
      ["Your queue retries failed jobs three times. What happens if the fourth attempt fails?", "api/queue.ts"],
      ["How do you keep two workers from picking up the same job?", "api/worker.ts"],
      ["Your cache cut database reads by 80%. How did you measure that?", "README.md"],
    ],
  },
  {
    role: "Frontend", Icon: PanelsTopLeft,
    questions: [
      ["When a user types quickly, how do you stop an older result from replacing the latest one?", "ui/Search.tsx"],
      ["Your feed loads more posts as you scroll. How does a keyboard user reach the footer?", "ui/Feed.tsx"],
      ["Why did you split the chart into a separate bundle? How did that affect load time?", "ui/Chart.tsx"],
    ],
  },
  {
    role: "Full stack", Icon: Layers,
    questions: [
      ["You show a new comment before the server responds. What does the user see if it fails?", "app/comments.tsx"],
      ["Why did you choose polling over WebSockets for your live dashboard?", "app/dashboard.tsx"],
      ["If a customer clicks Pay twice, what keeps you from charging them twice?", "api/checkout.ts"],
    ],
  },
] as const;

export function SampleQuestion() {
  const [sample, setSample] = useState<(typeof samples)[number]>(samples[0]);
  const [index, setIndex] = useState(0);
  const [question, source] = sample.questions[index]!;

  return (
    <section aria-label="Sample interview questions" className={s.sample}>
      <div className={s.glass}>
        <p aria-live="polite">{question}</p>
        <div className={s.controls}>
          <span><FileCode2 size={15} />{source}</span>
          <small>{index + 1} / {sample.questions.length}</small>
          <button type="button" className={s.primary} aria-label="Next sample question" title="Next question"
            onClick={() => setIndex((index + 1) % sample.questions.length)}>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
      <div className={s.roles}>
        {samples.map((item) => (
          <button key={item.role} type="button" aria-pressed={sample === item}
            onClick={() => { setSample(item); setIndex(0); }}>
            <item.Icon size={13} />{item.role}
          </button>
        ))}
      </div>
    </section>
  );
}
