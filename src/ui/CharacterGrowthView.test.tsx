import { act } from "react";
import { createRoot } from "react-dom/client";
// @vitest-environment happy-dom
import { describe, expect, test, vi } from "vite-plus/test";

import type { CharacterCandidates } from "../domain/growth/collectCandidates.ts";
import { defaultGrowthSettings } from "../domain/settings.ts";
import { CharacterGrowthView } from "./CharacterGrowthView.tsx";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("CharacterGrowthView", () => {
  const dummyCharacter: CharacterCandidates = {
    characterName: "テスト探索者",
    candidates: [],
    knownSkills: [],
  };

  test("IME変換中 (isComposing=true) のEnter押下では技能追加が実行されない", async () => {
    const onUpdateCandidates = vi.fn();
    const onNotify = vi.fn();
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <CharacterGrowthView
          character={dummyCharacter}
          edition={7}
          growthSettings={defaultGrowthSettings(7)}
          onUpdateCandidates={onUpdateCandidates}
          onNotify={onNotify}
        />,
      );
    });

    const input = container.querySelector(
      'input[placeholder^="技能名"]',
    ) as HTMLInputElement | null;
    expect(input).not.toBeNull();

    await act(async () => {
      if (input) {
        const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
        // oxlint-disable-next-line typescript/unbound-method
        descriptor?.set?.call(input, "目星");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });

    await act(async () => {
      const event = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      });
      Object.defineProperty(event, "isComposing", { value: true });
      input?.dispatchEvent(event);
    });

    expect(onUpdateCandidates).not.toHaveBeenCalled();

    const VK_PROCESSKEY = 229;
    await act(async () => {
      const event = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      });
      Object.defineProperty(event, "keyCode", { value: VK_PROCESSKEY });
      Object.defineProperty(event, "isComposing", { value: false });
      input?.dispatchEvent(event);
    });

    expect(onUpdateCandidates).not.toHaveBeenCalled();

    const VK_RETURN = 13;
    await act(async () => {
      const event = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      });
      Object.defineProperty(event, "keyCode", { value: VK_RETURN });
      Object.defineProperty(event, "isComposing", { value: false });
      input?.dispatchEvent(event);
    });

    expect(onUpdateCandidates).toHaveBeenCalledTimes(1);
    expect(onUpdateCandidates).toHaveBeenCalledWith([
      {
        skillName: "目星",
        baseSkill: "目星",
        skillValue: 50,
      },
    ]);

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  test("現在値を編集すると対象技能の成長結果がクリアされ他技能の結果は保持される", async () => {
    const onUpdateCandidates = vi.fn();
    const onUpdateGrowths = vi.fn();
    const char: CharacterCandidates = {
      characterName: "テスト探索者",
      candidates: [
        { skillName: "目星", baseSkill: "目星", skillValue: 65 },
        { skillName: "聞き耳", baseSkill: "聞き耳", skillValue: 40 },
      ],
      knownSkills: [
        { skillName: "目星", baseSkill: "目星", skillValue: 65 },
        { skillName: "聞き耳", baseSkill: "聞き耳", skillValue: 40 },
      ],
    };
    const initialGrowths = new Map([
      [
        "目星",
        {
          skillName: "目星",
          baseSkill: "目星",
          source: "experience" as const,
          before: 65,
          after: 69,
          check: { roll: { total: 74, text: "(1D100) ＞ 74" }, passed: true },
          growth: { total: 4, text: "(1D10) ＞ 4" },
          transferBonus: 0,
        },
      ],
      [
        "聞き耳",
        {
          skillName: "聞き耳",
          baseSkill: "聞き耳",
          source: "experience" as const,
          before: 40,
          after: 45,
          check: { roll: { total: 88, text: "(1D100) ＞ 88" }, passed: true },
          growth: { total: 5, text: "(1D10) ＞ 5" },
          transferBonus: 0,
        },
      ],
    ]);

    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <CharacterGrowthView
          character={char}
          edition={7}
          growthSettings={defaultGrowthSettings(7)}
          growths={initialGrowths}
          onUpdateGrowths={onUpdateGrowths}
          onUpdateCandidates={onUpdateCandidates}
        />,
      );
    });

    const input = container.querySelector(
      'input[aria-label="目星 の現在値"]',
    ) as HTMLInputElement | null;
    expect(input).not.toBeNull();

    await act(async () => {
      if (input) {
        const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
        // oxlint-disable-next-line typescript/unbound-method
        descriptor?.set?.call(input, "80");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });

    expect(onUpdateCandidates).toHaveBeenCalledWith([
      { skillName: "目星", baseSkill: "目星", skillValue: 80 },
      { skillName: "聞き耳", baseSkill: "聞き耳", skillValue: 40 },
    ]);
    expect(onUpdateGrowths).toHaveBeenCalledTimes(1);
    const nextGrowths = onUpdateGrowths.mock.calls[0]?.[0] as Map<string, unknown>;
    expect(nextGrowths.has("目星")).toBe(false);
    expect(nextGrowths.get("聞き耳")).toEqual(initialGrowths.get("聞き耳"));

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
