import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  playDive,
  playEmissions,
  playHover,
  playResolution,
  playReturn,
  stopAmbience,
  toggleMute,
} from "./audio";
import MembraneWorld from "./MembraneWorld";

const ROOT = { x: 720, y: 450 };

export const PRIMARY_SIGNALS = [
  {
    id: "language",
    x: 350,
    y: 230,
    title: "寻找一种风格",
    detail: "你也许正在等待一个可以准确命名的视觉方向。",
    result: "我不是没有审美，而是还没有遇到足够具体、能让我作出反应的东西。",
    pan: -0.62,
  },
  {
    id: "agency",
    x: 1080,
    y: 245,
    title: "寻找参与感",
    detail: "你在意的可能不是画面本身，而是自己能否改变它。",
    result: "我寻找的不是一张好看的静态图，而是一个会回应我、让我想继续参与的体验。",
    pan: 0.62,
  },
  {
    id: "surprise",
    x: 1070,
    y: 665,
    title: "等待一个意外",
    detail: "你也许不想提前定义结果，而是在等待某个真正打破预期的瞬间。",
    result: "我需要的不是更多可预测的方案，而是一个仍然保留未知、能够让我意外的过程。",
    pan: 0.56,
  },
  {
    id: "stakes",
    x: 345,
    y: 680,
    title: "害怕它太平庸",
    detail: "你可能已经见过太多正确但没有生命力的设计。",
    result: "我不是不知道什么好看，而是不愿意再接受一个只有正确形式、没有真实生命力的作品。",
    pan: -0.58,
  },
];

export const FOLLOW_UP_SIGNALS = {
  language: [
    { id: "language-material", x: 350, y: 230, title: "也许缺的是材质", detail: "氛围不只来自配色，也来自粗糙、透明、颗粒与光如何停留。", result: "怎样用光、颗粒与不完全清晰的材质，让界面像一个可以进入的地方，而不是一层漂亮皮肤？", pan: -0.62 },
    { id: "language-restraint", x: 1080, y: 245, title: "也许缺的是克制", detail: "真正的神秘感通常来自没有被立刻展示出来的部分。", result: "怎样让界面只泄露恰好足够的线索，使用户愿意主动靠近，而不是一次看完所有设计？", pan: 0.62 },
    { id: "language-tension", x: 1070, y: 665, title: "也许缺的是张力", detail: "纯洁与深暗、安静与回响之间的冲突，可能比统一风格更有生命力。", result: "怎样让白色表层与灰黑深处形成真正的心理落差，使一次输入像跨过边界而不是切换页面？", pan: 0.56 },
    { id: "language-memory", x: 345, y: 680, title: "也许缺的是记忆", detail: "风格会被忘记，但用户亲手留下的痕迹可能不会。", result: "怎样让每次探索留下独特的视觉残迹，使用户离开后仍记得自己曾触碰过这个世界？", pan: -0.58 },
  ],
  agency: [
    { id: "agency-control", x: 350, y: 230, title: "我想改变走向", detail: "参与感可能来自选择不只切换内容，而是真的改变后续世界。", result: "怎样让用户不只是选择内容，而是通过每次选择改变这个世界接下来如何回应？", pan: -0.62 },
    { id: "agency-immediacy", x: 1080, y: 245, title: "我想被立刻回应", detail: "太迟的反馈会像结果展示；及时的反馈才像真的触碰。", result: "怎样让反馈在用户行动后的半秒内发生，使他们确信自己真正触碰到了系统？", pan: 0.62 },
    { id: "agency-consequence", x: 1070, y: 665, title: "我想留下后果", detail: "如果一切都能撤销，选择就很难拥有重量。", result: "怎样让每个选择留下不可逆的痕迹，让用户的参与被这个世界记住？", pan: 0.56 },
    { id: "agency-coauthor", x: 345, y: 680, title: "我想与它共同创造", detail: "最深的参与也许不是控制系统，而是和另一个意志协商。", result: "怎样让系统保留自己的意志，同时把最终结果交给用户与它共同生成？", pan: -0.58 },
  ],
  surprise: [
    { id: "surprise-hidden", x: 350, y: 230, title: "隐藏一部分规则", detail: "当规则不能被一眼看完，人会开始试探它的边界。", result: "怎样隐藏一部分交互规则，让用户通过自己的行动逐渐理解这个世界，而不是阅读说明？", pan: -0.62 },
    { id: "surprise-emergence", x: 1080, y: 245, title: "让结果慢慢显形", detail: "意外不一定来自突变，也可能来自某种东西逐步变得可见。", result: "怎样让结果在多次选择之后才逐渐显形，使用户意识到早先的微小动作一直在累积？", pan: 0.62 },
    { id: "surprise-chance", x: 1070, y: 665, title: "允许偶然介入", detail: "完全可控的系统很可靠，但不会真正令人意外。", result: "怎样引入有边界的偶然性，让同一个人再次进入时也无法完全复刻上一次旅程？", pan: 0.56 },
    { id: "surprise-rupture", x: 345, y: 680, title: "打破一次预期", detail: "最有力的瞬间，可能是系统突然不再按照此前的方式回应。", result: "怎样在用户已经学会交互规律后有意打破一次，让那个瞬间重新唤醒注意力？", pan: -0.58 },
  ],
  stakes: [
    { id: "stakes-specificity", x: 350, y: 230, title: "它需要更具体", detail: "平庸常常不是能力问题，而是作品试图对所有人都成立。", result: "怎样只为一个真实而具体的困境设计，使作品宁可强烈地打动少数人，也不成为所有人都能接受的平均值？", pan: -0.62 },
    { id: "stakes-fragility", x: 1080, y: 245, title: "它需要暴露脆弱", detail: "过度完整会像产品模板；某种不确定反而让人感到作者真的在场。", result: "怎样保留作品中尚未被驯服的脆弱部分，让用户感到它正在冒险而不是完成任务？", pan: 0.62 },
    { id: "stakes-evidence", x: 1070, y: 665, title: "它需要真实证据", detail: "一个真实用户的反应，往往比十句宏大的概念更有重量。", result: "怎样让作品保存并呈现真实用户从模糊到清晰的变化，让价值被看见而不是被宣称？", pan: 0.56 },
    { id: "stakes-unfinished", x: 345, y: 680, title: "它需要留白", detail: "如果作品替用户说完所有话，用户就没有进入其中的位置。", result: "怎样让最终结果保持一处有意义的未完成，邀请用户用自己的判断把它补上？", pan: -0.58 },
  ],
};

const DISTANT_PATHS = [
  "M -90 120 C 180 90, 210 520, 510 550",
  "M 260 -80 C 410 180, 690 70, 820 300",
  "M 1180 -70 C 970 120, 1220 410, 1500 360",
  "M 1510 760 C 1210 720, 1200 500, 970 530",
  "M 1140 980 C 1050 790, 780 820, 690 610",
  "M 140 960 C 310 770, 170 640, -70 700",
  "M -120 380 C 150 360, 250 150, 480 130",
  "M 940 850 C 1110 710, 1310 930, 1530 840",
];

const FALLBACK_QUERY = "我不知道什么样的设计会打动我。";

function curveFor(signal, reversed = false) {
  const dx = signal.x - ROOT.x;
  const dy = signal.y - ROOT.y;
  const c1 = { x: ROOT.x + dx * 0.34, y: ROOT.y + dy * 0.08 };
  const c2 = { x: signal.x - dx * 0.2, y: signal.y - dy * 0.08 };

  if (reversed) {
    return `M ${signal.x} ${signal.y} C ${c2.x} ${c2.y}, ${c1.x} ${c1.y}, ${ROOT.x} ${ROOT.y}`;
  }
  return `M ${ROOT.x} ${ROOT.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${signal.x} ${signal.y}`;
}

function Surface({ query, setQuery, onSubmit }) {
  return (
    <motion.section
      key="surface"
      className="surface"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
    >
      <header className="surface-header">
        <span>DEEP SIGNAL</span>
        <span>深层信号</span>
      </header>

      <div className="surface-center">
        <motion.div
          className="surface-intro"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12 }}
        >
          <p className="eyebrow">在问题形成以前</p>
          <h1>说一点你感受到的。</h1>
          <p className="surface-subtitle">它还不必是一个问题。</p>
        </motion.div>

        <motion.form
          layoutId="signal-portal"
          className="signal-input-shell"
          onSubmit={onSubmit}
          transition={{ duration: 1.22, ease: [0.68, 0, 0.18, 1] }}
        >
          <textarea
            aria-label="输入尚未成形的问题"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={FALLBACK_QUERY}
            rows={1}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                onSubmit(event);
              }
            }}
          />
          <button type="submit" aria-label="进入深层信号">
            <span>进入</span>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          </button>
        </motion.form>
      </div>

      <footer className="surface-footer">
        <span>一次实验性对话</span>
        <span>声音开启时体验更完整</span>
      </footer>
    </motion.section>
  );
}

function Portal({ phase, query }) {
  if (phase !== "diving") return null;
  return (
    <motion.div
      layoutId="signal-portal"
      className="portal-cover"
      transition={{ duration: 1.22, ease: [0.68, 0, 0.18, 1] }}
    >
      <motion.p
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: [0, 0, 0.72], scale: [0.98, 0.98, 1] }}
        transition={{ duration: 1.1, times: [0, 0.62, 1] }}
      >
        {query}
      </motion.p>
    </motion.div>
  );
}

function SignalPath({ signal, phase, selectedId, reduceMotion }) {
  const emitted = ["emitting", "listening", "returning", "reframing", "resolved"].includes(phase);
  const selected = selectedId === signal.id;
  const hasSelection = Boolean(selectedId);
  const dimmed = hasSelection && !selected;

  return (
    <g>
      <motion.path
        d={curveFor(signal)}
        className="signal-path signal-path--base"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{
          pathLength: emitted ? 1 : 0,
          opacity: emitted ? (dimmed ? 0.13 : selected ? 0.22 : 0.52) : 0,
        }}
        transition={{
          pathLength: { duration: reduceMotion ? 0.01 : 1.05, delay: signal.id === "language" ? 0 : 0.12 },
          opacity: { duration: 0.65 },
        }}
      />

      {selected && (
        <>
          <motion.path
            d={curveFor(signal, true)}
            className="signal-path signal-path--gold signal-path--halo"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.62, 0.28] }}
            transition={{ duration: reduceMotion ? 0.01 : 1.12, ease: [0.34, 0.02, 0.2, 1] }}
          />
          <motion.path
            d={curveFor(signal, true)}
            className="signal-path signal-path--gold"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduceMotion ? 0.01 : 1.12, ease: [0.34, 0.02, 0.2, 1] }}
          />
        </>
      )}
    </g>
  );
}

function SignalNode({ signal, index, depth, phase, selectedId, onSelect, onHover, reduceMotion }) {
  const visible = ["emitting", "listening", "returning", "reframing", "resolved"].includes(phase);
  const selected = selectedId === signal.id;
  const dimmed = selectedId && !selected;
  const enabled = phase === "listening";

  return (
    <motion.button
      type="button"
      className={`signal-node${selected ? " is-selected" : ""}${dimmed ? " is-dimmed" : ""}`}
      style={{ left: `${(signal.x / 1440) * 100}%`, top: `${(signal.y / 900) * 100}%` }}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{
        opacity: visible ? (dimmed ? 0.24 : 1) : 0,
        scale: selected ? 1.035 : visible ? 1 : 0.94,
      }}
      transition={{ duration: reduceMotion ? 0.01 : 0.75, delay: visible && !selectedId ? 0.62 : 0 }}
      disabled={!enabled}
      onPointerEnter={() => enabled && onHover(signal)}
      onClick={() => onSelect(signal)}
    >
      <span className="node-corners" aria-hidden="true" />
      <span className="node-index">SIGNAL / 0{index + 1}</span>
      <strong>{signal.title}</strong>
      <span className="node-detail">{signal.detail}</span>
      <span className="node-action">{depth === 1 ? "感受这个方向" : "让它成为问题"}</span>
    </motion.button>
  );
}

function LegacyDeepWorld({ phase, query, signals, depth, selectedId, onSelect, onHover, onContinue, onReset, muted, onMute }) {
  const reduceMotion = useReducedMotion();
  const selected = signals.find((signal) => signal.id === selectedId);
  const revealed = ["reframing", "resolved"].includes(phase);
  const active = phase !== "surface";
  const camera = selected
    ? {
        x: -(selected.x - ROOT.x) * 0.055,
        y: -(selected.y - ROOT.y) * 0.055,
        scale: 1.018,
      }
    : { x: 0, y: 0, scale: 1 };

  return (
    <motion.section
      className="deep-world"
      aria-hidden={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: active ? 0.55 : 0.3 }}
    >
      <div className={`world-atmosphere${selected ? " is-resonating" : ""}`} />
      <div className="world-grain" />
      <motion.div
        className="world-stage"
        animate={{ x: camera.x, y: camera.y, scale: camera.scale }}
        transition={{ duration: reduceMotion ? 0.01 : 1.35, ease: [0.22, 0.72, 0.18, 1] }}
      >
        <svg className="signal-map" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="signal-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="12" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="root-aura">
              <stop offset="0%" stopColor="#d6b878" stopOpacity="0.22" />
              <stop offset="72%" stopColor="#d6b878" stopOpacity="0.025" />
              <stop offset="100%" stopColor="#d6b878" stopOpacity="0" />
            </radialGradient>
          </defs>

          <motion.g
            className="distant-signal-field"
            initial={{ opacity: 0 }}
            animate={{ opacity: ["emitting", "listening", "returning", "reframing", "resolved"].includes(phase) ? 1 : 0 }}
            transition={{ duration: 1.8 }}
          >
            {DISTANT_PATHS.map((path) => <path key={path} d={path} />)}
          </motion.g>

          {signals.map((signal) => (
            <SignalPath
              key={signal.id}
              signal={signal}
              phase={phase}
              selectedId={selectedId}
              reduceMotion={reduceMotion}
            />
          ))}

          <motion.circle
            cx={ROOT.x}
            cy={ROOT.y}
            r="132"
            fill="url(#root-aura)"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: revealed ? 1 : 0, scale: revealed ? 1 : 0.7 }}
            transition={{ duration: reduceMotion ? 0.01 : 1.3 }}
          />
        </svg>

        <div className="node-layer">
          <motion.div
            className={`root-signal${revealed ? " is-resolved" : ""}`}
            style={{ left: `${(ROOT.x / 1440) * 100}%`, top: `${(ROOT.y / 900) * 100}%` }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{
              opacity: ["arrived", "emitting", "listening", "returning", "reframing", "resolved"].includes(phase)
                ? 1
                : 0,
              scale: ["arrived", "emitting", "listening", "returning", "reframing", "resolved"].includes(phase)
                ? 1
                : 0.94,
            }}
            transition={{ duration: reduceMotion ? 0.01 : 0.85 }}
          >
            <span className="root-label">ORIGIN SIGNAL</span>
            <AnimatePresence mode="wait">
              <motion.p
                key={revealed ? selected?.result : query}
                initial={{ opacity: 0, y: 7, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -5, filter: "blur(4px)" }}
                transition={{ duration: reduceMotion ? 0.01 : 0.8 }}
              >
                {revealed ? selected?.result : query}
              </motion.p>
            </AnimatePresence>
            <span className="root-state">
              {revealed
                ? depth === 1 ? "已接收到一次真实回响" : "已形成一个可以继续探索的问题"
                : phase === "listening" ? "等待回响" : "正在向未知处发出探测"}
            </span>
          </motion.div>

          {signals.map((signal, index) => (
            <SignalNode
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
      </motion.div>

      <motion.div
        className="depth-indicator"
        initial={{ opacity: 0 }}
        animate={{ opacity: ["listening", "returning", "reframing", "resolved"].includes(phase) ? 1 : 0 }}
      >
        <span>DEPTH 0{depth}</span>
        <i />
        <span>{phase === "listening" ? "LISTENING" : phase.toUpperCase()}</span>
      </motion.div>

      <motion.div
        className="world-controls"
        initial={{ opacity: 0 }}
        animate={{ opacity: active && phase !== "diving" ? 1 : 0 }}
      >
        <button type="button" onClick={onMute} aria-label={muted ? "开启声音" : "关闭声音"}>
          {muted ? "声音关闭" : "声音开启"}
        </button>
        <button type="button" onClick={onReset}>返回表层</button>
      </motion.div>

      <AnimatePresence>
        {phase === "resolved" && (
          <motion.div
            className="resolution-note"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span>{depth === 1 ? "本轮收到的信号" : "可带走的问题"}</span>
            <p>
              {depth === 1
                ? "这不是答案，而是一条比刚才更清晰的线索。沿着它继续，看看真正的问题在哪里。"
                : "现在它已经足够具体，可以拿去搜索、询问、访谈，或者直接做出第一个实验。"}
            </p>
            <button type="button" onClick={depth === 1 ? onContinue : onReset}>
              {depth === 1 ? "沿此信号继续下潜" : "带着问题返回表层"}
              <span aria-hidden="true">→</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function DeepWorld({ phase, query, signals, depth, selectedId, onSelect, onHover, onContinue, onReset, muted, onMute }) {
  const active = phase !== "surface";

  return (
    <motion.section
      className="deep-world deep-world--spatial"
      aria-hidden={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: active ? 0.8 : 0.3 }}
    >
      <MembraneWorld
        phase={phase}
        query={query}
        signals={signals}
        depth={depth}
        selectedId={selectedId}
        onSelect={onSelect}
        onHover={onHover}
      />

      <motion.div
        className="world-controls"
        initial={{ opacity: 0 }}
        animate={{ opacity: active && phase !== "diving" ? 1 : 0 }}
      >
        <button type="button" onClick={onMute} aria-label={muted ? "开启声音" : "关闭声音"}>
          {muted ? "声音关闭" : "声音开启"}
        </button>
        <button type="button" onClick={onReset}>返回表层</button>
      </motion.div>

      <AnimatePresence>
        {phase === "resolved" && (
          <motion.div
            className="resolution-note"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span>{depth === 1 ? "本轮收到的信号" : "可带走的问题"}</span>
            <p>
              {depth === 1
                ? "这不是答案，而是一条比刚才更清晰的线索。沿着它继续，看看真正的问题在哪里。"
                : "现在它已经足够具体，可以拿去搜索、询问、访谈，或者直接做出第一个实验。"}
            </p>
            <button type="button" onClick={depth === 1 ? onContinue : onReset}>
              {depth === 1 ? "沿此信号继续下潜" : "带着问题返回表层"}
              <span aria-hidden="true">→</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

export default function App() {
  const [phase, setPhase] = useState("surface");
  const [query, setQuery] = useState("");
  const [originText, setOriginText] = useState(FALLBACK_QUERY);
  const [depth, setDepth] = useState(1);
  const [firstChoiceId, setFirstChoiceId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [muted, setMuted] = useState(false);
  const timers = useRef([]);

  const resolvedQuery = useMemo(() => query.trim() || FALLBACK_QUERY, [query]);
  const activeSignals = useMemo(
    () => depth === 1 ? PRIMARY_SIGNALS : FOLLOW_UP_SIGNALS[firstChoiceId] || PRIMARY_SIGNALS,
    [depth, firstChoiceId],
  );

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const schedule = (callback, delay) => {
    const timer = window.setTimeout(callback, delay);
    timers.current.push(timer);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    clearTimers();
    setSelectedId(null);
    setDepth(1);
    setFirstChoiceId(null);
    setQuery(resolvedQuery);
    setOriginText(resolvedQuery);
    setPhase("diving");
    playDive();

    schedule(() => setPhase("arrived"), 1260);
    schedule(() => {
      setPhase("emitting");
      playEmissions();
    }, 1850);
    schedule(() => setPhase("listening"), 3250);
  };

  const handleSelect = (signal) => {
    if (phase !== "listening") return;
    clearTimers();
    setSelectedId(signal.id);
    setPhase("returning");
    playReturn(signal.pan);
    schedule(() => setPhase("reframing"), 1180);
    schedule(() => {
      setPhase("resolved");
      playResolution();
    }, 2050);
  };

  const handleContinue = () => {
    const selected = activeSignals.find((signal) => signal.id === selectedId);
    if (!selected || depth !== 1) return;
    clearTimers();
    setFirstChoiceId(selected.id);
    setOriginText(selected.result);
    setDepth(2);
    setSelectedId(null);
    setPhase("emitting");
    playEmissions();
    schedule(() => setPhase("listening"), 1450);
  };

  const handleReset = () => {
    clearTimers();
    stopAmbience();
    setPhase("surface");
    setSelectedId(null);
    setDepth(1);
    setFirstChoiceId(null);
  };

  const handleMute = () => {
    setMuted(toggleMute());
  };

  return (
    <LayoutGroup id="deep-signal">
      <main className={`app phase-${phase}`}>
        <DeepWorld
          phase={phase}
          query={originText}
          signals={activeSignals}
          depth={depth}
          selectedId={selectedId}
          onSelect={handleSelect}
          onHover={(signal) => playHover(signal.pan)}
          onContinue={handleContinue}
          onReset={handleReset}
          muted={muted}
          onMute={handleMute}
        />

        <AnimatePresence mode="sync">
          {phase === "surface" && (
            <Surface key="surface" query={query} setQuery={setQuery} onSubmit={handleSubmit} />
          )}
          <Portal key="portal" phase={phase} query={resolvedQuery} />
        </AnimatePresence>
      </main>
    </LayoutGroup>
  );
}
