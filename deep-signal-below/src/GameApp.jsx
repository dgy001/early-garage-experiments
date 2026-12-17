import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FOLLOW_UP_SIGNALS, PRIMARY_SIGNALS } from "./App";
import "./game.css";

const WORLD = { width: 2800, height: 2200 };
const ROOT = { x: 1400, y: 1100 };
const FALLBACK = "我不知道什么样的设计会打动我。";
const PRIMARY_POINTS = [
  { x: 990, y: 820 },
  { x: 1810, y: 820 },
  { x: 1810, y: 1380 },
  { x: 990, y: 1380 },
];
const CHILD_OFFSETS = [
  { x: -500, y: -310 },
  { x: -170, y: -520 },
  { x: 260, y: -470 },
  { x: 520, y: -120 },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function route(start, end, direction = 1) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const bend = Math.min(140, Math.abs(dx) * 0.18 + 32) * direction;
  return `M ${start.x} ${start.y} C ${start.x + dx * 0.28 - bend} ${start.y + dy * 0.18}, ${end.x - dx * 0.24 + bend} ${end.y - dy * 0.2}, ${end.x} ${end.y}`;
}

function useViewport() {
  const [size, setSize] = useState(() => ({
    width: typeof window === "undefined" ? 1280 : window.innerWidth,
    height: typeof window === "undefined" ? 720 : window.innerHeight,
  }));
  useEffect(() => {
    const update = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return size;
}

function Landscape() {
  return (
    <svg className="game-landscape" viewBox={`0 0 ${WORLD.width} ${WORLD.height}`} aria-hidden="true">
      <defs>
        <radialGradient id="zone-light" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a49d8e" stopOpacity=".1" />
          <stop offset="100%" stopColor="#a49d8e" stopOpacity="0" />
        </radialGradient>
        <filter id="soft-warp" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".002 .006" numOctaves="2" seed="8" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="34" />
        </filter>
      </defs>
      <g className="game-zones">
        <ellipse cx="1400" cy="1100" rx="650" ry="520" fill="url(#zone-light)" />
        <ellipse cx="580" cy="460" rx="480" ry="350" fill="url(#zone-light)" />
        <ellipse cx="2260" cy="1580" rx="520" ry="390" fill="url(#zone-light)" />
      </g>
      <g className="game-depth-masses" filter="url(#soft-warp)">
        <path d="M-120 180 C420 30 760 340 1190 170 C1600 10 2060 260 2920 40 L2920 410 C2280 560 1900 390 1440 510 C960 650 440 460 -120 650Z" />
        <path d="M-150 850 C360 660 840 940 1280 760 C1730 580 2190 890 2950 660 L2950 1080 C2330 1230 1870 1060 1420 1190 C900 1340 370 1140 -150 1320Z" />
        <path d="M-180 1550 C420 1320 820 1660 1320 1480 C1780 1310 2260 1630 2980 1420 L2980 1880 C2320 2030 1870 1830 1400 1980 C850 2150 300 1940 -180 2150Z" />
      </g>
      <g className="game-contours" filter="url(#soft-warp)">
        <path d="M130 860 C460 370 1030 250 1400 570 C1750 190 2340 370 2680 820" />
        <path d="M40 1030 C470 540 940 490 1400 720 C1850 460 2360 570 2760 1010" />
        <path d="M-50 1260 C400 850 930 720 1400 880 C1900 700 2390 850 2850 1220" />
        <path d="M-40 1490 C450 1140 960 980 1400 1060 C1910 960 2390 1110 2840 1480" />
        <path d="M130 1710 C510 1440 1030 1270 1430 1330 C1870 1270 2310 1410 2680 1720" />
        <path d="M330 1940 C730 1640 1120 1570 1430 1620 C1810 1560 2160 1660 2480 1940" />
        <path d="M370 120 C680 360 610 760 880 990 S1050 1560 850 2100" />
        <path d="M940 -80 C1100 330 930 700 1210 1040 S1260 1740 1190 2260" />
        <path d="M1880 -90 C1700 360 1880 730 1600 1070 S1580 1770 1660 2290" />
        <path d="M2500 110 C2180 400 2260 800 1980 1070 S1800 1630 2010 2110" />
      </g>
      <g className="game-landmarks">
        {PRIMARY_POINTS.map((point, index) => (
          <g key={index} transform={`translate(${point.x} ${point.y})`}>
            <path d="M-112 68 C-151-18-91-128 3-149 C113-141 151-27 106 76 C62 145-59 151-112 68Z" />
          </g>
        ))}
      </g>
      <g className="game-dust">
        {Array.from({ length: 54 }, (_, index) => (
          <circle key={index} cx={(index * 317 + 170) % WORLD.width} cy={(index * 191 + 260) % WORLD.height} r={index % 8 === 0 ? 2 : 1} />
        ))}
      </g>
    </svg>
  );
}

function Path({ start, end, visible, selected, dimmed, targeted, index, reduced }) {
  const d = route(start, end, index % 2 ? 1 : -1);
  return (
    <g>
      <motion.path
        d={d}
        className={`game-route${dimmed ? " is-dimmed" : ""}${targeted ? " is-targeted" : ""}`}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: visible ? 1 : 0, opacity: visible ? (dimmed ? 0.1 : targeted ? 0.9 : 0.42) : 0 }}
        transition={{ duration: reduced ? 0.01 : 1.35, delay: index * 0.08, ease: [0.2, 0.72, 0.16, 1] }}
      />
      {selected && (
        <>
          <motion.path d={d} className="game-route game-route--gold game-route--glow" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0.01 : 1.2 }} />
          <motion.path d={d} className="game-route game-route--gold" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0.01 : 1.2 }} />
        </>
      )}
    </g>
  );
}

function Beacon({ signal, point, index, near, selected, dimmed, onMove }) {
  return (
    <button
      type="button"
      className={`game-beacon${near ? " is-near" : ""}${selected ? " is-selected" : ""}${dimmed ? " is-dimmed" : ""}`}
      style={{ left: point.x, top: point.y }}
      aria-label={`走向 ${signal.title}`}
      onClick={(event) => {
        event.stopPropagation();
        onMove(point, signal.id);
      }}
    >
      <span className="beacon-rings" aria-hidden="true"><i /><i /><b /></span>
      <span className="beacon-label"><small>0{index + 1}</small>{signal.title}</span>
    </button>
  );
}

export default function GameApp() {
  const reduced = useReducedMotion();
  const viewport = useViewport();
  const timers = useRef([]);
  const keys = useRef(new Set());
  const targetRef = useRef(null);
  const trailRef = useRef([ROOT]);
  const [phase, setPhase] = useState("surface");
  const [query, setQuery] = useState("");
  const [player, setPlayer] = useState(ROOT);
  const [trail, setTrail] = useState([ROOT]);
  const [targetSignalId, setTargetSignalId] = useState(null);
  const [primaryId, setPrimaryId] = useState(null);
  const [secondaryId, setSecondaryId] = useState(null);

  const entering = phase === "entering";
  const inWorld = phase !== "surface";
  const layerTwo = phase === "layerTwo" || phase === "resolved";
  const chosenPrimary = PRIMARY_SIGNALS.find((signal) => signal.id === primaryId);
  const chosenPrimaryIndex = PRIMARY_SIGNALS.findIndex((signal) => signal.id === primaryId);
  const chosenPrimaryPoint = chosenPrimaryIndex >= 0 ? PRIMARY_POINTS[chosenPrimaryIndex] : null;
  const children = primaryId ? FOLLOW_UP_SIGNALS[primaryId] : [];
  const childPoints = useMemo(() => {
    if (!chosenPrimaryPoint) return [];
    return CHILD_OFFSETS.map((offset) => ({
      x: clamp(chosenPrimaryPoint.x + offset.x, 220, WORLD.width - 220),
      y: clamp(chosenPrimaryPoint.y + offset.y, 220, WORLD.height - 220),
    }));
  }, [chosenPrimaryPoint?.x, chosenPrimaryPoint?.y]);

  const activeSignals = useMemo(() => (
    layerTwo
      ? children.map((signal, index) => ({ signal, point: childPoints[index], index }))
      : PRIMARY_SIGNALS.map((signal, index) => ({ signal, point: PRIMARY_POINTS[index], index }))
  ), [layerTwo, children, childPoints]);

  const nearItem = activeSignals.reduce((nearest, item) => {
    const d = distance(player, item.point);
    if (d > 118 || (nearest && nearest.distance <= d)) return nearest;
    return { ...item, distance: d };
  }, null);

  const entryWidth = viewport.width * (viewport.width <= 760 ? 0.88 : 0.86);
  const shellWidth = viewport.width * 1.08;
  const shellHeight = viewport.height * 1.08;
  const camera = { x: shellWidth / 2 - player.x, y: shellHeight / 2 - player.y };

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (["w", "a", "s", "d", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        keys.current.add(event.key);
        targetRef.current = null;
        setTargetSignalId(null);
        event.preventDefault();
      }
      if ((event.key === "e" || event.key === "E" || event.key === "Enter") && nearItem && (phase === "explore" || phase === "layerTwo")) {
        event.preventDefault();
        activateSignal(nearItem.signal);
      }
    };
    const onKeyUp = (event) => keys.current.delete(event.key);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  });

  useEffect(() => {
    if (phase !== "explore" && phase !== "layerTwo") return undefined;
    let frame;
    let previous = performance.now();
    let lastPaint = previous;
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      if (now - lastPaint < 24) return;
      const dt = Math.min(0.045, (now - previous) / 1000);
      previous = now;
      lastPaint = now;
      setPlayer((current) => {
        let dx = 0;
        let dy = 0;
        const pressed = keys.current;
        if (pressed.has("a") || pressed.has("ArrowLeft")) dx -= 1;
        if (pressed.has("d") || pressed.has("ArrowRight")) dx += 1;
        if (pressed.has("w") || pressed.has("ArrowUp")) dy -= 1;
        if (pressed.has("s") || pressed.has("ArrowDown")) dy += 1;
        const keyboardMoving = dx !== 0 || dy !== 0;
        if (keyboardMoving) {
          const length = Math.hypot(dx, dy);
          dx /= length;
          dy /= length;
        } else if (targetRef.current) {
          dx = targetRef.current.x - current.x;
          dy = targetRef.current.y - current.y;
          const length = Math.hypot(dx, dy);
          if (length < 7) {
            targetRef.current = null;
            setTargetSignalId(null);
            return current;
          }
          dx /= length;
          dy /= length;
        } else {
          return current;
        }
        const speed = keyboardMoving ? 330 : 390;
        const next = {
          x: clamp(current.x + dx * speed * dt, 120, WORLD.width - 120),
          y: clamp(current.y + dy * speed * dt, 120, WORLD.height - 120),
        };
        const lastTrail = trailRef.current[trailRef.current.length - 1];
        if (distance(next, lastTrail) > 18) {
          trailRef.current = [...trailRef.current.slice(-72), next];
          setTrail(trailRef.current);
        }
        return next;
      });
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const enter = (event) => {
    event?.preventDefault?.();
    if (phase !== "surface") return;
    if (!query.trim()) setQuery(FALLBACK);
    setPhase("entering");
    const timer = window.setTimeout(() => setPhase("explore"), reduced ? 20 : 1720);
    timers.current.push(timer);
  };

  const moveTo = (point, signalId = null) => {
    targetRef.current = point;
    setTargetSignalId(signalId);
  };

  const onGroundClick = (event) => {
    if (phase !== "explore" && phase !== "layerTwo") return;
    if (event.target.closest("button, .game-signal-panel")) return;
    moveTo({
      x: clamp(player.x + event.clientX - viewport.width / 2, 120, WORLD.width - 120),
      y: clamp(player.y + event.clientY - viewport.height / 2, 120, WORLD.height - 120),
    });
  };

  const activateSignal = (signal) => {
    targetRef.current = null;
    setTargetSignalId(null);
    if (phase === "explore") {
      setPrimaryId(signal.id);
      setPhase("layerTwo");
    } else if (phase === "layerTwo") {
      setSecondaryId(signal.id);
      setPhase("resolved");
    }
  };

  const reset = () => {
    targetRef.current = null;
    keys.current.clear();
    trailRef.current = [ROOT];
    setTrail([ROOT]);
    setPlayer(ROOT);
    setTargetSignalId(null);
    setPrimaryId(null);
    setSecondaryId(null);
    setPhase("surface");
  };

  const resultSignal = children.find((signal) => signal.id === secondaryId);

  return (
    <main className={`game-app phase-${phase}`}>
      <motion.header className="game-header" animate={{ color: inWorld ? "rgba(244,240,230,.7)" : "rgba(18,18,15,.62)" }}>
        <span>BELOW</span><b>未明之地</b>
        {inWorld && !entering && <button type="button" onClick={reset}>返回表层</button>}
      </motion.header>

      <section className="game-surface" aria-hidden={inWorld}>
        <motion.div className="game-intro" style={{ x: "-50%" }} animate={{ opacity: phase === "surface" ? 1 : 0, y: phase === "surface" ? 0 : -12 }}>
          <small>在问题形成以前</small>
          <h1>先说一点你感受到的。</h1>
          <p>它还不必是一个问题。</p>
        </motion.div>
      </section>

      <motion.section
        className="game-shell"
        style={{ left: "50%", x: "-50%", y: "-50%" }}
        animate={phase === "surface" ? {
          top: "54.3%", width: entryWidth, height: 74, borderRadius: 24, backgroundColor: "#e6e5e0", borderColor: "rgba(17,17,15,.09)",
        } : entering ? {
          top: ["54.3%", "52%", "50%"], width: [entryWidth, viewport.width * .94, shellWidth], height: [74, viewport.height * .68, shellHeight], borderRadius: [24, 42, 68], backgroundColor: ["#e6e5e0", "#77736b", "#151513"], borderColor: ["rgba(17,17,15,.09)", "rgba(245,241,230,.2)", "rgba(245,241,230,.04)"],
        } : {
          top: "50%", width: shellWidth, height: shellHeight, borderRadius: 68, backgroundColor: "#151513", borderColor: "rgba(245,241,230,.04)",
        }}
        transition={entering ? { duration: reduced ? .01 : 1.72, times: [0, .48, 1], ease: [.68, 0, .16, 1] } : { duration: reduced ? .01 : .72, ease: [.2, .76, .16, 1] }}
      >
        <motion.form className="game-entry" style={{ pointerEvents: phase === "surface" ? "auto" : "none" }} onSubmit={enter} animate={{ opacity: phase === "surface" ? 1 : entering ? [1, .7, 0] : 0 }} transition={{ duration: reduced ? .01 : .72 }}>
          <textarea aria-label="输入尚未成形的问题" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={FALLBACK} rows={1} disabled={phase !== "surface"} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); enter(event); } }} />
          <button type="submit" aria-label="进入未明之地" disabled={phase !== "surface"}>进入 <span>↓</span></button>
        </motion.form>

        <motion.div className="game-world" onClick={onGroundClick} animate={{ opacity: phase === "surface" ? 0 : entering ? [0, 0, 1] : 1 }} transition={{ duration: reduced ? .01 : entering ? 1.48 : .3, times: entering ? [0, .46, 1] : undefined }}>
          <div className="game-camera" style={{ transform: `translate3d(${camera.x}px, ${camera.y}px, 0)` }}>
            <Landscape />
            <svg className="game-paths" viewBox={`0 0 ${WORLD.width} ${WORLD.height}`} aria-hidden="true">
              <polyline className="game-trail" points={trail.map((point) => `${point.x},${point.y}`).join(" ")} />
              {PRIMARY_SIGNALS.map((signal, index) => (
                <Path key={signal.id} start={ROOT} end={PRIMARY_POINTS[index]} visible={phase !== "entering"} selected={primaryId === signal.id} dimmed={Boolean(primaryId) && primaryId !== signal.id} targeted={targetSignalId === signal.id} index={index} reduced={reduced} />
              ))}
              {chosenPrimary && children.map((signal, index) => (
                <Path key={signal.id} start={chosenPrimaryPoint} end={childPoints[index]} visible={layerTwo} selected={secondaryId === signal.id} dimmed={Boolean(secondaryId) && secondaryId !== signal.id} targeted={targetSignalId === signal.id} index={index} reduced={reduced} />
              ))}
            </svg>

            <div className="game-root" style={{ left: ROOT.x, top: ROOT.y }}>
              <span>你来时的缝隙</span>
              <p>{query || FALLBACK}</p>
              <i />
            </div>

            {PRIMARY_SIGNALS.map((signal, index) => (
              <Beacon key={signal.id} signal={signal} point={PRIMARY_POINTS[index]} index={index} near={!layerTwo && nearItem?.signal.id === signal.id} selected={primaryId === signal.id} dimmed={Boolean(primaryId) && primaryId !== signal.id} onMove={moveTo} />
            ))}
            {chosenPrimary && children.map((signal, index) => (
              <Beacon key={signal.id} signal={signal} point={childPoints[index]} index={index} near={layerTwo && nearItem?.signal.id === signal.id} selected={secondaryId === signal.id} dimmed={Boolean(secondaryId) && secondaryId !== signal.id} onMove={moveTo} />
            ))}

            {targetRef.current && <div className="game-target" style={{ left: targetRef.current.x, top: targetRef.current.y }} aria-hidden="true" />}
            <div className="game-player" style={{ left: player.x, top: player.y }} aria-label="你的位置"><i /><b /></div>
          </div>

          <AnimatePresence>
            {nearItem && (phase === "explore" || phase === "layerTwo") && (
              <motion.aside className="game-signal-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
                <small>你走到了这里 · 0{nearItem.index + 1}</small>
                <h2>{nearItem.signal.title}</h2>
                <p>{nearItem.signal.detail}</p>
                <button type="button" onClick={() => activateSignal(nearItem.signal)}>沿这条路继续 <kbd>E</kbd></button>
              </motion.aside>
            )}
          </AnimatePresence>

          {phase !== "resolved" && !nearItem && !entering && (
            <div className="game-controls"><span>WASD / 方向键</span><span>点击地面行走</span><span>靠近一条路</span></div>
          )}

          <AnimatePresence>
            {phase === "resolved" && resultSignal && (
              <motion.section className="game-result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <small>你在这里找到了一个可以被问出的问题</small>
                <h2>{resultSignal.result}</h2>
                <button type="button" onClick={reset}>带着它返回表层 ↑</button>
              </motion.section>
            )}
          </AnimatePresence>

          <div className="game-grain" aria-hidden="true" />
          <div className="game-vignette" aria-hidden="true" />
        </motion.div>
      </motion.section>
    </main>
  );
}
