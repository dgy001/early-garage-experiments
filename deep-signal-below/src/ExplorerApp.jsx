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
import "./explorer.css";

const WORLD = { width: 2400, height: 3000 };
const ROOT = { x: 1200, y: 420 };
const FALLBACK = "我不知道什么样的设计会打动我。";

const PRIMARY_ROUTES = [
  { portal: { x: 950, y: 650 }, destination: { x: 560, y: 950 } },
  { portal: { x: 1450, y: 630 }, destination: { x: 1840, y: 900 } },
  { portal: { x: 1430, y: 790 }, destination: { x: 1700, y: 1500 } },
  { portal: { x: 970, y: 810 }, destination: { x: 720, y: 1550 } },
];

const CHILD_PORTAL_OFFSETS = [
  { x: -290, y: 300 },
  { x: 290, y: 320 },
  { x: 250, y: 480 },
  { x: -250, y: 500 },
];

const PHASES_WITH_WORLD = ["diving", "hub", "traveling_primary", "chamber", "traveling_secondary", "resolved"];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function routePath(start, portal, end) {
  const dx1 = portal.x - start.x;
  const dy1 = portal.y - start.y;
  const len1 = Math.max(1, Math.hypot(dx1, dy1));
  const px1 = -dy1 / len1;
  const py1 = dx1 / len1;
  const bend = dx1 < 0 ? 72 : -72;
  const c1 = {
    x: start.x + dx1 * 0.46 + px1 * bend,
    y: start.y + dy1 * 0.46 + py1 * bend,
  };

  const dx2 = end.x - portal.x;
  const dy2 = end.y - portal.y;
  const len2 = Math.max(1, Math.hypot(dx2, dy2));
  const px2 = -dy2 / len2;
  const py2 = dx2 / len2;
  const c2 = {
    x: portal.x + dx2 * 0.52 - px2 * bend * 0.72,
    y: portal.y + dy2 * 0.52 - py2 * bend * 0.72,
  };

  return `M ${start.x} ${start.y} Q ${c1.x} ${c1.y}, ${portal.x} ${portal.y} Q ${c2.x} ${c2.y}, ${end.x} ${end.y}`;
}

function useViewport() {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window === "undefined" ? 1440 : window.innerWidth,
    height: typeof window === "undefined" ? 900 : window.innerHeight,
  }));

  useEffect(() => {
    const update = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return viewport;
}

function WorldArtwork() {
  return (
    <svg className="world-artwork" viewBox={`0 0 ${WORLD.width} ${WORLD.height}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="earth-depth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3f3d37" />
          <stop offset="42%" stopColor="#292823" />
          <stop offset="100%" stopColor="#171714" />
        </linearGradient>
        <radialGradient id="root-breath" cx="50%" cy="14%" r="66%">
          <stop offset="0%" stopColor="#777168" stopOpacity=".32" />
          <stop offset="54%" stopColor="#49463f" stopOpacity=".08" />
          <stop offset="100%" stopColor="#171714" stopOpacity="0" />
        </radialGradient>
        <filter id="world-warp" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".003 .018" numOctaves="3" seed="14" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="38" />
        </filter>
      </defs>

      <rect width={WORLD.width} height={WORLD.height} fill="url(#earth-depth)" />
      <rect width={WORLD.width} height={WORLD.height} fill="url(#root-breath)" />

      <g className="world-strata" filter="url(#world-warp)">
        <path d="M-100 260 C340 90 620 340 1040 190 C1430 50 1770 330 2500 120 L2500 480 C1880 650 1530 390 1070 540 C620 690 280 490 -100 660Z" />
        <path d="M-120 760 C360 570 760 850 1120 680 C1510 500 1900 790 2520 570 L2520 1050 C1930 1190 1570 980 1110 1150 C690 1310 270 1060 -120 1270Z" />
        <path d="M-140 1370 C390 1150 760 1460 1220 1270 C1650 1090 2070 1400 2540 1230 L2540 1760 C2010 1940 1600 1670 1170 1870 C680 2100 250 1800 -140 2020Z" />
        <path d="M-160 2110 C350 1900 800 2210 1230 2030 C1690 1840 2100 2210 2560 1980 L2560 2510 C2040 2710 1580 2440 1110 2650 C650 2850 230 2590 -160 2790Z" />
        <path d="M-180 2750 C390 2530 840 2870 1290 2700 C1740 2520 2110 2790 2580 2610 L2580 3060 L-180 3060Z" />
      </g>

      <g className="world-caverns">
        <path d="M890 180 C1040 62 1360 75 1510 220 C1640 348 1518 594 1250 620 C970 648 760 405 890 180Z" />
        <path d="M250 680 C420 510 760 555 866 770 C952 948 786 1160 520 1150 C276 1142 106 860 250 680Z" />
        <path d="M1550 620 C1730 470 2070 550 2150 790 C2222 1008 1988 1160 1750 1096 C1500 1030 1390 780 1550 620Z" />
        <path d="M1360 1250 C1530 1080 1890 1130 2020 1370 C2145 1602 1900 1850 1590 1790 C1320 1738 1195 1450 1360 1250Z" />
        <path d="M360 1280 C550 1100 900 1190 1010 1450 C1100 1665 860 1880 590 1810 C350 1748 192 1450 360 1280Z" />
        <path d="M520 2050 C760 1810 1240 1920 1330 2250 C1410 2540 1060 2710 740 2590 C470 2490 310 2260 520 2050Z" />
        <path d="M1390 2070 C1600 1840 2060 1930 2160 2260 C2240 2540 1910 2740 1570 2600 C1280 2480 1200 2280 1390 2070Z" />
      </g>

      <g className="fossil-traces">
        <path d="M80 100 C410 380 270 820 590 1050 S860 1640 690 2050 S930 2670 860 3040" />
        <path d="M420 -80 C670 280 560 680 880 910 S1080 1490 930 1840 S1180 2530 1190 3060" />
        <path d="M940 -100 C820 320 1110 610 990 980 S1240 1580 1160 1980 S1410 2640 1510 3060" />
        <path d="M1490 -120 C1320 290 1640 620 1510 1030 S1760 1630 1650 2050 S1930 2600 1960 3060" />
        <path d="M2130 -80 C1840 360 2200 780 2010 1180 S2230 1930 2130 2320 S2320 2780 2380 3060" />
        <path d="M-80 930 C410 820 560 1110 920 980 S1580 1080 1810 900 S2240 930 2480 820" />
        <path d="M-90 1860 C310 1700 680 1960 1030 1800 S1670 1840 1980 1690 S2310 1760 2490 1660" />
      </g>

      <g className="world-dust">
        {Array.from({ length: 34 }, (_, index) => (
          <circle
            key={index}
            cx={(index * 197 + 130) % WORLD.width}
            cy={(index * 389 + 210) % WORLD.height}
            r={index % 5 === 0 ? 2.2 : 1}
          />
        ))}
      </g>
    </svg>
  );
}

function RouteLine({ start, portal, end, visible, selected, dimmed, traveling, delay, reduced }) {
  const path = routePath(start, portal, end);
  return (
    <g>
      <motion.path
        d={path}
        className="explore-route"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{
          pathLength: visible ? selected ? 1 : 0.56 : 0,
          opacity: visible ? dimmed ? 0.055 : selected ? 0.2 : 0.68 : 0,
        }}
        transition={{
          pathLength: { duration: reduced ? 0.01 : selected ? 1.9 : 1.15, delay, ease: [0.18, 0.72, 0.16, 1] },
          opacity: { duration: 0.55 },
        }}
      />
      {selected && (
        <>
          <motion.path
            d={path}
            className="explore-route explore-route--gold explore-route--halo"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.58, 0.22] }}
            transition={{ duration: reduced ? 0.01 : 1.95, ease: [0.22, 0.66, 0.12, 1] }}
          />
          <motion.path
            d={path}
            className="explore-route explore-route--gold"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduced ? 0.01 : 1.95, ease: [0.22, 0.66, 0.12, 1] }}
          />
          {traveling && !reduced && (
            <circle r="4" className="travel-pulse">
              <animateMotion dur="1.95s" fill="freeze" path={path} />
            </circle>
          )}
        </>
      )}
    </g>
  );
}

function RoutePortal({ signal, index, point, visible, enabled, selected, dimmed, onSelect, onHover, action }) {
  return (
    <motion.button
      type="button"
      className={`route-portal${selected ? " is-selected" : ""}${dimmed ? " is-dimmed" : ""}`}
      style={{ left: point.x, top: point.y, x: "-50%", y: "-50%" }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: visible ? dimmed ? 0.14 : 1 : 0, scale: visible ? 1 : 0.9 }}
      transition={{ duration: 0.75, delay: visible ? 0.32 + index * 0.1 : 0 }}
      disabled={!enabled}
      onPointerEnter={() => enabled && onHover(signal)}
      onClick={() => enabled && onSelect(signal)}
    >
      <span className="portal-aperture" aria-hidden="true"><i /></span>
      <span className="portal-copy">
        <small>一条路 / 0{index + 1}</small>
        <strong>{signal.title}</strong>
        <span>{signal.detail}</span>
        <em>{action}</em>
      </span>
    </motion.button>
  );
}

function RootInscription({ query, visible }) {
  return (
    <motion.div
      className="root-inscription"
      style={{ left: ROOT.x, top: ROOT.y, x: "-50%", y: "-50%" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.85 }}
    >
      <span>你从这里进入</span>
      <p>{query}</p>
      <i aria-hidden="true" />
    </motion.div>
  );
}

function ChamberInscription({ signal, point, visible, nextPrompt }) {
  if (!signal) return null;
  return (
    <motion.section
      className="chamber-inscription"
      style={{ left: point.x, top: point.y, x: "-50%", y: "-50%" }}
      initial={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.94, filter: visible ? "blur(0px)" : "blur(8px)" }}
      transition={{ duration: 0.95 }}
    >
      <small>你走到了这里</small>
      <h2>{signal.title}</h2>
      <p>{signal.result}</p>
      <span>{nextPrompt}</span>
    </motion.section>
  );
}

function FinalInscription({ signal, point, visible, onReset }) {
  if (!signal) return null;
  return (
    <motion.section
      className="final-inscription"
      style={{ left: point.x, top: point.y, x: "-50%", y: "-50%" }}
      initial={{ opacity: 0, scale: 0.92, filter: "blur(12px)" }}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.92, filter: visible ? "blur(0px)" : "blur(12px)" }}
      transition={{ duration: 1.1 }}
    >
      <small>你在深处找到的问题</small>
      <p>{signal.result}</p>
      <button type="button" onClick={onReset}>带着它返回表层 ↗</button>
    </motion.section>
  );
}

function MiniMap({ selectedPrimaryIndex, primaryRoute, childRoute, resolved }) {
  return (
    <aside className="world-minimap" aria-label="探索地图">
      <span>你走过的地方</span>
      <svg viewBox={`0 0 ${WORLD.width} ${WORLD.height}`} preserveAspectRatio="none" aria-hidden="true">
        <circle cx={ROOT.x} cy={ROOT.y} r="26" className="map-origin" />
        {PRIMARY_ROUTES.map((route, index) => (
          <path
            key={index}
            d={routePath(ROOT, route.portal, route.destination)}
            className={selectedPrimaryIndex === index ? "is-travelled" : ""}
          />
        ))}
        {primaryRoute && childRoute && (
          <path
            d={routePath(primaryRoute.destination, childRoute.portal, childRoute.destination)}
            className={resolved ? "is-travelled" : "is-current"}
          />
        )}
      </svg>
    </aside>
  );
}

function EntryPortal({ phase, query, setQuery, onSubmit, viewport, reduced }) {
  const diving = phase === "diving";
  const surfaceWidth = Math.min(760, viewport.width * 0.86);
  return (
    <motion.form
      className={`entry-portal${diving ? " is-diving" : ""}`}
      style={{ left: "50%", top: "55%", x: "-50%", y: "-50%" }}
      animate={diving ? {
        width: [surfaceWidth, Math.min(340, viewport.width * 0.48), viewport.width * 1.65],
        height: [78, Math.min(520, viewport.height * 0.64), viewport.height * 1.65],
        borderRadius: [24, 180, 320],
        backgroundColor: ["#e9e8e3", "rgba(31,30,27,.18)", "rgba(31,30,27,0)"],
        borderColor: ["rgba(18,18,15,.08)", "rgba(232,226,210,.52)", "rgba(232,226,210,0)"],
      } : {
        width: surfaceWidth,
        height: 78,
        borderRadius: 24,
        backgroundColor: "#e9e8e3",
        borderColor: "rgba(18,18,15,.08)",
      }}
      transition={diving
        ? { duration: reduced ? 0.01 : 1.8, times: [0, 0.44, 1], ease: [0.68, 0, 0.16, 1] }
        : { duration: reduced ? 0.01 : 0.65, ease: [0.2, 0.7, 0.18, 1] }}
      onSubmit={onSubmit}
    >
      <motion.div
        className="entry-input-row"
        animate={{ opacity: diving ? 0 : 1 }}
        transition={{ duration: 0.36 }}
      >
        <textarea
          aria-label="输入尚未成形的问题"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={FALLBACK}
          rows={1}
          disabled={diving}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSubmit(event);
            }
          }}
        />
        <button type="button" aria-label="进入深层信号" onClick={onSubmit}>进入 <span>↘</span></button>
      </motion.div>

      <motion.div
        className="entry-aperture-rings"
        animate={{ opacity: diving ? [0, 0.9, 0] : 0, scale: diving ? [0.78, 1, 1.24] : 0.78 }}
        transition={diving
          ? { duration: reduced ? 0.01 : 1.8, times: [0, 0.46, 1] }
          : { duration: reduced ? 0.01 : 0.12 }}
        aria-hidden="true"
      >
        <span />
        <span />
        <i />
      </motion.div>
    </motion.form>
  );
}

export default function ExplorerApp() {
  const reduced = useReducedMotion();
  const viewport = useViewport();
  const [phase, setPhase] = useState("surface");
  const [query, setQuery] = useState("");
  const [selectedPrimaryId, setSelectedPrimaryId] = useState(null);
  const [selectedSecondaryId, setSelectedSecondaryId] = useState(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [muted, setMuted] = useState(false);
  const timers = useRef([]);
  const dragState = useRef(null);

  const selectedPrimaryIndex = PRIMARY_SIGNALS.findIndex((signal) => signal.id === selectedPrimaryId);
  const selectedPrimary = selectedPrimaryIndex >= 0 ? PRIMARY_SIGNALS[selectedPrimaryIndex] : null;
  const primaryRoute = selectedPrimaryIndex >= 0 ? PRIMARY_ROUTES[selectedPrimaryIndex] : null;
  const followups = selectedPrimary ? FOLLOW_UP_SIGNALS[selectedPrimary.id] : [];

  const childRoutes = useMemo(() => {
    if (!primaryRoute) return [];
    return CHILD_PORTAL_OFFSETS.map((offset) => {
      const portal = {
        x: primaryRoute.destination.x + offset.x,
        y: primaryRoute.destination.y + offset.y,
      };
      return {
        portal,
        destination: {
          x: clamp(portal.x + offset.x * 0.72, 220, WORLD.width - 220),
          y: clamp(portal.y + 520, 220, WORLD.height - 240),
        },
      };
    });
  }, [primaryRoute]);

  const selectedSecondaryIndex = followups.findIndex((signal) => signal.id === selectedSecondaryId);
  const selectedSecondary = selectedSecondaryIndex >= 0 ? followups[selectedSecondaryIndex] : null;
  const selectedChildRoute = selectedSecondaryIndex >= 0 ? childRoutes[selectedSecondaryIndex] : null;

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  const schedule = (callback, delay) => {
    const id = window.setTimeout(callback, reduced ? 20 : delay);
    timers.current.push(id);
  };

  useEffect(() => () => {
    timers.current.forEach(window.clearTimeout);
    stopAmbience();
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    clearTimers();
    setQuery((value) => value.trim() || FALLBACK);
    setSelectedPrimaryId(null);
    setSelectedSecondaryId(null);
    setLook({ x: 0, y: 0 });
    setPhase("diving");
    playDive();
    schedule(() => {
      setPhase("hub");
      playEmissions();
    }, 1800);
  };

  const handlePrimary = (signal) => {
    if (phase !== "hub") return;
    clearTimers();
    setSelectedPrimaryId(signal.id);
    setLook({ x: 0, y: 0 });
    setPhase("traveling_primary");
    playReturn(signal.pan);
    schedule(() => {
      setPhase("chamber");
      playEmissions();
    }, 2050);
  };

  const handleSecondary = (signal) => {
    if (phase !== "chamber") return;
    clearTimers();
    setSelectedSecondaryId(signal.id);
    setLook({ x: 0, y: 0 });
    setPhase("traveling_secondary");
    playReturn(signal.pan);
    schedule(() => {
      setPhase("resolved");
      playResolution();
    }, 2050);
  };

  const handleReset = () => {
    clearTimers();
    stopAmbience();
    setPhase("surface");
    setSelectedPrimaryId(null);
    setSelectedSecondaryId(null);
    setLook({ x: 0, y: 0 });
  };

  const worldVisible = PHASES_WITH_WORLD.includes(phase);
  const atHub = phase === "hub";
  const inPrimaryTravel = phase === "traveling_primary";
  const atChamber = phase === "chamber";
  const inSecondaryTravel = phase === "traveling_secondary";
  const resolved = phase === "resolved";
  const canLook = atHub || atChamber || resolved;

  const focus = selectedChildRoute
    ? selectedChildRoute.destination
    : primaryRoute
      ? primaryRoute.destination
      : ROOT;
  const focusScreenY = selectedChildRoute
    ? viewport.height * 0.43
    : primaryRoute
      ? 130
      : phase === "diving" ? viewport.height * 0.55 : viewport.height * 0.37;
  const camera = {
    x: viewport.width / 2 - focus.x,
    y: focusScreenY - focus.y,
  };

  const onPointerDown = (event) => {
    if (!canLook || event.button !== 0 || event.target.closest("button, textarea, form")) return;
    dragState.current = { x: event.clientX, y: event.clientY, look };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onPointerMove = (event) => {
    if (!dragState.current) return;
    setLook({
      x: clamp(dragState.current.look.x + event.clientX - dragState.current.x, -240, 240),
      y: clamp(dragState.current.look.y + event.clientY - dragState.current.y, -190, 190),
    });
  };

  const endDrag = (event) => {
    if (!dragState.current) return;
    dragState.current = null;
    setDragging(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  return (
    <main className={`explorer-app phase-${phase}${dragging ? " is-dragging" : ""}`}>
      <motion.div
        className="world-viewport"
        animate={{
          opacity: worldVisible ? 1 : 0,
          clipPath: phase === "diving"
            ? [
                `ellipse(${Math.min(760, viewport.width * 0.86) / 2}px 39px at 50% 55%)`,
                `ellipse(${Math.min(170, viewport.width * 0.24)}px ${Math.min(260, viewport.height * 0.32)}px at 50% 55%)`,
                `ellipse(${viewport.width * 1.08}px ${viewport.height * 1.08}px at 50% 55%)`,
              ]
            : worldVisible
              ? `ellipse(${viewport.width * 1.08}px ${viewport.height * 1.08}px at 50% 55%)`
              : `ellipse(0px 0px at 50% 55%)`,
        }}
        style={{ clipPath: phase === "surface" ? `ellipse(0px 0px at 50% 55%)` : undefined }}
        transition={{ duration: phase === "diving" ? 1.8 : 0.7 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <motion.div
          className="world-camera-v2"
          animate={{ x: camera.x, y: camera.y }}
          transition={{ duration: reduced ? 0.01 : selectedPrimaryId || selectedSecondaryId ? 2.05 : 1.35, ease: [0.18, 0.76, 0.12, 1] }}
        >
          <motion.div
            className="world-look"
            animate={{ x: look.x, y: look.y }}
            transition={dragging ? { duration: 0 } : { type: "spring", stiffness: 95, damping: 18 }}
          >
            <WorldArtwork />

            <svg className="route-layer" viewBox={`0 0 ${WORLD.width} ${WORLD.height}`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <filter id="route-gold-glow" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="13" />
                </filter>
              </defs>
              {PRIMARY_SIGNALS.map((signal, index) => (
                <RouteLine
                  key={signal.id}
                  start={ROOT}
                  portal={PRIMARY_ROUTES[index].portal}
                  end={PRIMARY_ROUTES[index].destination}
                  visible={["hub", "traveling_primary", "chamber", "traveling_secondary", "resolved"].includes(phase)}
                  selected={selectedPrimaryId === signal.id}
                  dimmed={Boolean(selectedPrimaryId) && selectedPrimaryId !== signal.id}
                  traveling={inPrimaryTravel}
                  delay={index * 0.1}
                  reduced={reduced}
                />
              ))}
              {primaryRoute && followups.map((signal, index) => (
                <RouteLine
                  key={signal.id}
                  start={primaryRoute.destination}
                  portal={childRoutes[index].portal}
                  end={childRoutes[index].destination}
                  visible={["chamber", "traveling_secondary", "resolved"].includes(phase)}
                  selected={selectedSecondaryId === signal.id}
                  dimmed={Boolean(selectedSecondaryId) && selectedSecondaryId !== signal.id}
                  traveling={inSecondaryTravel}
                  delay={index * 0.1}
                  reduced={reduced}
                />
              ))}
            </svg>

            <RootInscription query={query || FALLBACK} visible={["diving", "hub", "traveling_primary", "chamber", "traveling_secondary", "resolved"].includes(phase)} />

            {PRIMARY_SIGNALS.map((signal, index) => (
              <RoutePortal
                key={signal.id}
                signal={signal}
                index={index}
                point={PRIMARY_ROUTES[index].portal}
                visible={atHub || inPrimaryTravel}
                enabled={atHub}
                selected={selectedPrimaryId === signal.id}
                dimmed={Boolean(selectedPrimaryId) && selectedPrimaryId !== signal.id}
                onSelect={handlePrimary}
                onHover={(item) => playHover(item.pan)}
                action="走这条路"
              />
            ))}

            <ChamberInscription
              signal={selectedPrimary}
              point={primaryRoute?.destination || ROOT}
              visible={atChamber || inSecondaryTravel}
              nextPrompt="拖动看看四周，再选一条路。"
            />

            {primaryRoute && followups.map((signal, index) => (
              <RoutePortal
                key={signal.id}
                signal={signal}
                index={index}
                point={childRoutes[index].portal}
                visible={atChamber || inSecondaryTravel}
                enabled={atChamber}
                selected={selectedSecondaryId === signal.id}
                dimmed={Boolean(selectedSecondaryId) && selectedSecondaryId !== signal.id}
                onSelect={handleSecondary}
                onHover={(item) => playHover(item.pan)}
                action="继续往下走"
              />
            ))}

            <FinalInscription
              signal={selectedSecondary}
              point={selectedChildRoute?.destination || ROOT}
              visible={resolved}
              onReset={handleReset}
            />
          </motion.div>
        </motion.div>

        <div className="world-vignette" aria-hidden="true" />
        <div className="world-grain" aria-hidden="true" />
      </motion.div>

      <motion.header className="explorer-header" animate={{ color: worldVisible ? "rgba(238,234,222,.6)" : "rgba(18,18,15,.52)" }}>
        <span>DEEP SIGNAL</span>
        <button type="button" onClick={() => setMuted(toggleMute())}>{muted ? "声音关" : "声音开"}</button>
        {worldVisible && phase !== "diving" && <button type="button" onClick={handleReset}>返回表层</button>}
      </motion.header>

      <AnimatePresence>
        {phase === "surface" && (
          <motion.section className="surface-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -14 }}>
            <small>在问题形成以前</small>
            <h1>说一点你感受到的。</h1>
            <p>它还不必是一个问题。</p>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(phase === "surface" || phase === "diving") && (
          <EntryPortal
            phase={phase}
            query={query}
            setQuery={setQuery}
            onSubmit={handleSubmit}
            viewport={viewport}
            reduced={reduced}
          />
        )}
      </AnimatePresence>

      {worldVisible && phase !== "diving" && (
        <>
          <MiniMap
            selectedPrimaryIndex={selectedPrimaryIndex}
            primaryRoute={primaryRoute}
            childRoute={selectedChildRoute}
            resolved={resolved}
          />
          <aside className="depth-rail" aria-label="探索深度">
            <span className="is-passed">入口</span>
            <i className={atHub || inPrimaryTravel || atChamber || inSecondaryTravel || resolved ? "is-active" : ""} />
            <span className={atChamber || inSecondaryTravel || resolved ? "is-passed" : ""}>洞室</span>
            <i className={atChamber || inSecondaryTravel || resolved ? "is-active" : ""} />
            <span className={resolved ? "is-passed" : ""}>问题</span>
          </aside>
          <div className="explore-instruction">
            <span>{inPrimaryTravel || inSecondaryTravel ? "正在沿金线前往下一处" : resolved ? "金线保留了你走过的路" : "拖动看四周 · 点一条路前往"}</span>
            {(look.x !== 0 || look.y !== 0) && <button type="button" onClick={() => setLook({ x: 0, y: 0 })}>回到路径中心</button>}
          </div>
        </>
      )}
    </main>
  );
}
