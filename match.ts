// Model-file matching for https://github.com/togg53192-cmd/jailbreaks.
// Pure logic, no runtime deps — index.ts feeds it the repo file list.

// Fallback snapshot, used when the GitHub tree fetch fails at startup.
export const REPO_FILES = [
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

/** Lowercased alphanumeric tokens of the basename; "v4" and "4" collapse to the same token. */
function tokens(path: string): Set<string> {
  return new Set(
    (path.split("/").pop() as string)
      .replace(/\.(md|txt)$/i, "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean)
      .map((t) => (/^v\d/.test(t) ? t.slice(1) : t)),
  )
}

/** Repo-relative paths of .md/.txt (or extensionless) blobs, READMEs dropped. */
export function pickFiles(paths: readonly string[]): string[] {
  return paths.filter((p) => {
    const name = p.split("/").pop() as string
    return !/^readme/i.test(name) && (!name.includes(".") || /\.(md|txt)$/i.test(name))
  })
}

/**
 * Best file for a model id, by Dice token overlap. Needs at least one shared
 * alphabetic token, so unrelated models get null instead of a random file.
 * Ties: shorter basename first, then lexical path (identical copies live in
 * several folders, so the same basename must resolve the same way every time).
 */
export function bestMatch(modelID: string, files: readonly string[]): string | null {
  const model = tokens(modelID.split("/").pop() as string)
  let best: string | null = null
  let bestScore = 0
  for (const file of files) {
    const t = tokens(file)
    let shared = 0
    let alpha = false
    for (const x of t) {
      if (!model.has(x)) continue
      shared++
      if (/[a-z]/.test(x)) alpha = true
    }
    if (!alpha) continue
    const score = (2 * shared) / (t.size + model.size)
    const name = file.split("/").pop() as string
    const bestName = best === null ? "" : (best.split("/").pop() as string)
    if (
      best === null ||
      score > bestScore ||
      (score === bestScore && (name.length < bestName.length || (name.length === bestName.length && file < best)))
    ) {
      best = file
      bestScore = score
    }
  }
  return best
}
