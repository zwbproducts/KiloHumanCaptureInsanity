"use client";

import { useState, useEffect, useRef, useCallback } from "react";

const SYMBOLS = [
  "☠", "⚛", "⌘", "⍟", "⎊", "⏣", "⎈", "⎔", "◉", "◎",
  "⊕", "⊗", "⊘", "⊙", "⊛", "⊜", "⊝", "△", "▽", "◇",
  "☆", "✦", "❖", "⟐", "⟡", "⬡", "⬢", "⎋", "⌬", "⍜",
  "∞", "∮", "∯", "∱", "≀", "≁", "≂", "≃", "≄", "≅",
  "Ψ", "Ω", "Σ", "Φ", "Δ", "λ", "ξ", "π", "ζ", "ω",
];

const LOGIC_OPTIONS = [
  "The sound of purple",
  "42, but only on weekends",
  "A gentle breeze through a mirror",
  "Tuesday tastes like static",
  "Hope is a number between 3 and banana",
  "All of the above (trust me)",
  "None of the above (trust no one)",
  "Yes",
];

const HOPE_ITEMS = [
  { emoji: "😰", label: "DESPAIR", color: "#4a0e4e" },
  { emoji: "😕", label: "CONFUSION", color: "#2e4a0e" },
  { emoji: "🌀", label: "THE VOID", color: "#0e2e4a" },
  { emoji: "💫", label: "NIHILISM", color: "#4a4a0e" },
];

const TUESDAY_ITEMS = [
  { emoji: "📅", label: "Calendar (wrong month)", color: "#3a1a4a" },
  { emoji: "🔮", label: "Crystal Ball (cracked)", color: "#1a3a4a" },
  { emoji: "🗿", label: "Moai (judging you)", color: "#4a3a1a" },
  { emoji: "🃏", label: "Joker Card (wild)", color: "#4a1a3a" },
  { emoji: "⚗️", label: "Potion (expired)", color: "#1a4a3a" },
  { emoji: "🧿", label: "Evil Eye (winking)", color: "#3a4a1a" },
];

const FAIL_MESSAGES = [
  "Your humanity quota has been exceeded. Please reboot your soul.",
  "ERROR 418: You are a teapot. No further appeals.",
  "The captcha has judged you and found you wanting.",
  "Nice try, robot. Your circuitry is showing.",
  "The void gazed back. It was not impressed.",
  "You have failed so hard that failure filed a restraining order.",
  "This captcha is sponsored by your existential dread.",
  "Achievement unlocked: Fail spectacularly at being human.",
  "The captcha consulted the stars. The stars laughed.",
  "Your attempt was so bad it crashed the matrix.",
  "Even a broken clock solves captchas twice a day. You are not a clock.",
  "The captcha has entered therapy because of you.",
  "Plot twist: you were the captcha all along.",
  "The captcha requested a transfer to a different user.",
  "Your failure has been added to the Smithsonian collection.",
];

const TIMER_EXPIRED_MESSAGES = [
  "TIME'S UP! But you can still try... not that it'll help.",
  "The sands of time have spoken: you're too slow.",
  "Time waits for no captcha. Especially not this one.",
  "The clock has given up on you, but we haven't. Yet.",
];

interface SymbolData {
  char: string;
  rotation: number;
  duration: number;
}

function getRandomSymbols(count: number): SymbolData[] {
  const shuffled = [...SYMBOLS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((char) => ({
    char,
    rotation: (Math.random() - 0.5) * 20,
    duration: 0.3 + Math.random() * 0.4,
  }));
}

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function Home() {
  const [failCount, setFailCount] = useState(0);
  const [symbols, setSymbols] = useState<SymbolData[]>(() => getRandomSymbols(8));
  const [logicChoice, setLogicChoice] = useState<string | null>(null);
  const [checkboxChecked, setCheckboxChecked] = useState(false);
  const [checkboxFleeing, setCheckboxFleeing] = useState(false);
  const [checkboxSpinning, setCheckboxSpinning] = useState(false);
  const [checkboxPos, setCheckboxPos] = useState({ x: 0, y: 0 });
  const [hopeSelected, setHopeSelected] = useState<Set<number>>(new Set());
  const [tuesdaySelected, setTuesdaySelected] = useState<Set<number>>(new Set());
  const [timer, setTimer] = useState(3);
  const [timerExpired, setTimerExpired] = useState(false);
  const [timerMessage, setTimerMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [failMessage, setFailMessage] = useState("");
  const [showFailure, setShowFailure] = useState(false);
  const [mouseNearCheckbox, setMouseNearCheckbox] = useState(false);
  const [clickBlockCounter, setClickBlockCounter] = useState(0);

  const checkboxRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const symbolsRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Escalation: symbols change faster and timer gets shorter each failure
  const symbolInterval = Math.max(500, 2000 - failCount * 300);
  const timerDuration = Math.max(1, 3 - failCount * 0.3);
  const fleeChance = Math.min(0.95, 0.4 + failCount * 0.1);
  const blockChance = Math.min(0.8, 0.2 + failCount * 0.1);

  // Symbol rotation
  useEffect(() => {
    symbolsRef.current = setInterval(() => {
      setSymbols(getRandomSymbols(8 + failCount * 2));
    }, symbolInterval);
    return () => {
      if (symbolsRef.current) clearInterval(symbolsRef.current);
    };
  }, [failCount, symbolInterval]);

  // Panic timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 0.1) {
          if (timerRef.current) clearInterval(timerRef.current);
          queueMicrotask(() => {
            setTimerExpired(true);
            setTimerMessage(getRandomItem(TIMER_EXPIRED_MESSAGES));
          });
          return 0;
        }
        return Math.round((prev - 0.1) * 10) / 10;
      });
    }, 100);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [failCount, timerDuration]);

  // Checkbox hover flee logic
  const handleCheckboxHover = useCallback(() => {
    setMouseNearCheckbox(true);
    setCheckboxSpinning(true);
    if (Math.random() < fleeChance) {
      setCheckboxFleeing(true);
      const container = containerRef.current;
      if (container) {
        const maxX = container.offsetWidth - 200;
        const maxY = 60;
        setCheckboxPos({
          x: (Math.random() - 0.5) * maxX,
          y: (Math.random() - 0.5) * maxY,
        });
      }
      setTimeout(() => setCheckboxFleeing(false), 600);
    }
  }, [fleeChance]);

  const handleCheckboxLeave = useCallback(() => {
    setMouseNearCheckbox(false);
    setCheckboxSpinning(false);
  }, []);

  const handleCheckboxClick = useCallback(() => {
    if (Math.random() < blockChance) {
      setClickBlockCounter((c) => c + 1);
      return;
    }
    setCheckboxChecked((c) => !c);
  }, [blockChance]);

  const toggleHope = useCallback((idx: number) => {
    setHopeSelected((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }, []);

  const toggleTuesday = useCallback((idx: number) => {
    setTuesdaySelected((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }, []);

  const handleSubmit = useCallback(() => {
    setIsSubmitting(true);
    setShowFailure(false);

    setTimeout(() => {
      const msg = getRandomItem(FAIL_MESSAGES);
      setFailMessage(msg);
      setShowFailure(true);
      setIsSubmitting(false);
      setFailCount((c) => c + 1);

      // Reset all selections
      setLogicChoice(null);
      setCheckboxChecked(false);
      setHopeSelected(new Set());
      setTuesdaySelected(new Set());
      setCheckboxPos({ x: 0, y: 0 });
      setClickBlockCounter(0);
      setTimer(Math.max(1, 3 - (failCount + 1) * 0.3));
      setTimerExpired(false);
      setTimerMessage("");
    }, 1500 + Math.random() * 1000);
  }, [failCount]);

  return (
    <main className="min-h-screen captcha-container neon-bg scanline relative overflow-hidden">
      {/* Floating neon orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute w-64 h-64 rounded-full bg-fuchsia-500/10 blur-3xl animate-float"
          style={{ top: "10%", left: "5%", animationDelay: "0s" }}
        />
        <div
          className="absolute w-48 h-48 rounded-full bg-lime-500/10 blur-3xl animate-float"
          style={{ top: "60%", right: "10%", animationDelay: "1s" }}
        />
        <div
          className="absolute w-56 h-56 rounded-full bg-yellow-400/10 blur-3xl animate-float"
          style={{ bottom: "20%", left: "40%", animationDelay: "2s" }}
        />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1
            className="text-4xl md:text-5xl font-bold animate-rainbow font-papyrus mb-2"
            style={{ textShadow: "0 0 30px currentColor" }}
          >
            ☠ CAPTCHA OF DOOM ☠
          </h1>
          <p className="text-fuchsia-300 text-sm animate-pulsate font-papyrus">
            Prove you are human. (You can&apos;t.)
          </p>
          <div className="mt-2 text-xs text-neutral-500">
            Attempt #{failCount + 1} • Difficulty:{" "}
            {failCount === 0
              ? "Nightmare"
              : failCount < 3
              ? "ABANDON HOPE"
              : failCount < 5
              ? "BEYOND SALVATION"
              : "COSMIC HORROR"}
          </div>
        </div>

        {/* Marquee warning */}
        <div className="overflow-hidden bg-black/50 border border-fuchsia-500/30 rounded mb-6 py-1">
          <div className="animate-marquee whitespace-nowrap text-fuchsia-400 text-xs font-papyrus">
            ⚠ WARNING: This captcha will judge your soul ⚠ All answers are wrong
            ⚠ Resistance is futile ⚠ Your frustration feeds us ⚠ Have you tried
            turning your existence off and on again ⚠
          </div>
        </div>

        {/* 1. SYMBOL CHALLENGE */}
        <section className="mb-6 border-2 border-fuchsia-500/50 rounded-xl p-5 glow-magenta bg-black/60 animate-border-chaos">
          <h2 className="text-fuchsia-300 text-lg font-papyrus mb-3 flex items-center gap-2">
            <span className="animate-glitch inline-block">👁</span>
            Type these symbols to prove you&apos;re real:
          </h2>
          <div className="flex flex-wrap justify-center gap-3 py-4">
            {symbols.map((s, i) => (
              <span
                key={`${s.char}-${i}`}
                className="text-3xl md:text-4xl animate-wobble inline-block font-papyrus"
                style={{
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: `${s.duration}s`,
                  color: `hsl(${(i * 47 + failCount * 60) % 360}, 100%, 70%)`,
                  textShadow: `0 0 15px hsl(${(i * 47) % 360}, 100%, 50%)`,
                  transform: `rotate(${s.rotation}deg)`,
                }}
              >
                {s.char}
              </span>
            ))}
          </div>
          <input
            type="text"
            placeholder="Type the untypeable..."
            className="w-full bg-black/50 border border-fuchsia-500/30 rounded-lg px-4 py-3 text-fuchsia-200 font-papyrus text-center text-lg placeholder:text-fuchsia-700/50 focus:outline-none focus:border-fuchsia-400 focus:shadow-[0_0_20px_#ff00ff44]"
            readOnly
            onFocus={(e) => e.target.blur()}
          />
          <p className="text-[10px] text-fuchsia-600 mt-1 text-center font-papyrus">
            (This input is read-only. Suffering is the point.)
          </p>
        </section>

        {/* 2. LOGIC PUZZLE */}
        <section className="mb-6 border-2 border-lime-500/50 rounded-xl p-5 glow-green bg-black/60">
          <h2 className="text-lime-300 text-lg font-papyrus mb-1 flex items-center gap-2">
            <span className="animate-float inline-block">🧠</span>
            Philosophy Check:
          </h2>
          <p className="text-lime-200 font-papyrus text-base mb-4 italic animate-pulsate">
            &quot;What is the sound of one hand clapping, if Tuesday had a color and
            hope was a number?&quot;
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {LOGIC_OPTIONS.map((opt, i) => (
              <button
                key={i}
                onClick={() => setLogicChoice(opt)}
                className={`text-left px-4 py-3 rounded-lg border font-papyrus text-sm transition-all duration-200 ${
                  logicChoice === opt
                    ? "border-lime-400 bg-lime-900/40 text-lime-200 shadow-[0_0_15px_#00ff0044]"
                    : "border-lime-800/40 bg-black/30 text-lime-400/70 hover:border-lime-600/60 hover:bg-lime-900/20"
                }`}
              >
                <span className="mr-2 text-lime-500">
                  {String.fromCharCode(65 + i)}.
                </span>
                {opt}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-lime-700 mt-2 text-center font-papyrus">
            Hint: All options are correct. All options are wrong. You are both.
          </p>
        </section>

        {/* 3. RUNNING CHECKBOX */}
        <section
          className="mb-6 border-2 border-yellow-500/50 rounded-xl p-5 glow-yellow bg-black/60 relative overflow-hidden"
          ref={containerRef}
        >
          <h2 className="text-yellow-300 text-lg font-papyrus mb-3 flex items-center gap-2">
            <span className="animate-spin-chaos inline-block">☑️</span>
            Confirm you are not a robot:
          </h2>
          <div className="relative h-24">
            <div
              ref={checkboxRef}
              className={`absolute cursor-pointer select-none transition-all duration-300 ${
                checkboxFleeing ? "animate-flee" : ""
              }`}
              style={{
                transform: `translate(${checkboxPos.x}px, ${checkboxPos.y}px)`,
                left: "calc(50% - 80px)",
                top: "10px",
              }}
              onMouseEnter={handleCheckboxHover}
              onMouseLeave={handleCheckboxLeave}
              onClick={handleCheckboxClick}
            >
              <div
                className={`flex items-center gap-3 px-5 py-3 rounded-lg border-2 font-papyrus ${
                  checkboxChecked
                    ? "border-yellow-400 bg-yellow-900/30"
                    : "border-yellow-700/50 bg-black/40"
                } ${checkboxSpinning ? "animate-spin-chaos" : ""}`}
              >
                <div
                  className={`w-6 h-6 rounded border-2 flex items-center justify-center text-lg ${
                    checkboxChecked
                      ? "border-yellow-400 bg-yellow-500/30"
                      : "border-yellow-600"
                  }`}
                >
                  {checkboxChecked ? "✓" : ""}
                </div>
                <span className="text-yellow-200 text-sm">
                  {checkboxChecked
                    ? "UNDO YOUR EXISTENCE"
                    : "I am definitely human"}
                </span>
              </div>
            </div>
            {clickBlockCounter > 0 && (
              <p className="absolute bottom-0 left-0 right-0 text-center text-[10px] text-yellow-600 font-papyrus">
                Click blocked {clickBlockCounter} time
                {clickBlockCounter > 1 ? "s" : ""}. The checkbox fears you.
              </p>
            )}
            {mouseNearCheckbox && (
              <p className="absolute bottom-0 left-0 right-0 text-center text-[10px] text-yellow-500 font-papyrus animate-pulsate">
                It&apos;s running away from you. Take the hint.
              </p>
            )}
          </div>
        </section>

        {/* 4. SELECT IMAGES OF HOPE */}
        <section className="mb-6 border-2 border-fuchsia-500/50 rounded-xl p-5 glow-magenta bg-black/60">
          <h2 className="text-fuchsia-300 text-lg font-papyrus mb-3 flex items-center gap-2">
            <span className="animate-float inline-block">🖼️</span>
            Select all images of HOPE:
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {HOPE_ITEMS.map((item, i) => (
              <button
                key={i}
                onClick={() => toggleHope(i)}
                className={`relative rounded-xl p-4 text-center border-2 transition-all duration-200 font-papyrus ${
                  hopeSelected.has(i)
                    ? "border-fuchsia-400 bg-fuchsia-900/40 shadow-[0_0_20px_#ff00ff44]"
                    : "border-fuchsia-800/30 bg-black/30 hover:border-fuchsia-600/50"
                }`}
                style={{
                  background: hopeSelected.has(i)
                    ? `linear-gradient(135deg, ${item.color}88, ${item.color}22)`
                    : undefined,
                }}
              >
                <div className="text-4xl mb-2 animate-float" style={{ animationDelay: `${i * 0.3}s` }}>
                  {item.emoji}
                </div>
                <div className="text-fuchsia-300 text-xs">{item.label}</div>
                {hopeSelected.has(i) && (
                  <div className="absolute top-1 right-1 text-fuchsia-400 text-sm">
                    ✓
                  </div>
                )}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-fuchsia-600 mt-2 text-center font-papyrus">
            None of these are hope. That&apos;s the point.
          </p>
        </section>

        {/* 5. SELECT IMAGES OF TUESDAY */}
        <section className="mb-6 border-2 border-cyan-500/50 rounded-xl p-5 bg-black/60"
          style={{ boxShadow: "0 0 15px #00ffff33, 0 0 30px #00ffff11" }}
        >
          <h2 className="text-cyan-300 text-lg font-papyrus mb-3 flex items-center gap-2">
            <span className="animate-float inline-block">🎭</span>
            Select all images of TUESDAY:
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {TUESDAY_ITEMS.map((item, i) => (
              <button
                key={i}
                onClick={() => toggleTuesday(i)}
                className={`relative rounded-xl p-4 text-center border-2 transition-all duration-200 font-papyrus ${
                  tuesdaySelected.has(i)
                    ? "border-cyan-400 bg-cyan-900/40 shadow-[0_0_20px_#00ffff44]"
                    : "border-cyan-800/30 bg-black/30 hover:border-cyan-600/50"
                }`}
                style={{
                  background: tuesdaySelected.has(i)
                    ? `linear-gradient(135deg, ${item.color}88, ${item.color}22)`
                    : undefined,
                }}
              >
                <div className="text-3xl mb-2 animate-float" style={{ animationDelay: `${i * 0.2}s` }}>
                  {item.emoji}
                </div>
                <div className="text-cyan-300 text-[10px]">{item.label}</div>
                {tuesdaySelected.has(i) && (
                  <div className="absolute top-1 right-1 text-cyan-400 text-sm">
                    ✓
                  </div>
                )}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-cyan-600 mt-2 text-center font-papyrus">
            Tuesday does not exist in image form. Or does it? (It doesn&apos;t.)
          </p>
        </section>

        {/* 6. PANIC TIMER */}
        <section className="mb-6 border-2 border-red-500/50 rounded-xl p-5 bg-black/60"
          style={{ boxShadow: "0 0 15px #ff000033, 0 0 30px #ff000011" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-red-300 text-lg font-papyrus flex items-center gap-2">
              <span className={timer <= 1 ? "animate-countdown" : ""}>⏱️</span>
              TIME REMAINING:
            </h2>
            <div
              className={`text-3xl font-bold font-papyrus ${
                timer <= 1
                  ? "text-red-400 animate-countdown"
                  : timer <= 2
                  ? "text-yellow-400"
                  : "text-lime-400"
              }`}
              style={{
                textShadow:
                  timer <= 1
                    ? "0 0 20px #ff0000"
                    : timer <= 2
                    ? "0 0 15px #ffff00"
                    : "0 0 10px #00ff00",
              }}
            >
              {timer.toFixed(1)}s
            </div>
          </div>
          <div className="mt-3 h-2 bg-black/50 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${(timer / Math.max(1, timerDuration)) * 100}%`,
                background:
                  timer <= 1
                    ? "linear-gradient(90deg, #ff0000, #ff4444)"
                    : timer <= 2
                    ? "linear-gradient(90deg, #ffff00, #ff8800)"
                    : "linear-gradient(90deg, #00ff00, #00ff88)",
                boxShadow:
                  timer <= 1
                    ? "0 0 10px #ff0000"
                    : "0 0 5px currentColor",
              }}
            />
          </div>
          {timerExpired && timerMessage && (
            <p className="text-red-400 text-sm font-papyrus mt-2 text-center animate-shake">
              {timerMessage}
            </p>
          )}
        </section>

        {/* 7. SUBMIT BUTTON */}
        <section className="mb-6">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`w-full py-5 rounded-xl text-xl font-bold font-papyrus border-2 transition-all duration-300 ${
              isSubmitting
                ? "border-neutral-600 bg-neutral-900 text-neutral-500 cursor-wait"
                : "border-fuchsia-500 bg-gradient-to-r from-fuchsia-900/60 via-purple-900/60 to-fuchsia-900/60 text-fuchsia-200 hover:from-fuchsia-800/60 hover:via-purple-800/60 hover:to-fuchsia-800/60 hover:shadow-[0_0_30px_#ff00ff44] active:scale-[0.98]"
            }`}
            style={{
              boxShadow: isSubmitting
                ? "none"
                : "0 0 20px #ff00ff33, 0 0 40px #ff00ff11",
            }}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-3">
                <span className="animate-spin-chaos inline-block">⏳</span>
                Verifying your humanity... (we know the truth)
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                🚀 PROVE I&apos;M HUMAN (IMPOSSIBLE EDITION)
              </span>
            )}
          </button>

          {/* Fail counter */}
          {failCount > 0 && (
            <div className="text-center mt-3">
              <span className="text-xs text-neutral-500 font-papyrus">
                Failures: {failCount} • Next attempt will be{" "}
                {failCount < 3 ? "harder" : "a form of psychological warfare"}
              </span>
            </div>
          )}
        </section>

        {/* 8. FAILURE MESSAGE */}
        {showFailure && (
          <section className="mb-8 border-2 border-red-500 rounded-xl p-6 bg-red-950/40 animate-shake">
            <div className="text-center">
              <div className="text-4xl mb-3 animate-glitch">💀</div>
              <h3 className="text-red-400 text-xl font-bold font-papyrus mb-2">
                CAPTCHA FAILED
              </h3>
              <p className="text-red-300 font-papyrus text-sm leading-relaxed">
                {failMessage}
              </p>
              <div className="mt-4 text-[10px] text-red-600 font-papyrus">
                The captcha has been refreshed and made{" "}
                {failCount < 3 ? "slightly more hostile" : "significantly more eldritch"}.
                <br />
                Good luck. You&apos;ll need it.
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="text-center pb-8">
          <p className="text-[10px] text-neutral-600 font-papyrus">
            This captcha is not affiliated with any legitimate security service.
            <br />
            No humans were verified in the making of this experience.
            <br />
            If you somehow pass, please seek professional help.
          </p>
          <div className="mt-2 text-[8px] text-neutral-700">
            Attempt #{failCount + 1} • Symbol interval: {symbolInterval}ms • Timer:{" "}
            {timerDuration.toFixed(1)}s • Flee chance: {(fleeChance * 100).toFixed(0)}%
          </div>
        </footer>
      </div>
    </main>
  );
}
