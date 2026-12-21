import { describe, expect, it } from "vitest";
import {
  addStamp,
  EMPTY_CARD,
  formatVisit,
  isComplete,
  parseCard,
  redeemReward,
  remaining,
  removeLastStamp,
  STAMPS_PER_REWARD,
  type CardState,
} from "./card";

const day = new Date("2026-12-21T10:30:00.000Z");

function filled(count: number): CardState {
  let card = EMPTY_CARD;
  for (let i = 0; i < count; i += 1) card = addStamp(card, day);
  return card;
}

describe("addStamp", () => {
  it("ajoute un tampon daté", () => {
    const card = addStamp(EMPTY_CARD, day);
    expect(card.stamps).toEqual([day.toISOString()]);
    expect(remaining(card)).toBe(STAMPS_PER_REWARD - 1);
  });

  it("s'arrête quand la carte est complète", () => {
    const card = filled(STAMPS_PER_REWARD);
    expect(isComplete(card)).toBe(true);
    expect(addStamp(card, day)).toBe(card);
  });
});

describe("removeLastStamp", () => {
  it("retire le dernier tampon", () => {
    const card = removeLastStamp(filled(3));
    expect(card.stamps).toHaveLength(2);
  });

  it("ne fait rien sur une carte vide", () => {
    expect(removeLastStamp(EMPTY_CARD)).toBe(EMPTY_CARD);
  });
});

describe("redeemReward", () => {
  it("remet les tampons à zéro et compte la récompense", () => {
    const card = redeemReward(filled(STAMPS_PER_REWARD));
    expect(card).toEqual({ stamps: [], rewards: 1 });
  });

  it("refuse une carte incomplète", () => {
    const card = filled(4);
    expect(redeemReward(card)).toBe(card);
  });
});

describe("parseCard", () => {
  it("relit une carte enregistrée", () => {
    const saved = JSON.stringify(filled(2));
    expect(parseCard(saved)).toEqual(filled(2));
  });

  it("retombe sur une carte vide si les données sont mauvaises", () => {
    for (const raw of [null, "pas du json", "[]", '{"stamps":"x","rewards":-1}', "null"]) {
      expect(parseCard(raw)).toEqual(EMPTY_CARD);
    }
  });

  it("tronque les tampons en trop", () => {
    const raw = JSON.stringify({
      stamps: Array.from({ length: 15 }, () => day.toISOString()),
      rewards: 2,
    });
    expect(parseCard(raw).stamps).toHaveLength(STAMPS_PER_REWARD);
  });
});

describe("formatVisit", () => {
  it("formate une date en français", () => {
    expect(formatVisit(day.toISOString())).toMatch(/décembre/);
  });

  it("renvoie une chaîne vide pour une date invalide", () => {
    expect(formatVisit("n'importe quoi")).toBe("");
  });
});
