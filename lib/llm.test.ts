import { describe, expect, it, vi } from "vitest";
import { parseJsonReply, stripFences } from "./llm";

describe("stripFences", () => {
  it("removes a JSON code fence", () => {
    expect(stripFences('```json\n{"word":"hello"}\n```')).toBe(
      '{"word":"hello"}',
    );
  });
});

describe("parseJsonReply", () => {
  it("parses valid JSON", () => {
    expect(parseJsonReply('{"ok":true}', "friendly error")).toEqual({ ok: true });
  });

  it("recovers JSON surrounded by prose", () => {
    expect(
      parseJsonReply('Here is the result: {"word":"hello"} Done.', "friendly error"),
    ).toEqual({ word: "hello" });
  });

  it("throws the friendly error when no JSON is present", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => parseJsonReply("not JSON", "Please retry.")).toThrow(
      "Please retry.",
    );
    log.mockRestore();
  });
});
