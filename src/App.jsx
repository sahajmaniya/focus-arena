
import React, { useEffect, useMemo, useRef, useState } from "react";

const LS_KEY = "focus_arena_v1";
const DURATIONS = [15, 25, 45];
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const mmss = (s) => {
  const m = String(Math.floor(s / 60)).padStart(2, "0");
  const r = String(s % 60).padStart(2, "0");
  return `${m}:${r}`;
};

export default function App() {
  const accent = "#a855f7";
  const [task, setTask] = useState("Deep work");
  const [mins, setMins] = useState(25);
  const [mode, setMode] = useState("setup");
  const [remaining, setRemaining] = useState(25 * 60);
  const [elapsed, setElapsed] = useState(0);
  const [distr, setDistr] = useState(0);
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);

  const tickRef = useRef(null);
  const lastXPMinuteRef = useRef(0);

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      setXp(s.xp || 0);
      setLevel(s.level || 1);
      setStreak(s.streak || 0);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify({ xp, level, streak }));
  }, [xp, level, streak]);

  useEffect(() => {
    if (mode !== "running") return;
    tickRef.current = setInterval(() => {
      setRemaining((r) => (r > 0 ? r - 1 : 0));
      setElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(tickRef.current);
  }, [mode]);

  useEffect(() => {
    const completedMinutes = Math.floor(elapsed / 60);
    const delta = completedMinutes - lastXPMinuteRef.current;
    if (delta > 0) {
      lastXPMinuteRef.current = completedMinutes;
      setXp((x) => x + delta);
    }
  }, [elapsed]);

  useEffect(() => {
    setLevel(Math.floor(xp / 100) + 1);
  }, [xp]);

  useEffect(() => {
    if (remaining === 0 && mode === "running") {
      setMode("done");
      setStreak((s) => s + 1);
    }
  }, [remaining]);

  const total = mins * 60;
  const progress = clamp(elapsed / total, 0, 1);
  const r = 80;
  const c = 2 * Math.PI * r;
  const dash = c * (1 - progress);
  const score = Math.max(0, Math.floor(elapsed / 60) * 10 - distr * 15);

  return (
    <div className="min-h-screen text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-extrabold mb-6 text-fuchsia-400">Focus Arena</h1>

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 w-full max-w-md">
        <input
          value={task}
          onChange={(e) => setTask(e.target.value)}
          className="w-full mb-4 px-3 py-2 rounded-xl bg-black/30 border border-white/10"
        />

        <div className="flex gap-2 mb-6">
          {DURATIONS.map((m) => (
            <button
              key={m}
              onClick={() => { setMins(m); setRemaining(m * 60); setElapsed(0);}}
              className={`flex-1 py-2 rounded-xl border ${
                mins === m ? "bg-fuchsia-500/20 border-fuchsia-400" : "border-white/10"
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        <div className="flex flex-col items-center">
          <svg width="200" height="200" className="-rotate-90 mb-4">
            <circle cx="100" cy="100" r={r} stroke="rgba(255,255,255,.1)" strokeWidth="12" fill="transparent"/>
            <circle
              cx="100"
              cy="100"
              r={r}
              stroke={accent}
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={c}
              strokeDashoffset={dash}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>

          <div className="text-5xl font-extrabold mb-4">{mmss(remaining)}</div>

          {mode === "setup" && <button onClick={() => setMode("running")} className="btn">Start</button>}
          {mode === "running" && <button onClick={() => setMode("paused")} className="btn">Pause</button>}
          {mode === "paused" && <button onClick={() => setMode("running")} className="btn">Resume</button>}
          {mode === "done" && <button onClick={() => {setMode("setup"); setElapsed(0); setRemaining(mins*60);}} className="btn">Restart</button>}

          <button onClick={() => setDistr(d => d+1)} className="mt-3 text-sm text-red-400">
            I got distracted ({distr})
          </button>
        </div>

        {mode === "done" && (
          <div className="mt-6 border-t border-white/10 pt-4 text-sm">
            <p>Score: {score}</p>
            <p>XP Earned: +{Math.floor(elapsed / 60)}</p>
            <p>Level: {level}</p>
            <p>Streak: 🔥 {streak}</p>
          </div>
        )}
      </div>
    </div>
  );
}
