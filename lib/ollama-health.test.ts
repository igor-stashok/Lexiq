import { afterEach, describe, expect, it, vi } from "vitest";
import { checkOllamaHealth } from "./llm";

afterEach(() => vi.unstubAllGlobals());

describe("checkOllamaHealth", () => {
  it("queries Ollama and returns installed model names", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ models: [{ name: "qwen3.5:9b" }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(checkOllamaHealth("http://127.0.0.1:11434/")).resolves.toEqual({
      available: true,
      models: ["qwen3.5:9b"],
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:11434/api/tags",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it("returns a readable error when Ollama cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("connection refused")));

    await expect(checkOllamaHealth("http://127.0.0.1:11434")).rejects.toThrow(
      "Ollama is not reachable at http://127.0.0.1:11434. Start Ollama and retry.",
    );
  });
});
