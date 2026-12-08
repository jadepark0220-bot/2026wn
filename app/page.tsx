"use client";

import { useEffect, useState } from "react";
import { questions } from "@/lib/questions";
import { supabase } from "@/lib/supabase";

type Choice = "A" | "B";
type VoteMap = Record<number, Choice>;
type ResultMap = Record<number, { A: number; B: number }>;

export default function Home() {
  const [step, setStep] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [voterId, setVoterId] = useState("");
  const [results, setResults] = useState<ResultMap>({});
  const [error, setError] = useState("");
  const [currentCounts, setCurrentCounts] = useState<{ A: number; B: number }>({ A: 0, B: 0 });

  useEffect(() => {
    let id = window.localStorage.getItem("our-year-voter-id");
    if (!id) {
      id = window.crypto.randomUUID();
      window.localStorage.setItem("our-year-voter-id", id);
    }
    setVoterId(id);
  }, []);

  const current = questions[step];

  useEffect(() => {
    if (step < 0 || step >= questions.length) return;

    const questionId = questions[step].id;
    let active = true;

    async function fetchCurrentCounts() {
      const { data, error: fetchError } = await supabase
        .from("votes")
        .select("choice")
        .eq("question_id", questionId);

      if (fetchError || !active) return;

      const counts = { A: 0, B: 0 };
      for (const vote of data ?? []) {
        if (vote.choice === "A") counts.A += 1;
        else if (vote.choice === "B") counts.B += 1;
      }
      setCurrentCounts(counts);
    }

    fetchCurrentCounts();

    const channel = supabase
      .channel(`question-votes-${questionId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "votes",
          filter: `question_id=eq.${questionId}`,
        },
        (payload) => {
          const choice = payload.new.choice as Choice;
          if (choice === "A" || choice === "B") {
            setCurrentCounts((previous) => ({
              ...previous,
              [choice]: previous[choice] + 1,
            }));
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [step]);

  async function loadResults() {
    const { data, error: fetchError } = await supabase
      .from("votes")
      .select("question_id, choice");

    if (fetchError) {
      setError("투표 결과를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    const counts: ResultMap = {};
    for (const question of questions) counts[question.id] = { A: 0, B: 0 };
    for (const vote of data ?? []) {
      const questionId = Number(vote.question_id);
      const choice = vote.choice as Choice;
      if (counts[questionId] && (choice === "A" || choice === "B")) {
        counts[questionId][choice] += 1;
      }
    }
    setResults(counts);
  }


  async function choose(choice: Choice) {
    if (!current || busy || !voterId) return;
    setBusy(true);
    setError("");

    const { error: insertError } = await supabase.from("votes").insert({
      question_id: current.id,
      voter_id: voterId,
      choice,
    });

    if (insertError) {
      if (insertError.code === "23505") {
        const { data: existingVote, error: readError } = await supabase
          .from("votes")
          .select("choice")
          .eq("question_id", current.id)
          .eq("voter_id", voterId)
          .maybeSingle();

        if (readError || !existingVote) {
          setError("이미 참여한 투표를 확인하지 못했습니다. 다시 시도해 주세요.");
          setBusy(false);
          return;
        }
      } else {
        setError(`투표 저장 오류: ${insertError.message} (코드: ${insertError.code ?? "없음"})`);
        setBusy(false);
        return;
      }
    }

    if (step === questions.length - 1) {
      await loadResults();
    }
    setStep((value) => value + 1);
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
      <div className="progress"><span style={{width: `${(step/6)*100}%`}} /></div>
      <section className="question-wrap">
        <p className="eyebrow">{current.round}</p>
        <h2>{current.title}</h2><p className="question-sub">{current.subtitle}</p>
        <div className="choice-grid">
          {(["A","B"] as const).map((choice) => {
            const isA = choice === "A";
            const image = isA ? current.aImage : current.bImage;
            const title = isA ? current.a : current.b;
            const sub = isA ? current.aSub : current.bSub;
            return <button className="choice-card" key={choice} disabled={busy || !voterId} onClick={() => choose(choice)}>
              <div className="choice-image" style={{backgroundImage:`url("${image}")`}} />
              <span className="choice-label">{choice}</span>
              <div className="choice-text"><strong>{title}</strong><span>{sub}</span></div>
              <span className="choice-label" style={{left: "auto", right: 16, top: 16, background: "rgba(255,255,255,.94)", color: "#222", padding: "8px 12px", borderRadius: 20, fontWeight: 700}}>{currentCounts[choice]}명</span>
              <span className="choose-arrow">↗</span>
            </button>;
          })}
        </div>
        {error && <p role="alert" style={{color:"#b33",marginTop:18}}>{error}</p>}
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
        <div className="results-heading"><h2>우리들의 선택</h2><span>함께 모인 투표 결과</span></div>
        {error && <p role="alert" style={{color:"#b33"}}>{error}</p>}
        <div className="result-list">
          {questions.map((question) => {
            const count = results[question.id] ?? { A: 0, B: 0 };
            const total = count.A + count.B;
            const aPercent = total ? Math.round((count.A / total) * 100) : 0;
            const bPercent = total ? 100 - aPercent : 0;
            return <div className="result-row" key={question.id}>
              <div className="result-title"><span>{String(question.id).padStart(2,"0")}</span><strong>{question.title}</strong><small>총 {total}명</small></div>
              <div className="result-percent"><span>A · {question.a}</span><b>{aPercent}% ({count.A})</b></div>
              <div className="bar"><span style={{width:`${aPercent}%`}} /></div>
              <div className="result-percent"><span>B · {question.b}</span><b>{bPercent}% ({count.B})</b></div>
              <div className="bar"><span style={{width:`${bPercent}%`,background:"#758477"}} /></div>
            </div>;
          })}
        </div>
        <div className="closing-note"><span>✳</span><p>정답보다 소중한 건 함께한 시간.<br/><b>올 한 해, 정말 수고 많으셨습니다.</b></p></div>
        <button className="restart-button" onClick={() => { setError(""); setStep(-1); }}>처음으로 돌아가기 ↗</button>
      </section>
    </main>
  );
}
