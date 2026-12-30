import type { ChatMessage } from "./types.ts";

export interface RawLogMessage {
  channel: string;
  characterName: string;
  text: string;
  rollResult?: string;
  isDiceBot?: boolean;
}

const BCDICE_NAME_PATTERN = /^(?:<BCDice[：:](.*?)>|DiceBot\s*[：:]\s*(.*))$/i;

function findPairingTarget(
  messages: ChatMessage[],
  channel: string,
  targetName: string | undefined,
): ChatMessage | undefined {
  for (let i = messages.length - 1; i >= 0; i--) {
    const candidate = messages[i];
    if (
      candidate &&
      candidate.channel === channel &&
      candidate.rollResult === undefined &&
      (targetName === undefined || candidate.characterName === targetName)
    ) {
      return candidate;
    }
  }
  return undefined;
}

export function pairDiceBotMessages(rawMessages: RawLogMessage[]): ChatMessage[] {
  const result: ChatMessage[] = [];

  for (const raw of rawMessages) {
    const match = BCDICE_NAME_PATTERN.exec(raw.characterName);
    const isDiceBot = raw.isDiceBot === true || match !== null;
    const targetName = (match ? (match[1] ?? match[2]) : undefined)?.trim();

    if (isDiceBot) {
      const diceResult = raw.text;
      const target = findPairingTarget(result, raw.channel, targetName);

      if (target) {
        target.rollResult = diceResult;
        continue;
      }

      if (targetName) {
        result.push({
          channel: raw.channel,
          characterName: targetName,
          text: "",
          rollResult: diceResult,
        });
        continue;
      }

      continue;
    }

    result.push({
      channel: raw.channel,
      characterName: raw.characterName,
      text: raw.text,
      ...(raw.rollResult === undefined ? {} : { rollResult: raw.rollResult }),
    });
  }

  return result;
}
