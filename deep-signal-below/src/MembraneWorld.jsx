import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import chamberImage from "./assets/deep-signal-chamber.png";

const ROOT = { x: 720, y: 450 };

const AMBIENT_THREADS = [
  "M 74 -40 C 110 210, 70 520, 162 940",
  "M 206 -20 C 220 185, 188 470, 262 920",
  "M 438 -20 C 426 160, 478 350, 458 930",
  "M 602 -30 C 610 210, 570 520, 622 940",
  "M 794 -30 C 782 180, 820 390, 792 930",
  "M 954 -30 C 942 250, 1004 530, 968 930",
  "M 1168 -40 C 1134 210, 1194 510, 1142 940",
  "M 1360 -30 C 1318 210, 1388 620, 1324 940",
  "M -80 714 C 290 612, 490 760, 720 450",
  "M 1510 320 C 1214 358, 1018 308, 720 450",
  "M 1450 788 C 1122 620, 1008 738, 720 450",
];

function curveFor(signal, reversed = false) {
  const dx = signal.x - ROOT.x;
  const dy = signal.y - ROOT.y;
  const c1 = { x: ROOT.x + dx * 0.3, y: ROOT.y + dy * 0.05 };
  const c2 = { x: signal.x - dx * 0.22, y: signal.y - dy * 0.08 };

  if (reversed) {
    return `M ${signal.x} ${signal.y} C ${c2.x} ${c2.y}, ${c1.x} ${c1.y}, ${ROOT.x} ${ROOT.y}`;
  }
  return `M ${ROOT.x} ${ROOT.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${signal.x} ${signal.y}`;
}

function SignalThread({ signal, index, phase, selectedId, reduceMotion }) {
  const visible = ["emitting", "listening", "returning", "reframing", "resolved"].includes(phase);
  const selected = selectedId === signal.id;
  const dimmed = selectedId && !selected;

  return (
    <g>
      <motion.path
        d={curveFor(signal)}
        className="membrane-thread"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{
          pathLength: visible ? 1 : 0,
          opacity: visible ? dimmed ? 0.08 : selected ? 0.16 : 0.58 : 0,
        }}
        transition={{
          pathLength: { duration: reduceMotion ? 0.01 : 1.35, delay: index * 0.15, ease: [0.2, 0.72, 0.18, 1] },
          opacity: { duration: 0.7 },
        }}
      />

      {selected && (
        <>
          <motion.path
            d={curveFor(signal, true)}
            className="membrane-thread membrane-thread--gold membrane-thread--gold-halo"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.5, 0.26] }}
            transition={{ duration: reduceMotion ? 0.01 : 1.3, ease: [0.34, 0.02, 0.16, 1] }}
          />
          <motion.path
            d={curveFor(signal, true)}
            className="membrane-thread membrane-thread--gold"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduceMotion ? 0.01 : 1.3, ease: [0.34, 0.02, 0.16, 1] }}
          />
          {!reduceMotion && ["returning", "reframing"].includes(phase) && (
            <circle key={`pulse-${signal.id}`} r="3.1" className="membrane-pulse">
              <animateMotion dur="1.3s" fill="freeze" path={curveFor(signal, true)} />
            </circle>
          )}
        </>
      )}
    </g>
  );
}

function MembraneNode({ signal, index, depth, phase, selectedId, onSelect, onHover, reduceMotion }) {
  const visible = ["emitting", "listening", "returning", "reframing", "resolved"].includes(phase);
  const selected = selectedId === signal.id;
  const dimmed = selectedId && !selected;
  const enabled = phase === "listening";

  return (
    <motion.button
      type="button"
      className={`membrane-node membrane-node--${index + 1}${selected ? " is-selected" : ""}${dimmed ? " is-dimmed" : ""}`}
      style={{ left: `${(signal.x / 1440) * 100}%`, top: `${(signal.y / 900) * 100}%`, x: "-50%", y: "-50%" }}
      initial={{ opacity: 0, marginTop: 12 }}
      animate={{ opacity: visible ? dimmed ? 0.16 : 1 : 0, marginTop: visible ? 0 : 12 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.9, delay: visible && !selectedId ? 0.62 + index * 0.13 : 0 }}
      disabled={!enabled}
      onPointerEnter={() => enabled && onHover(signal)}
      onClick={() => onSelect(signal)}
    >
      <span className="membrane-node-corners" aria-hidden="true" />
      <span className="membrane-node-number">可能 / 0{index + 1}</span>
      <strong>{signal.title}</strong>
      <span className="membrane-node-detail">{signal.detail}</span>
      <span className="membrane-node-action">{depth === 1 ? "这句话让我停了一下" : "把它带回中心"}</span>
    </motion.button>
  );
}

export default function MembraneWorld({ phase, query, signals, depth, selectedId, onSelect, onHover }) {
  const reduceMotion = useReducedMotion();
  const selected = signals.find((signal) => signal.id === selectedId);
  const revealed = ["reframing", "resolved"].includes(phase);
  const active = phase !== "surface";
  const camera = selected
    ? {
        x: -(selected.x - ROOT.x) * 0.025,
        y: -(selected.y - ROOT.y) * 0.018,
        scale: depth === 2 ? 1.085 : 1.055,
      }
    : { x: 0, y: depth === 2 ? -4 : 0, scale: depth === 2 ? 1.055 : 1.025 };

  return (
    <div
      className={`membrane-world${selected ? " is-returning" : ""}`}
      style={{
        "--gold-x": `${selected ? (selected.x / 1440) * 100 : 50}%`,
        "--gold-y": `${selected ? (selected.y / 900) * 100 : 50}%`,
      }}
      aria-hidden={!active}
    >
      <motion.div
        className="membrane-image"
        style={{ backgroundImage: `url(${chamberImage})` }}
        initial={false}
        animate={{ x: camera.x, y: camera.y, scale: camera.scale, filter: active ? "brightness(0.82)" : "brightness(0.4)" }}
        transition={{ duration: reduceMotion ? 0.01 : 1.8, ease: [0.18, 0.74, 0.14, 1] }}
      />
      <div className="membrane-shadow" />
      <div className="membrane-grain" />
      <motion.div
        className="membrane-gold-reveal"
        animate={{ opacity: selected ? 1 : 0 }}
        transition={{ duration: 1.2 }}
      />

      <svg className="membrane-map" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id="membrane-gold-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <g className="ambient-thread-field">
          {AMBIENT_THREADS.map((path) => <path key={path} d={path} />)}
        </g>
        {signals.map((signal, index) => (
          <SignalThread
            key={signal.id}
            signal={signal}
            index={index}
            phase={phase}
            selectedId={selectedId}
            reduceMotion={reduceMotion}
          />
        ))}
      </svg>

      <div className="membrane-node-layer">
        <motion.div
          className={`membrane-origin${revealed ? " is-resolved" : ""}`}
          style={{ left: `${(ROOT.x / 1440) * 100}%`, top: `${(ROOT.y / 900) * 100}%`, x: "-50%", y: "-50%" }}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{
            opacity: ["arrived", "emitting", "listening", "returning", "reframing", "resolved"].includes(phase) ? 1 : 0,
            scale: ["arrived", "emitting", "listening", "returning", "reframing", "resolved"].includes(phase) ? 1 : 0.97,
          }}
          transition={{ duration: reduceMotion ? 0.01 : 1.05 }}
        >
          <span className="membrane-origin-mark" aria-hidden="true" />
          <span className="membrane-origin-label">第 {depth} 层 · 仍未成形的信号</span>
          <AnimatePresence mode="wait">
            <motion.p
              key={revealed ? selected?.result : query}
              initial={{ opacity: 0, y: 6, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -5, filter: "blur(4px)" }}
              transition={{ duration: reduceMotion ? 0.01 : 0.9 }}
            >
              {revealed ? selected?.result : query}
            </motion.p>
          </AnimatePresence>
          <span className="membrane-origin-state">
            {revealed ? depth === 1 ? "这条回响比原来的话更接近你" : "现在，它已经可以成为一个问题" : phase === "listening" ? "哪一条让你产生了反应？" : "白线正在寻找可能的去处"}
          </span>
        </motion.div>

        {signals.map((signal, index) => (
          <MembraneNode
            key={signal.id}
            signal={signal}
            index={index}
            depth={depth}
            phase={phase}
            selectedId={selectedId}
            onSelect={onSelect}
            onHover={onHover}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>

      <motion.div
        className="membrane-place"
        animate={{ opacity: active && phase !== "diving" ? 1 : 0 }}
        transition={{ duration: 1.4 }}
      >
        <span>炭层 · {String(depth).padStart(2, "0")}</span>
        <p>悬线会记住每一次真实反应</p>
      </motion.div>
    </div>
  );
}
