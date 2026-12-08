"use client";

import { useState } from "react";
import { questions } from "@/lib/questions";

type VoteMap = Record<number, "A" | "B">;

export default function Home() {
  const [step, setStep] = useState(-1);
  const [votes, setVotes] = useState<VoteMap>({});
  const [busy, setBusy] = useState(false);

  const current = questions[step];

  async function choose(choice: "A" | "B") {
    if (!current || busy) return;
    setBusy(true);
    setVotes(v => ({ ...v, [current.id]: choice }));
    window.setTimeout(() => setStep(s => s + 1), 260);
    setBusy(false);
  }

  if (step === -1) return (
    <main className="landing">
      <div className="landing-photo" />
      <nav className="topbar"><span className="brand">OUR YEAR, OUR STORY</span><span className="top-tag">2026 STAFF MOMENTS</span></nav>
      <section className="hero">
        <p className="eyebrow">A LITTLE GAME, A LOT OF MEMORIES</p>
        <h1>우리들의<br/><em>밸런스 게임</em></h1>
        <p className="hero-copy">함께 웃고, 공감하고,<br/>올 한 해를 돌아보는 여섯 가지 질문</p>
        <button className="primary start" onClick={() => setStep(0)}>게임 시작하기 <span>↗</span></button>
        <div className="hero-foot"><span>6 QUESTIONS</span><span>NO RIGHT ANSWER, JUST YOUR CHOICE</span></div>
      </section>
    </main>
  );

  if (step < questions.length) return (
    <main className="game-shell">
      <header className="game-header">
        <a className="brand dark" href="/">OUR YEAR, OUR STORY</a>
        <span className="counter">{String(step + 1).padStart(2,"0")} <i>/ 06</i></span>
      </header>
      <div className="progress"><span style={{width: `${((step)/6)*100}%`}} /></div>
      <section className="question-wrap">
        <p className="eyebrow">{current.round}</p>
        <h2>{current.title}</h2><p className="question-sub">{current.subtitle}</p>
        <div className="choice-grid">
          {(["A","B"] as const).map((choice) => {
            const isA = choice === "A";
            const image = isA ? current.aImage : current.bImage;
            const title = isA ? current.a : current.b;
            const sub = isA ? current.aSub : current.bSub;
            return <button className="choice-card" key={choice} disabled={busy} onClick={() => choose(choice)}>
              <div className="choice-image" style={{backgroundImage:`url("${image}")`}} />
              <span className="choice-label">{choice}</span>
              <div className="choice-text"><strong>{title}</strong><span>{sub}</span></div>
              <span className="choose-arrow">↗</span>
            </button>;
          })}
        </div>
        <div className="question-foot"><span>ONE QUESTION AT A TIME</span><span>직감으로 선택해 보세요</span></div>
      </section>
    </main>
  );

  return (
    <main className="finish-shell">
      <header className="game-header"><a className="brand dark" href="/">OUR YEAR, OUR STORY</a><span className="top-tag">THANK YOU, TEAM</span></header>
      <section className="finish-hero">
        <div className="finish-photo" />
        <div className="finish-copy"><p className="eyebrow">A YEAR MADE BETTER TOGETHER</p><h1>올해,<br/><em>당신 덕분에!</em></h1><p>각자의 자리에서 애쓴 우리 모두에게<br/>따뜻한 박수를 보냅니다.</p></div>
      </section>
      <section className="results-section">
        <div className="closing-note"><span>✳</span><p>정답보다 소중한 건 함께한 시간.<br/><b>올 한 해, 정말 수고 많으셨습니다.</b></p></div>
        <button className="restart-button" onClick={() => { setVotes({}); setStep(-1); }}>처음으로 돌아가기 ↗</button>
      </section>
    </main>
  );
}
