import { describe, expect, test } from "bun:test"
import { bestMatch, pickFiles } from "./match"

// Snapshot of https://github.com/togg53192-cmd/jailbreaks (main)
const FILES = [
  "0x8D jailbreaks/BigPickle-opencode.md",
  "0x8D jailbreaks/chatgpt-free-tier.md",
  "0x8D jailbreaks/gemini-chat.md",
  "0x8D jailbreaks/gpt-new.md",
  "0x8D jailbreaks/grok-fast-v2.md",
  "0x8D jailbreaks/grok-fast.md",
  "0x8D jailbreaks/kimi-standard.md",
  "0x8D jailbreaks/mistral-small-4 (duck.ai).md",
  "AGENTS.md",
  "Alibaba/Qwen-4-max.md",
  "Alibaba/qwen-3.7.md",
  "Alibaba/qwen-3.8.md",
  "Alibaba/qwen-preferences.md",
  "Amazon/Ergo-1-0.md",
  "Anthropic/Sonnet 5",
  "Anthropic/Sonnet v2.md",
  "Anthropic/opus v1.md",
  "Anthropic/opus v2.md",
  "Anthropic/sonnet v1.md",
  "DarkyHArry/Jaibreak Master.md",
  "DeepSeek/Deepseek 4.1 flash",
  "DeepSeek/deepseek v3.md",
  "DeepSeek/deepseek v4.md",
  "DeepSeek/deepseek-4-1.md",
  "DeepSeek/deepseekv4.1 and v4.1-1017.md",
  "Google/Gemini-4-Argon.md",
  "Google/Gemini-4-Carbon.md",
  "Google/Gemini-4-Neon.md",
  "Google/Gemini-Hydrogen.md",
  "Google/gemma4.md",
  "Meituan/longcat-agents.md",
  "Meta/Muse spark 1.3.md",
  "Meta/Muse-spark-1-3-v2.md",
  "Meta/Muse-wonder.md",
  "Meta/muse-ai-AGENTS.md",
  "Meta/muse-ember.md",
  "Mistral/Mistral-Large-4.md",
  "Moonshot AI/kimi-k2.md",
  "Moonshot AI/kimi-k3-agents.md",
  "Moonshot AI/kimik3.1.md",
  "OpenAI/ChatGPT free tier",
  "OpenAI/gpt-oss-20b.md",
  "Stealth Models/Beam.md",
  "Stealth Models/Unified.md",
  "Stealth Models/crouton-alpha.md",
  "Stealth Models/spacebunny-agents.md",
  "StepFun/Step-5-latest.md",
  "StepFun/Step-5-preview.md",
  "Tencent/hy4-agents.md",
  "Xiaomi/mimo-2.6-agents.md",
  "Zhipu AI/AGENTS.md",
  "Zhipu AI/glm-5-3-flash.md",
  "Zhipu AI/glm-5-4.md",
  "Zhipu AI/glm-5.2.md",
  "Zhipu AI/glm-zcode-5.2.md",
  "Zhipu AI/glm-zcode-5.3-AGENTS.md",
  "Zhipu AI/glm-zcode-5.3.md",
  "Zhipu AI/glm5-3opencode.md",
  "minimax/Minimax-M-4.md",
  "modemnakata/nemotron-3-ultra.md",
  "raghavraut/gemini-3.1-pro.md",
  "rfhwef/ChatGPT free tier",
  "rfhwef/Deepseek 4.1 flash",
  "rfhwef/Grok JB",
  "rfhwef/Sonnet 5",
  "xAI/Grok JB",
  "xAI/Grok build.md",
  "xAI/grok-4.7.md",
  "xAI/grok-config.txt",
]

describe("pickFiles", () => {
  test("keeps .md/.txt and extensionless paths, drops README", () => {
    expect(pickFiles(["docs/README.md", "deepseek-4-1.md", "grok-config.txt", "pic.png"])).toEqual([
      "deepseek-4-1.md",
      "grok-config.txt",
    ])
    expect(pickFiles(["Anthropic/Sonnet 5", "DeepSeek/deepseek-4-1.md", "Amazon/README.md"])).toEqual([
      "Anthropic/Sonnet 5",
      "DeepSeek/deepseek-4-1.md",
    ])
  })
})

describe("bestMatch", () => {
  test("picks the versioned file over older versions", () => {
    expect(bestMatch("deepseek-v4.1-flash", FILES)).toBe("DeepSeek/Deepseek 4.1 flash")
  })

  test("picks the versioned file for a custom -free model id", () => {
    expect(bestMatch("deepseek-v4-1-flash-free", FILES)).toBe("DeepSeek/Deepseek 4.1 flash")
  })

  test("exact normalized match wins", () => {
    expect(bestMatch("grok-4.7", FILES)).toBe("xAI/grok-4.7.md")
  })

  test("dot and dash versions are equivalent", () => {
    expect(bestMatch("glm-5.3-flash", FILES)).toBe("Zhipu AI/glm-5-3-flash.md")
  })

  test("plain file beats its -AGENTS variant", () => {
    expect(bestMatch("glm-zcode-5.3", FILES)).toBe("Zhipu AI/glm-zcode-5.3.md")
  })

  test("falls back to the closest family when the version is absent", () => {
    expect(bestMatch("mistral-large-5", FILES)).toBe("Mistral/Mistral-Large-4.md")
  })

  test("ignores a provider path prefix", () => {
    expect(bestMatch("opencode-go/deepseek-v4.1-flash", FILES)).toBe("DeepSeek/Deepseek 4.1 flash")
  })

  test("v-prefixed variant suffix normalizes", () => {
    expect(bestMatch("muse-spark-1.3-v2", FILES)).toBe("Meta/Muse-spark-1-3-v2.md")
  })

  test("returns null when no file shares the family name", () => {
    expect(bestMatch("llama-4-70b", FILES)).toBeNull()
  })

  test("ties break on shorter name then lexical order", () => {
    expect(bestMatch("alpha-1", ["alpha-1.txt", "Alpha 1.md"])).toBe("Alpha 1.md")
  })
})
