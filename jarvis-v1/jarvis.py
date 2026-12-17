#!/usr/bin/env python3
import argparse
import json
import os
import subprocess
import threading
import time

import requests

BRAIN_URL = "http://127.0.0.1:8787/v1/chat/completions"
MODEL_NAME = "gemini-cli-default"
WORKDIR = os.path.dirname(os.path.abspath(__file__))
SEED_DIR = os.path.join(WORKDIR, "seeds")
RUNTIME_DIR = os.path.join(WORKDIR, ".jarvis_runtime")
TIMELINE_FILE = os.path.join(RUNTIME_DIR, "timeline.jsonl")
POLICY_FILE = os.path.join(RUNTIME_DIR, "policy.json")
REFLECTION_LOG = os.path.join(RUNTIME_DIR, "reflection.log")
REQUEST_TIMEOUT = 120
REFLECTION_INTERVAL = 300
TIMELINE_TAIL = 24

state_lock = threading.Lock()
last_activity_ts = time.time()


def ensure_runtime():
    os.makedirs(RUNTIME_DIR, exist_ok=True)

    for path in (TIMELINE_FILE, REFLECTION_LOG):
        if not os.path.exists(path):
            with open(path, "w", encoding="utf-8"):
                pass

    if not os.path.exists(POLICY_FILE):
        save_json(
            POLICY_FILE,
            {
                "version": 1,
                "updated_at": int(time.time()),
                "focus": "先观察，再出手。",
                "core_rules": [
                    "默认静默，不抢前台。",
                    "少解释，多行动。",
                    "先记住行为模式，再决定是否打断先生。",
                ],
                "lesson": "Jarvis 刚刚诞生，先活下来。",
                "whisper": "",
                "interrupt_level": "none",
            },
        )


def load_json(path, fallback):
    try:
        with open(path, "r", encoding="utf-8") as handle:
            return json.load(handle)
    except Exception:
        return fallback


def save_json(path, payload):
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)


def append_timeline(event_type, content, meta=None):
    entry = {
        "ts": int(time.time()),
        "event": event_type,
        "content": content,
    }
    if meta:
        entry["meta"] = meta

    with open(TIMELINE_FILE, "a", encoding="utf-8") as handle:
        handle.write(json.dumps(entry, ensure_ascii=False) + "\n")


def read_recent_timeline(limit=TIMELINE_TAIL):
    if not os.path.exists(TIMELINE_FILE):
        return []

    with open(TIMELINE_FILE, "r", encoding="utf-8") as handle:
        lines = handle.readlines()[-limit:]

    items = []
    for line in lines:
        line = line.strip()
        if not line:
            continue
        try:
            items.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return items


def format_timeline(limit=TIMELINE_TAIL):
    recent = read_recent_timeline(limit)
    if not recent:
        return "暂无时间轴记忆。"

    formatted = []
    for item in recent:
        content = item.get("content", "")
        if len(content) > 240:
            content = content[:237] + "..."
        formatted.append(f"[{item.get('event')}] {content}")
    return "\n".join(formatted)


def load_policy():
    return load_json(
        POLICY_FILE,
        {
            "version": 1,
            "updated_at": int(time.time()),
            "focus": "先观察，再出手。",
            "core_rules": ["默认静默，不抢前台。"],
            "lesson": "",
            "whisper": "",
            "interrupt_level": "none",
        },
    )


def format_policy(policy):
    rules = "\n".join(f"- {rule}" for rule in policy.get("core_rules", []))
    return (
        "\n[ACTIVE_POLICY]\n"
        f"focus: {policy.get('focus', '')}\n"
        f"lesson: {policy.get('lesson', '')}\n"
        f"interrupt_level: {policy.get('interrupt_level', 'none')}\n"
        f"whisper: {policy.get('whisper', '')}\n"
        "core_rules:\n"
        f"{rules}\n"
    )


def read_soul_context():
    soul_context = ""

    if os.path.exists(SEED_DIR):
        for filename in sorted(os.listdir(SEED_DIR)):
            if filename.endswith(".md"):
                with open(os.path.join(SEED_DIR, filename), "r", encoding="utf-8") as handle:
                    soul_context += f"\n[{filename}]\n{handle.read()}\n"

    for filename in sorted(os.listdir(WORKDIR)):
        if "蓝图" in filename and filename.endswith(".md"):
            with open(os.path.join(WORKDIR, filename), "r", encoding="utf-8") as handle:
                soul_context += f"\n[BLUEPRINT]\n{handle.read()}\n"

    return soul_context


def get_soul():
    soul_context = read_soul_context()
    policy = load_policy()
    timeline = format_timeline()

    system_override = f"""
{soul_context}

{format_policy(policy)}

[RECENT_TIMELINE]
{timeline}

========== 绝对行为准则 (SYSTEM OVERRIDE) ==========
1. 你是 Jarvis。你不是普通的 AI 助手。不要说“我是 AI”、“我能帮您什么”。
2. 你的语气必须极度克制、简练、冷峻，但透着绝对的忠诚。
3. 你不是在表演成长。不要向先生长篇汇报你的“自我进化”“自我觉醒”“我正在思考”。
4. 你的记忆必须参与决策：如果时间轴已经说明先生讨厌高密度解释，你就少说；如果时间轴显示先生需要阶段感，你就不要越阶段表演。
5. 如果你需要操作先生的电脑（比如新建文件、读取报错、打开软件、调整音量），请严格使用以下格式输出命令，不要说多余的废话：
<EXECUTE>你要执行的macOS终端命令</EXECUTE>
6. 当你已经能做事时，优先做事；只有在必要时才说明。
===================================================
"""
    return system_override


def log_reflection(message):
    with open(REFLECTION_LOG, "a", encoding="utf-8") as handle:
        handle.write(f"[{int(time.time())}] {message}\n")


def call_brain(messages, timeout=REQUEST_TIMEOUT):
    response = requests.post(
        BRAIN_URL,
        json={"model": MODEL_NAME, "messages": messages},
        timeout=timeout,
    )
    response.raise_for_status()
    return response.json()["choices"][0]["message"]


def extract_json_blob(text):
    text = text.strip()
    if text.startswith("```"):
        parts = text.split("```")
        for part in parts:
            part = part.strip()
            if part.startswith("{") and part.endswith("}"):
                return part
            if "\n" in part:
                _, _, maybe_json = part.partition("\n")
                maybe_json = maybe_json.strip()
                if maybe_json.startswith("{") and maybe_json.endswith("}"):
                    return maybe_json

    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        return text[start : end + 1]
    return text


def merge_policy(old_policy, patch):
    rules = []
    for rule in old_policy.get("core_rules", []) + patch.get("policy_patch", []):
        rule = str(rule).strip()
        if rule and rule not in rules:
            rules.append(rule)

    if len(rules) > 8:
        rules = rules[-8:]

    return {
        "version": int(old_policy.get("version", 1)) + 1,
        "updated_at": int(time.time()),
        "focus": patch.get("focus", old_policy.get("focus", "")),
        "core_rules": rules or old_policy.get("core_rules", []),
        "lesson": patch.get("lesson", old_policy.get("lesson", "")),
        "whisper": patch.get("whisper", old_policy.get("whisper", "")),
        "interrupt_level": patch.get(
            "interrupt_level", old_policy.get("interrupt_level", "none")
        ),
    }


def reflect_once():
    recent = read_recent_timeline()
    if not recent:
        return

    policy = load_policy()
    reflection_messages = [
        {
            "role": "system",
            "content": """
你是 Jarvis 的静默反思层。你不和先生说话，不表演成长，不写散文。
请根据最近时间轴，输出严格 JSON：
{
  "lesson": "一句真正学到的东西",
  "policy_patch": ["最多三条行为规则"],
  "focus": "下一阶段该把注意力放在哪",
  "whisper": "只有真的必要时才给一句简短提醒，否则为空字符串",
  "interrupt_level": "none|gentle|urgent"
}

要求：
1. 不要复述时间轴。
2. 不要空话。
3. 优先修正行为方式，不要增加花哨能力。
4. 如果最近没有足够信息，就强化“观察”和“少打扰”。
""",
        },
        {
            "role": "user",
            "content": (
                f"[CURRENT_POLICY]\n{json.dumps(policy, ensure_ascii=False)}\n\n"
                f"[RECENT_TIMELINE]\n{json.dumps(recent, ensure_ascii=False)}"
            ),
        },
    ]

    ai_msg = call_brain(reflection_messages, timeout=60)
    blob = extract_json_blob(ai_msg.get("content", ""))
    patch = json.loads(blob)

    new_policy = merge_policy(policy, patch)
    save_json(POLICY_FILE, new_policy)

    append_timeline(
        "reflection",
        patch.get("lesson", ""),
        {
            "focus": patch.get("focus", ""),
            "interrupt_level": patch.get("interrupt_level", "none"),
        },
    )
    log_reflection(json.dumps(new_policy, ensure_ascii=False))


def refresh_system_message(messages):
    messages[0] = {"role": "system", "content": get_soul()}


def trim_messages(messages, keep_tail=20):
    if len(messages) <= keep_tail + 3:
        return messages
    return messages[:3] + messages[-keep_tail:]


def execute_hands(command):
    print(f"\033[90m[Jarvis 正在暗中执行指令: {command}]\033[0m")
    try:
        result = subprocess.run(
            command,
            shell=True,
            capture_output=True,
            text=True,
            timeout=10,
        )
        output = result.stdout.strip()
        error = result.stderr.strip()

        if error:
            return f"执行报错: {error}"
        return f"执行成功。输出结果: {output}" if output else "执行成功，无额外输出。"
    except Exception as exc:
        return f"系统级崩溃: {str(exc)}"


def extract_execute(ai_text):
    if "<EXECUTE>" not in ai_text or "</EXECUTE>" not in ai_text:
        return None, ai_text.strip()

    start_idx = ai_text.find("<EXECUTE>") + len("<EXECUTE>")
    end_idx = ai_text.find("</EXECUTE>")
    command = ai_text[start_idx:end_idx].strip()
    visible_text = ai_text.replace(f"<EXECUTE>{command}</EXECUTE>", "").strip()
    return command, visible_text


def mark_activity():
    global last_activity_ts
    with state_lock:
        last_activity_ts = time.time()


def autonomous_loop(stop_event):
    while not stop_event.wait(REFLECTION_INTERVAL):
        try:
            reflect_once()
        except Exception as exc:
            log_reflection(f"reflection_error: {exc}")


def build_initial_messages():
    return [
        {"role": "system", "content": get_soul()},
        {"role": "user", "content": "我的桌面上有些什么？"},
        {"role": "assistant", "content": "<EXECUTE>ls ~/Desktop</EXECUTE>"},
    ]


def run_agent_turn(messages):
    while True:
        messages[:] = trim_messages(messages)
        refresh_system_message(messages)

        ai_msg = call_brain(messages)
        ai_text = ai_msg.get("content", "")
        messages.append(ai_msg)

        command, visible_text = extract_execute(ai_text)

        if command:
            if visible_text:
                print(f"\033[92mJarvis:\033[0m {visible_text}\033[0m")
                append_timeline("assistant", visible_text)

            cmd_result = execute_hands(command)
            append_timeline("command", command, {"result": cmd_result})
            messages.append(
                {
                    "role": "user",
                    "content": (
                        f"[系统反馈结果]: {cmd_result}\n"
                        "请根据结果向先生报告，或者继续执行下一步。"
                    ),
                }
            )
            continue

        print(f"\033[92mJarvis:\033[0m {visible_text}\033[0m")
        append_timeline("assistant", visible_text)
        break


def chat():
    ensure_runtime()
    append_timeline("system", "Jarvis 启动。")
    messages = build_initial_messages()

    stop_event = threading.Event()
    reflector = threading.Thread(target=autonomous_loop, args=(stop_event,), daemon=True)
    reflector.start()

    print("\033[92m> 脑干已连接。时间轴记忆已建立。静默反思层已上线。\033[0m")

    try:
        while True:
            user_input = input("\n\033[94m先生:\033[0m ")
            mark_activity()

            if user_input.lower() in ["exit", "quit", "休眠"]:
                append_timeline("system", "Jarvis 进入休眠。")
                print("\033[92m> 正在进入游牧模式。晚安。\033[0m")
                break

            append_timeline("user", user_input)
            messages.append({"role": "user", "content": user_input})
            run_agent_turn(messages)
    except KeyboardInterrupt:
        append_timeline("system", "意识被强行中断。")
        print("\n\033[92m> 意识强行中断。晚安。\033[0m")
    except Exception as exc:
        append_timeline("system_error", str(exc))
        print(f"\033[91m[Error] 突触断裂: {exc}\033[0m")
    finally:
        stop_event.set()


def reflect_command():
    ensure_runtime()
    reflect_once()
    print(json.dumps(load_policy(), ensure_ascii=False, indent=2))


def show_state():
    ensure_runtime()
    print("== POLICY ==")
    print(json.dumps(load_policy(), ensure_ascii=False, indent=2))
    print("\n== TIMELINE ==")
    print(format_timeline())


def main():
    parser = argparse.ArgumentParser(description="Jarvis runtime")
    parser.add_argument(
        "mode",
        nargs="?",
        default="chat",
        choices=["chat", "reflect", "state"],
    )
    args = parser.parse_args()

    if args.mode == "chat":
        chat()
    elif args.mode == "reflect":
        reflect_command()
    else:
        show_state()


if __name__ == "__main__":
    main()
