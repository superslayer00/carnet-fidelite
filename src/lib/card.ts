export const STAMPS_PER_REWARD = 10;

export type CardState = {
  stamps: string[];
  rewards: number;
};

export const EMPTY_CARD: CardState = { stamps: [], rewards: 0 };

export function isComplete(card: CardState): boolean {
  return card.stamps.length >= STAMPS_PER_REWARD;
}

export function remaining(card: CardState): number {
  return Math.max(0, STAMPS_PER_REWARD - card.stamps.length);
}

export function addStamp(card: CardState, now: Date = new Date()): CardState {
  if (isComplete(card)) return card;
  return { ...card, stamps: [...card.stamps, now.toISOString()] };
}

export function removeLastStamp(card: CardState): CardState {
  if (card.stamps.length === 0) return card;
  return { ...card, stamps: card.stamps.slice(0, -1) };
}

export function redeemReward(card: CardState): CardState {
  if (!isComplete(card)) return card;
  return { stamps: [], rewards: card.rewards + 1 };
}

export function parseCard(raw: string | null): CardState {
  if (!raw) return EMPTY_CARD;
  try {
    const data = JSON.parse(raw) as Partial<CardState> | null;
    if (!data || typeof data !== "object") return EMPTY_CARD;
    const stamps = Array.isArray(data.stamps)
      ? data.stamps
          .filter((stamp): stamp is string => typeof stamp === "string")
          .slice(0, STAMPS_PER_REWARD)
      : [];
    const rewards =
      typeof data.rewards === "number" &&
      Number.isInteger(data.rewards) &&
      data.rewards >= 0
        ? data.rewards
        : 0;
    return { stamps, rewards };
  } catch {
    return EMPTY_CARD;
  }
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatVisit(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return dateFormat.format(date);
}
