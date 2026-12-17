import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FOLLOW_UP_SIGNALS, PRIMARY_SIGNALS } from "./App";
import {
  playDive,
  playEmissions,
  playHover,
  playResolution,
  playReturn,
  stopAmbience,
  toggleMute,
} from "./audio";
import "./continuous.css";

const ROOT = { x: 720, y: 400 };
const ORIGIN = { x: 720, y: 493 };
const PRIMARY_POSITIONS = [
  { x: 300, y: 610 },
  { x: 1130, y: 600 },
  { x: 1010, y: 760 },
  { x: 430, y: 770 },
];
const CHILD_OFFSETS = [
  { x: -350, y: 290 },
  { x: 350, y: 315 },
  { x: 290, y: 490 },
  { x: -300, y: 515 },
];
const FALLBACK = "我不知道什么样的设计会打动我。";
const DIVE_CONTOURS = [
  "M -40 300 C 96 210 234 202 370 276 C 482 337 536 342 650 279 C 786 204 916 220 1040 300",
  "M -30 356 C 124 262 254 262 382 322 C 476 366 548 372 650 324 C 790 258 904 270 1030 352",
  "M 42 428 C 170 340 298 336 406 381 C 488 416 550 420 642 384 C 770 333 882 346 970 414",
  "M 126 500 C 246 424 346 418 430 448 C 496 472 552 475 628 448 C 730 412 824 420 902 476",
  "M 246 566 C 330 514 410 504 474 522 C 526 537 574 538 630 520 C 704 496 764 502 820 540",
];

const DEEP_PHASES = [
  "first_growth",
  "first_listening",
  "first_return",
  "descend",
  "second_growth",
  "second_listening",
  "second_return",
  "resolved",
];

function rootGeometry(start, end, variant = 0) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / length;
  const uy = dy / length;
  const px = -uy;
  const py = ux;
  const bendPattern = [118, -126, -142, 134];
  const bend = bendPattern[variant % bendPattern.length] * Math.min(1.18, Math.max(0.82, length / 470));
  const middle = { x: start.x + dx * 0.53 + px * bend, y: start.y + dy * 0.53 + py * bend };
  const c1 = { x: start.x + dx * 0.14 + px * bend * 0.76, y: start.y + dy * 0.14 + py * bend * 0.76 };
  const c2 = { x: middle.x - dx * 0.15 + px * bend * 0.22, y: middle.y - dy * 0.15 + py * bend * 0.22 };
  const c3 = { x: middle.x + dx * 0.13 - px * bend * 0.24, y: middle.y + dy * 0.13 - py * bend * 0.24 };
  const c4 = { x: end.x - dx * 0.17 - px * bend * 0.58, y: end.y - dy * 0.17 - py * bend * 0.58 };
  return { dx, dy, length, ux, uy, px, py, bend, middle, c1, c2, c3, c4 };
}

function curveBetween(start, end, variant = 0, reverse = false) {
  const { middle, c1, c2, c3, c4 } = rootGeometry(start, end, variant);
  if (reverse) {
    return `M ${end.x} ${end.y} C ${c4.x} ${c4.y}, ${c3.x} ${c3.y}, ${middle.x} ${middle.y} C ${c2.x} ${c2.y}, ${c1.x} ${c1.y}, ${start.x} ${start.y}`;
  }
  return `M ${start.x} ${start.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${middle.x} ${middle.y} C ${c3.x} ${c3.y}, ${c4.x} ${c4.y}, ${end.x} ${end.y}`;
}

function sproutBetween(start, end, variant, side) {
  const { dx, dy, ux, uy, px, py, bend, middle } = rootGeometry(start, end, variant);
  const base = {
    x: middle.x + dx * (side > 0 ? 0.08 : -0.04) - px * bend * 0.08,
    y: middle.y + dy * (side > 0 ? 0.08 : -0.04) - py * bend * 0.08,
  };
  const reach = Math.min(82, Math.max(48, Math.hypot(dx, dy) * 0.15));
  const tip = {
    x: base.x + ux * reach * 0.48 + px * reach * side,
    y: base.y + uy * reach * 0.48 + py * reach * side,
  };
  const control = {
    x: base.x + ux * reach * 0.18 + px * reach * side * 0.68,
    y: base.y + uy * reach * 0.18 + py * reach * side * 0.68,
  };
  return `M ${base.x} ${base.y} Q ${control.x} ${control.y}, ${tip.x} ${tip.y}`;
}

function GrowingPath({ start, end, variant = 0, visible, selected, dimmed, delay = 0, returning, reduced }) {
  return (
    <g>
      <motion.path
        d={curveBetween(start, end, variant)}
        className="root-line"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: visible ? 1 : 0, opacity: visible ? dimmed ? 0.08 : selected ? 0.16 : 0.62 : 0 }}
        transition={{
          pathLength: { duration: reduced ? 0.01 : 1.05, delay, ease: [0.18, 0.72, 0.16, 1] },
          opacity: { duration: 0.6 },
        }}
      />
      {[-1, 1].map((side, sproutIndex) => (
        <motion.path
          key={side}
          d={sproutBetween(start, end, variant, side)}
          className="root-sprout"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{
            pathLength: visible ? 1 : 0,
            opacity: visible ? dimmed ? 0.025 : selected ? 0.13 : sproutIndex === 0 ? 0.2 : 0.12 : 0,
          }}
          transition={{
            pathLength: { duration: reduced ? 0.01 : 0.62, delay: delay + 0.58 + sproutIndex * 0.12, ease: [0.18, 0.72, 0.16, 1] },
            opacity: { duration: 0.55 },
          }}
        />
      ))}
      {selected && (
        <>
          <motion.path
            d={curveBetween(start, end, variant, true)}
            className="root-line root-line--gold root-line--halo"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.56, 0.22] }}
            transition={{ duration: reduced ? 0.01 : 1.25, ease: [0.34, 0.02, 0.15, 1] }}
          />
          <motion.path
            d={curveBetween(start, end, variant, true)}
            className="root-line root-line--gold"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduced ? 0.01 : 1.25, ease: [0.34, 0.02, 0.15, 1] }}
          />
          {returning && !reduced && (
            <circle r="3.2" className="returning-pulse">
              <animateMotion dur="1.25s" fill="freeze" path={curveBetween(start, end, variant, true)} />
            </circle>
          )}
        </>
      )}
    </g>
  );
}

function GrowthNode({ signal, index, position, visible, enabled, selected, dimmed, focus, resolvedText, onSelect, onHover, action }) {
  return (
    <motion.button
      type="button"
      className={`growth-node${selected ? " is-selected" : ""}${dimmed ? " is-dimmed" : ""}${focus ? " is-focus" : ""}`}
      style={{ left: `${(position.x / 1440) * 100}%`, top: position.y, x: "-50%", y: "-50%" }}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: visible ? dimmed ? 0.15 : 1 : 0, scale: visible ? focus ? 1.04 : 1 : 0.96 }}
      transition={{ duration: 0.72, delay: visible ? 0.34 + index * 0.1 : 0 }}
      disabled={!enabled}
      onPointerEnter={() => enabled && onHover(signal)}
      onClick={() => enabled && onSelect(signal)}
    >
      <span className="growth-node-anchor" aria-hidden="true" />
      <span className="growth-node-frame" aria-hidden="true" />
      <span className="growth-node-index">{focus ? "沿着这条线继续" : `可能 / 0${index + 1}`}</span>
      <AnimatePresence mode="wait">
        <motion.span
          className="growth-node-copy"
          key={resolvedText || signal.id}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
        >
          <strong>{resolvedText || signal.title}</strong>
          {!resolvedText && <span className="growth-node-detail">{signal.detail}</span>}
        </motion.span>
      </AnimatePresence>
      <span className="growth-node-action">{resolvedText ? "问题已经形成" : action}</span>
    </motion.button>
  );
}

function UndergroundArt({ opacity }) {
  return (
    <motion.svg
      className="underground-art"
      viewBox="0 0 1440 1900"
      preserveAspectRatio="none"
      initial={{ opacity: 0 }}
      animate={{ opacity }}
      transition={{ duration: 1.2 }}
      aria-hidden="true"
    >
      <defs>
        <filter id="strata-warp" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.035" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="22" />
        </filter>
        <filter id="paper-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.64" numOctaves="4" seed="3" result="grain" />
          <feBlend in="SourceGraphic" in2="grain" mode="soft-light" />
        </filter>
        <radialGradient id="deep-breath" cx="50%" cy="24%" r="72%">
          <stop offset="0%" stopColor="#55524b" stopOpacity="0.48" />
          <stop offset="56%" stopColor="#302f2a" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#211f1b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="1900" fill="#292823" />
      <rect width="1440" height="1900" fill="url(#deep-breath)" />
      <g filter="url(#strata-warp)">
        <path d="M-80 225 C240 120 440 302 760 196 C1040 105 1230 250 1520 138 L1520 370 C1150 478 950 320 680 426 C390 535 160 382 -80 490Z" fill="#3d3b35" opacity="0.62" />
        <path d="M-90 510 C250 390 510 560 760 470 C1040 370 1210 500 1530 418 L1530 690 C1160 780 970 620 700 728 C430 830 170 680 -90 792Z" fill="#34332e" opacity="0.72" />
        <path d="M-100 835 C250 724 500 880 810 782 C1080 695 1270 822 1540 752 L1540 1040 C1240 1140 990 990 720 1100 C430 1212 180 1050 -100 1160Z" fill="#2d2c27" opacity="0.9" />
        <path d="M-110 1180 C190 1085 490 1250 780 1160 C1080 1065 1270 1210 1550 1130 L1550 1455 C1230 1534 970 1402 690 1510 C430 1610 170 1468 -110 1570Z" fill="#272621" opacity="0.94" />
        <path d="M-120 1590 C210 1460 460 1660 760 1550 C1060 1445 1280 1620 1560 1510 L1560 1940 L-120 1940Z" fill="#201f1b" />
      </g>
      <g className="etched-chambers">
        <path d="M94 565 C180 470 348 462 438 552 C512 626 474 756 376 790 C246 834 100 742 94 565Z" />
        <path d="M990 520 C1080 434 1262 458 1340 570 C1398 654 1324 765 1208 778 C1072 794 952 682 990 520Z" />
        <path d="M164 1050 C258 936 446 938 528 1050 C606 1158 520 1296 384 1312 C240 1328 104 1192 164 1050Z" />
        <path d="M888 1048 C1002 918 1248 958 1318 1100 C1374 1212 1264 1346 1102 1340 C946 1335 806 1200 888 1048Z" />
        <path d="M390 1465 C510 1320 790 1340 870 1498 C942 1640 798 1790 602 1772 C420 1754 290 1600 390 1465Z" />
      </g>
      <g className="buried-roots">
        <path d="M100 -40 C210 280 164 520 286 760 S430 1210 350 1940" />
        <path d="M286 -40 C354 270 304 570 470 820 S604 1370 570 1940" />
        <path d="M520 -40 C544 280 700 482 650 780 S718 1420 770 1940" />
        <path d="M870 -40 C812 320 944 532 870 820 S964 1440 1020 1940" />
        <path d="M1120 -40 C1044 280 1220 520 1138 820 S1240 1430 1268 1940" />
        <path d="M1370 -40 C1288 260 1410 630 1324 900 S1390 1440 1420 1940" />
      </g>
    </motion.svg>
  );
}

function RootSeed({ phase, query, setQuery, rootText, onSubmit, reduced }) {
  const surface = phase === "surface";
  const engulfing = phase === "engulfing";
  const rootVisible = !surface;

  const shellAnimation = surface
    ? { width: 760, height: 78, borderRadius: 24, backgroundColor: "#e9e8e3", borderColor: "rgba(18,18,15,.07)", color: "#151511" }
    : engulfing
      ? {
          width: [760, 1610, 1610, 1610, 560],
          height: [78, 1010, 1010, 1010, 176],
          borderRadius: [24, 130, 90, 70, 96],
          backgroundColor: ["#e9e8e3", "#56544d", "rgba(52,51,46,.9)", "rgba(49,48,43,0)", "rgba(49,48,43,0)"],
          borderColor: ["rgba(18,18,15,.07)", "rgba(238,234,222,.08)", "rgba(238,234,222,.03)", "rgba(238,234,222,0)", "rgba(238,234,222,0)"],
          color: ["#151511", "#e9e6dd", "#eeeae0", "#eeeae0", "#eeeae0"],
        }
      : { width: 560, height: 176, borderRadius: 96, backgroundColor: "rgba(49,48,43,0)", borderColor: "rgba(238,234,222,0)", color: "#eeeae0" };

  return (
    <motion.form
      className={`root-seed${rootVisible ? " is-root" : ""}`}
      style={{ left: "50%", top: ROOT.y, x: "-50%", y: "-50%" }}
      animate={shellAnimation}
      transition={engulfing
        ? { duration: 1.85, times: [0, 0.44, 0.6, 0.73, 1], ease: [0.68, 0, 0.16, 1] }
        : { duration: 0.7, ease: [0.2, 0.7, 0.18, 1] }}
      onSubmit={onSubmit}
    >
      <motion.div
        className="seed-input-row"
        animate={{ opacity: surface ? 1 : engulfing ? [1, 0, 0] : 0 }}
        transition={{ duration: engulfing ? 0.9 : 0.35, times: [0, 0.45, 1] }}
      >
        <textarea
          aria-label="输入尚未成形的问题"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={FALLBACK}
          rows={1}
          disabled={!surface}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSubmit(event);
            }
          }}
        />
        <button type="submit" aria-label="进入深层信号">进入 <span>↘</span></button>
      </motion.div>

      <motion.span
        className="seed-transition-field"
        aria-hidden="true"
        animate={{ opacity: engulfing ? [0, 0.34, 0.18, 0] : 0, scale: engulfing ? [0.82, 1, 1.04, 1.08] : 1 }}
        transition={{ duration: reduced ? 0.01 : 1.85, times: [0, 0.3, 0.72, 1] }}
      >
        <svg viewBox="0 0 1000 600" preserveAspectRatio="none">
          {DIVE_CONTOURS.map((path, index) => (
            <motion.path
              key={path}
              d={path}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: engulfing ? [0, 0.18, 1, 1] : 0,
                opacity: engulfing ? [0, 0.28, 0.18, 0] : 0,
              }}
              transition={{ duration: reduced ? 0.01 : 1.7, times: [0, 0.2 + index * 0.025, 0.7, 1], ease: [0.18, 0.72, 0.16, 1] }}
            />
          ))}
        </svg>
      </motion.span>

      <motion.div
        className="seed-root-copy"
        animate={{ opacity: rootVisible ? engulfing ? [0, 0.18, 1, 1] : 1 : 0 }}
        transition={{ duration: engulfing ? 1.85 : 0.6, times: [0, 0.18, 0.38, 1] }}
      >
        <span>最初的信号</span>
        <AnimatePresence mode="wait">
          <motion.p
            key={rootText}
            initial={{ opacity: 0, y: 6, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -5, filter: "blur(4px)" }}
          >
            {rootText}
          </motion.p>
        </AnimatePresence>
        <i>{phase === "first_listening" ? "点一句最接近的；没有正确答案。" : phase === "first_return" ? "金色正在沿原路返回" : "它还会继续往下生长"}</i>
      </motion.div>

      {rootVisible && <span className="seed-anchor" aria-hidden="true" />}
    </motion.form>
  );
}

export default function ContinuousApp() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState("surface");
  const [query, setQuery] = useState("");
  const [rootText, setRootText] = useState(FALLBACK);
  const [selectedPrimaryId, setSelectedPrimaryId] = useState(null);
  const [selectedSecondaryId, setSelectedSecondaryId] = useState(null);
  const [muted, setMuted] = useState(false);
  const timers = useRef([]);

  const selectedPrimaryIndex = PRIMARY_SIGNALS.findIndex((signal) => signal.id === selectedPrimaryId);
  const selectedPrimary = selectedPrimaryIndex >= 0 ? PRIMARY_SIGNALS[selectedPrimaryIndex] : null;
  const primaryPosition = selectedPrimaryIndex >= 0 ? PRIMARY_POSITIONS[selectedPrimaryIndex] : null;
  const followups = selectedPrimary ? FOLLOW_UP_SIGNALS[selectedPrimary.id] : [];
  const childPositions = useMemo(() => {
    if (!primaryPosition) return [];
    return CHILD_OFFSETS.map((offset) => ({
      x: Math.max(170, Math.min(1270, primaryPosition.x + offset.x)),
      y: primaryPosition.y + offset.y,
    }));
  }, [primaryPosition]);
  const selectedSecondary = followups.find((signal) => signal.id === selectedSecondaryId);

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };
  const schedule = (callback, delay) => {
    const id = window.setTimeout(callback, reduced ? Math.min(delay, 30) : delay);
    timers.current.push(id);
  };

  useEffect(() => () => {
    timers.current.forEach(window.clearTimeout);
    stopAmbience();
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    clearTimers();
    const sentence = query.trim() || FALLBACK;
    setQuery(sentence);
    setRootText(sentence);
    setSelectedPrimaryId(null);
    setSelectedSecondaryId(null);
    setPhase("engulfing");
    playDive();
    schedule(() => {
      setPhase("first_growth");
      playEmissions();
    }, 1850);
    schedule(() => setPhase("first_listening"), 3050);
  };

  const handlePrimary = (signal) => {
    if (phase !== "first_listening") return;
    clearTimers();
    setSelectedPrimaryId(signal.id);
    setPhase("first_return");
    playReturn(signal.pan);
    schedule(() => setRootText(signal.result), 700);
    schedule(() => setPhase("descend"), 1250);
    schedule(() => {
      setPhase("second_growth");
      playEmissions();
    }, 1900);
    schedule(() => setPhase("second_listening"), 3100);
  };

  const handleSecondary = (signal) => {
    if (phase !== "second_listening") return;
    clearTimers();
    setSelectedSecondaryId(signal.id);
    setPhase("second_return");
    playReturn(signal.pan);
    schedule(() => {
      setPhase("resolved");
      playResolution();
    }, 1200);
  };

  const handleReset = () => {
    clearTimers();
    stopAmbience();
    setPhase("surface");
    setSelectedPrimaryId(null);
    setSelectedSecondaryId(null);
  };

  const worldVisible = phase !== "surface";
  const primaryVisible = ["first_growth", "first_listening", "first_return", "descend", "second_growth", "second_listening", "second_return", "resolved"].includes(phase);
  const secondaryVisible = ["second_growth", "second_listening", "second_return", "resolved"].includes(phase);
  const deepCamera = ["descend", "second_growth", "second_listening", "second_return", "resolved"].includes(phase) && primaryPosition;
  const firstOverview = primaryVisible && !deepCamera;
  const viewportWidth = typeof window === "undefined" ? 1440 : window.innerWidth;
  const camera = deepCamera
    ? { x: viewportWidth * (0.5 - primaryPosition.x / 1440), y: 130 - primaryPosition.y, scale: 1 }
    : firstOverview
      ? { x: 0, y: -125, scale: 1 }
      : { x: 0, y: 0, scale: 1 };

  return (
    <main className={`continuous-app phase-${phase}`}>
      <motion.div
        className="continuous-background"
        animate={{ backgroundColor: worldVisible ? "#292823" : "#f7f7f3" }}
        transition={{ duration: phase === "engulfing" ? 1.7 : 0.7, ease: [0.65, 0, 0.18, 1] }}
      />

      <motion.header className="continuous-header" animate={{ color: worldVisible ? "rgba(235,232,221,.46)" : "rgba(17,17,15,.52)" }}>
        <span>DEEP SIGNAL</span>
        <button type="button" onClick={() => setMuted(toggleMute())}>{muted ? "声音关" : "声音开"}</button>
        {worldVisible && phase !== "engulfing" && <button type="button" onClick={handleReset}>回到表层</button>}
      </motion.header>

      <motion.div
        className="surface-prompt"
        style={{ x: "-50%" }}
        animate={{ opacity: phase === "surface" ? 1 : 0, y: phase === "surface" ? 0 : -14 }}
        transition={{ duration: 0.5 }}
      >
        <span>在问题形成以前</span>
        <h1>说一点你感受到的。</h1>
        <p>它还不必是一个问题。</p>
      </motion.div>

      <motion.div
        className="world-camera"
        animate={{ x: camera.x, y: camera.y, scale: camera.scale }}
        transition={{ duration: reduced ? 0.01 : 1.55, ease: [0.18, 0.76, 0.14, 1] }}
      >
        <UndergroundArt opacity={phase === "engulfing" ? [0, 0, 1] : worldVisible ? 1 : 0} />

        <svg className="growth-map" viewBox="0 0 1440 1900" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="gold-root-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          {PRIMARY_SIGNALS.map((signal, index) => (
            <GrowingPath
              key={signal.id}
              start={ORIGIN}
              end={PRIMARY_POSITIONS[index]}
              variant={index}
              visible={primaryVisible}
              selected={selectedPrimaryId === signal.id}
              dimmed={Boolean(selectedPrimaryId) && selectedPrimaryId !== signal.id}
              delay={index * 0.14}
              returning={phase === "first_return"}
              reduced={reduced}
            />
          ))}
          {primaryPosition && followups.map((signal, index) => (
            <GrowingPath
              key={signal.id}
              start={primaryPosition}
              end={childPositions[index]}
              variant={index + selectedPrimaryIndex + 1}
              visible={secondaryVisible}
              selected={selectedSecondaryId === signal.id}
              dimmed={Boolean(selectedSecondaryId) && selectedSecondaryId !== signal.id}
              delay={index * 0.13}
              returning={phase === "second_return"}
              reduced={reduced}
            />
          ))}
        </svg>

        <RootSeed
          phase={phase}
          query={query}
          setQuery={setQuery}
          rootText={rootText}
          onSubmit={handleSubmit}
          reduced={reduced}
        />

        {PRIMARY_SIGNALS.map((signal, index) => (
          <GrowthNode
            key={signal.id}
            signal={signal}
            index={index}
            position={PRIMARY_POSITIONS[index]}
            visible={primaryVisible}
            enabled={phase === "first_listening"}
            selected={selectedPrimaryId === signal.id}
            dimmed={Boolean(selectedPrimaryId) && selectedPrimaryId !== signal.id}
            focus={deepCamera && selectedPrimaryId === signal.id}
            resolvedText={phase === "resolved" && selectedPrimaryId === signal.id ? selectedSecondary?.result : null}
            onSelect={handlePrimary}
            onHover={(item) => playHover(item.pan)}
            action={selectedPrimaryId === signal.id
              ? secondaryVisible ? "再选一句，让问题成形" : "金色沿原路返回"
              : "沿这条感觉继续"}
          />
        ))}

        {primaryPosition && followups.map((signal, index) => (
          <GrowthNode
            key={signal.id}
            signal={signal}
            index={index}
            position={childPositions[index]}
            visible={secondaryVisible}
            enabled={phase === "second_listening"}
            selected={selectedSecondaryId === signal.id}
            dimmed={Boolean(selectedSecondaryId) && selectedSecondaryId !== signal.id}
            focus={false}
            onSelect={handleSecondary}
            onHover={(item) => playHover(item.pan)}
            action="选它，让问题成形"
          />
        ))}

        {phase === "resolved" && (
          <motion.button
            type="button"
            className="resolved-return"
            style={{ left: `${(primaryPosition.x / 1440) * 100}%`, top: primaryPosition.y + 132, x: "-50%" }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleReset}
          >
            带着这个问题回到表层 ↗
          </motion.button>
        )}
      </motion.div>

      <motion.footer className="continuous-footer" animate={{ opacity: phase === "surface" ? 1 : 0 }}>
        <span>一次实验性对话</span>
        <span>按下进入以后，请看着同一条线生长</span>
      </motion.footer>
    </main>
  );
}
