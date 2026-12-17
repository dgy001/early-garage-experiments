import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FOLLOW_UP_SIGNALS, PRIMARY_SIGNALS } from "./App";
import "./minimal.css";

const STAGE = { width: 1800, height: 1900 };
const ROOT = { x: 900, y: 300 };
const FALLBACK = "我不知道什么样的设计会打动我。";
const PRIMARY_POINTS = [
  { x: 430, y: 600 },
  { x: 730, y: 680 },
  { x: 1070, y: 680 },
  { x: 1370, y: 600 },
];
const CHILD_OFFSETS = [
  { x: -420, y: 360 },
  { x: -145, y: 470 },
  { x: 145, y: 470 },
  { x: 420, y: 360 },
];

function useViewport() {
  const [size, setSize] = useState(() => ({
    width: typeof window === "undefined" ? 1440 : window.innerWidth,
    height: typeof window === "undefined" ? 900 : window.innerHeight,
  }));

  useEffect(() => {
    const update = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return size;
}

function curve(start, end, direction = 1) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const pull = Math.min(170, Math.abs(dx) * 0.22 + 40) * direction;
  return `M ${start.x} ${start.y} C ${start.x + dx * 0.18 + pull} ${start.y + dy * 0.32}, ${end.x - dx * 0.2 - pull} ${end.y - dy * 0.26}, ${end.x} ${end.y}`;
}

function Branch({ start, end, visible, selected, dimmed, delay, reduced, direction }) {
  const d = curve(start, end, direction);
  return (
    <g>
      <motion.path
        d={d}
        className={`minimal-branch${dimmed ? " is-dimmed" : ""}`}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: visible ? 1 : 0, opacity: visible ? (dimmed ? 0.11 : 0.68) : 0 }}
        transition={{ duration: reduced ? 0.01 : 1.18, delay, ease: [0.22, 0.7, 0.16, 1] }}
      />
      {selected && (
        <>
          <motion.path
            d={d}
            className="minimal-branch minimal-branch--gold minimal-branch--glow"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.5 }}
            transition={{ duration: reduced ? 0.01 : 1.25, ease: [0.22, 0.7, 0.16, 1] }}
          />
          <motion.path
            d={d}
            className="minimal-branch minimal-branch--gold"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduced ? 0.01 : 1.25, ease: [0.22, 0.7, 0.16, 1] }}
          />
        </>
      )}
    </g>
  );
}

function Choice({ signal, index, point, visible, selected, dimmed, enabled, onChoose, reduced }) {
  return (
    <motion.button
      type="button"
      className={`minimal-choice${selected ? " is-selected" : ""}${dimmed ? " is-dimmed" : ""}`}
      style={{ left: point.x, top: point.y, x: "-50%", y: "-50%" }}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: visible ? (dimmed ? 0.16 : 1) : 0, scale: visible ? 1 : 0.96 }}
      transition={{ duration: reduced ? 0.01 : 0.72, delay: visible ? 0.32 + index * 0.1 : 0 }}
      disabled={!enabled}
      onClick={() => enabled && onChoose(signal)}
    >
      <i className="minimal-choice-mark" aria-hidden="true" />
      <span className="minimal-choice-frame">
        <small>0{index + 1}</small>
        <strong>{signal.title}</strong>
        <span>{signal.detail}</span>
      </span>
    </motion.button>
  );
}

export default function MinimalApp() {
  const reduced = useReducedMotion();
  const viewport = useViewport();
  const timers = useRef([]);
  const [phase, setPhase] = useState("surface");
  const [query, setQuery] = useState("");
  const [primaryId, setPrimaryId] = useState(null);
  const [secondaryId, setSecondaryId] = useState(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const chosenPrimary = PRIMARY_SIGNALS.find((item) => item.id === primaryId);
  const primaryIndex = PRIMARY_SIGNALS.findIndex((item) => item.id === primaryId);
  const primaryPoint = primaryIndex >= 0 ? PRIMARY_POINTS[primaryIndex] : null;
  const childSignals = primaryId ? FOLLOW_UP_SIGNALS[primaryId] : [];
  const childPoints = useMemo(() => {
    if (!primaryPoint) return [];
    return CHILD_OFFSETS.map((offset) => ({ x: primaryPoint.x + offset.x, y: primaryPoint.y + offset.y }));
  }, [primaryPoint?.x, primaryPoint?.y]);
  const secondaryIndex = childSignals.findIndex((item) => item.id === secondaryId);
  const chosenSecondary = secondaryIndex >= 0 ? childSignals[secondaryIndex] : null;
  const secondaryPoint = secondaryIndex >= 0 ? childPoints[secondaryIndex] : null;

  const worldVisible = phase !== "surface";
  const primaryVisible = ["primary", "primaryTravel", "secondary", "secondaryTravel", "resolved"].includes(phase);
  const childrenVisible = ["secondary", "secondaryTravel", "resolved"].includes(phase);
  const resultVisible = phase === "resolved";
  const entering = phase === "entering";
  const focus = secondaryPoint || primaryPoint || ROOT;
  const focusY = secondaryPoint ? viewport.height * 0.39 : primaryPoint ? viewport.height * 0.2 : entering ? viewport.height * 0.543 : viewport.height * 0.22;
  const entryWidth = viewport.width * (viewport.width <= 760 ? 0.88 : 0.86);
  const shellWidth = viewport.width * 1.08;
  const shellHeight = viewport.height * 1.08;
  const camera = {
    x: shellWidth / 2 - focus.x,
    y: focusY + (shellHeight - viewport.height) / 2 - focus.y,
  };

  const schedule = (callback, delay) => {
    const timer = window.setTimeout(callback, reduced ? 20 : delay);
    timers.current.push(timer);
  };

  const enter = (event) => {
    event?.preventDefault?.();
    if (phase !== "surface") return;
    if (!query.trim()) setQuery(FALLBACK);
    setPhase("entering");
    schedule(() => setPhase("primary"), 1760);
  };

  const choosePrimary = (signal) => {
    setPrimaryId(signal.id);
    setPhase("primaryTravel");
    schedule(() => setPhase("secondary"), 1320);
  };

  const chooseSecondary = (signal) => {
    setSecondaryId(signal.id);
    setPhase("secondaryTravel");
    schedule(() => setPhase("resolved"), 1320);
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase("surface");
    setPrimaryId(null);
    setSecondaryId(null);
  };

  return (
    <main className={`minimal-app phase-${phase}`}>
      <motion.header
        className="minimal-header"
        animate={{ color: worldVisible ? "rgba(244,241,232,.68)" : "rgba(18,18,15,.62)" }}
      >
        <span>DEEP SIGNAL</span>
        <b>深层信号</b>
        {worldVisible && phase !== "entering" && (
          <button type="button" onClick={reset}>返回</button>
        )}
      </motion.header>

      <section className={`minimal-surface${phase === "entering" ? " is-leaving" : ""}`} aria-hidden={worldVisible}>
        <motion.div
          className="minimal-intro"
          style={{ x: "-50%" }}
          animate={{ opacity: phase === "surface" ? 1 : 0, y: phase === "surface" ? 0 : -12 }}
        >
          <small>在问题形成以前</small>
          <h1>先说一点你感受到的。</h1>
          <p>它还不必是一个问题。</p>
        </motion.div>
      </section>

      <motion.section
        className="minimal-world"
        style={{ left: "50%", x: "-50%", y: "-50%" }}
        aria-label="问题探索空间"
        animate={phase === "surface" ? {
          top: "54.3%",
          width: entryWidth,
          height: 74,
          borderRadius: 24,
          backgroundColor: "#e6e5e0",
          borderColor: "rgba(17,17,15,.09)",
          boxShadow: "0 24px 70px rgba(22,22,18,.08), inset 0 1px rgba(255,255,255,.74)",
        } : entering ? {
          top: ["54.3%", "52%", "50%"],
          width: [entryWidth, viewport.width * 0.94, shellWidth],
          height: [74, viewport.height * 0.68, shellHeight],
          borderRadius: [24, 42, 68],
          backgroundColor: ["#e6e5e0", "#77736b", "#151513"],
          borderColor: ["rgba(17,17,15,.09)", "rgba(245,241,230,.22)", "rgba(245,241,230,.04)"],
          boxShadow: [
            "0 24px 70px rgba(22,22,18,.08), inset 0 1px rgba(255,255,255,.74)",
            "0 36px 110px rgba(22,22,18,.18), inset 0 1px rgba(255,255,255,.2)",
            "0 0 0 rgba(0,0,0,0), inset 0 1px rgba(255,255,255,.04)",
          ],
        } : {
          top: "50%",
          width: shellWidth,
          height: shellHeight,
          borderRadius: 68,
          backgroundColor: "#151513",
          borderColor: "rgba(245,241,230,.04)",
          boxShadow: "0 0 0 rgba(0,0,0,0), inset 0 1px rgba(255,255,255,.04)",
        }}
        transition={entering
          ? { duration: reduced ? 0.01 : 1.72, times: [0, 0.48, 1], ease: [0.68, 0, 0.16, 1] }
          : { duration: reduced ? 0.01 : phase === "surface" ? 0.82 : 0.38, ease: [0.2, 0.76, 0.16, 1] }}
      >
        <motion.form
          className="minimal-entry"
          style={{ pointerEvents: phase === "surface" ? "auto" : "none" }}
          onSubmit={enter}
          animate={{ opacity: phase === "surface" ? 1 : entering ? [1, 0.72, 0] : 0 }}
          transition={{ duration: reduced ? 0.01 : entering ? 0.72 : 0.24, times: entering ? [0, 0.44, 1] : undefined }}
        >
          <textarea
            aria-label="输入尚未成形的问题"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={FALLBACK}
            rows={1}
            disabled={phase !== "surface"}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                enter(event);
              }
            }}
          />
          <button type="submit" aria-label="进入深层信号" disabled={phase !== "surface"}>进入 <span>↓</span></button>
        </motion.form>

        <motion.div
          className="minimal-world-content"
          animate={{ opacity: phase === "surface" ? 0 : entering ? [0, 0, 1] : 1 }}
          transition={{ duration: reduced ? 0.01 : entering ? 1.48 : 0.3, times: entering ? [0, 0.46, 1] : undefined }}
        >
          <motion.div
            className="minimal-camera"
            animate={{ x: camera.x, y: camera.y }}
            transition={{ duration: reduced ? 0.01 : primaryId || secondaryId ? 1.32 : 1.1, ease: [0.18, 0.78, 0.14, 1] }}
          >
            <svg className="minimal-network" viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} aria-hidden="true">
              {PRIMARY_SIGNALS.map((signal, index) => (
                <Branch
                  key={signal.id}
                  start={ROOT}
                  end={PRIMARY_POINTS[index]}
                  visible={primaryVisible}
                  selected={primaryId === signal.id}
                  dimmed={Boolean(primaryId) && primaryId !== signal.id}
                  delay={index * 0.08}
                  reduced={reduced}
                  direction={index < 2 ? -1 : 1}
                />
              ))}
              {chosenPrimary && childSignals.map((signal, index) => (
                <Branch
                  key={signal.id}
                  start={primaryPoint}
                  end={childPoints[index]}
                  visible={childrenVisible}
                  selected={secondaryId === signal.id}
                  dimmed={Boolean(secondaryId) && secondaryId !== signal.id}
                  delay={index * 0.08}
                  reduced={reduced}
                  direction={index < 2 ? -1 : 1}
                />
              ))}
            </svg>

            <motion.div
              className="minimal-root"
              style={{ left: ROOT.x, top: ROOT.y, x: "-50%", y: "-50%" }}
              animate={{ opacity: worldVisible && !primaryId ? 1 : primaryId ? 0.18 : 0 }}
            >
              <small>你从这里进入</small>
              <p>{query || FALLBACK}</p>
              <i aria-hidden="true" />
            </motion.div>

            {PRIMARY_SIGNALS.map((signal, index) => (
              <Choice
              key={signal.id}
              signal={signal}
              index={index}
              point={PRIMARY_POINTS[index]}
              visible={primaryVisible && !(childrenVisible && primaryId === signal.id)}
              selected={primaryId === signal.id}
              dimmed={Boolean(primaryId) && primaryId !== signal.id}
              enabled={phase === "primary"}
              onChoose={choosePrimary}
              reduced={reduced}
              />
            ))}

            {chosenPrimary && (
              <motion.div
              className="minimal-arrival"
              style={{ left: primaryPoint.x, top: primaryPoint.y, x: "-50%", y: "-50%" }}
              animate={{ opacity: childrenVisible ? 1 : 0 }}
            >
              <i aria-hidden="true" />
              <small>你刚才选择了</small>
              <h2>{chosenPrimary.title}</h2>
              <p>{chosenPrimary.result}</p>
              </motion.div>
            )}

            {chosenPrimary && childSignals.map((signal, index) => (
              <Choice
              key={signal.id}
              signal={signal}
              index={index}
              point={childPoints[index]}
              visible={childrenVisible && !(resultVisible && secondaryId === signal.id)}
              selected={secondaryId === signal.id}
              dimmed={Boolean(secondaryId) && secondaryId !== signal.id}
              enabled={phase === "secondary"}
              onChoose={chooseSecondary}
              reduced={reduced}
              />
            ))}

            {chosenSecondary && (
              <motion.section
              className="minimal-result"
              style={{ left: secondaryPoint.x, top: secondaryPoint.y, x: "-50%", y: "-50%" }}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: resultVisible ? 1 : 0, scale: resultVisible ? 1 : 0.97 }}
              transition={{ duration: 0.8 }}
            >
              <small>现在，这个问题可以被问出来</small>
              <h2>{chosenSecondary.result}</h2>
              <button type="button" onClick={reset}>带着它返回表层 ↑</button>
              </motion.section>
            )}
          </motion.div>

          <div className="minimal-grain" aria-hidden="true" />
          <div className="minimal-vignette" aria-hidden="true" />
          <motion.div className="minimal-instruction" animate={{ opacity: phase === "primary" || phase === "secondary" ? 1 : 0 }}>
            选一条仍有反应的路
          </motion.div>
        </motion.div>
      </motion.section>
    </main>
  );
}
