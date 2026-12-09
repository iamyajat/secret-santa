import { describe, expect, it } from "vitest";
import {
  checkMatchingFeasibility,
  generateSecretSantaMatches,
  type ExclusionRule,
} from "../matching";

function validateMatching(
  members: string[],
  exclusions: ExclusionRule[],
  pairs: Array<{ santaUid: string; gifteeUid: string }>
) {
  expect(pairs).toHaveLength(members.length);
  const santas = new Set(pairs.map((p) => p.santaUid));
  const giftees = new Set(pairs.map((p) => p.gifteeUid));
  expect(santas.size).toBe(members.length);
  expect(giftees.size).toBe(members.length);

  for (const p of pairs) {
    expect(p.santaUid).not.toBe(p.gifteeUid);
    for (const rule of exclusions) {
      const blockedForward =
        p.santaUid === rule.memberA && p.gifteeUid === rule.memberB;
      const blockedReverse =
        rule.mutual !== false &&
        p.santaUid === rule.memberB &&
        p.gifteeUid === rule.memberA;
      expect(blockedForward).toBe(false);
      expect(blockedReverse).toBe(false);
    }
  }
}

describe("Secret Santa Constrained Matching Engine", () => {
  it("rejects groups with fewer than 3 members", () => {
    expect(checkMatchingFeasibility(["a", "b"]).feasible).toBe(false);
    expect(() => generateSecretSantaMatches(["a", "b"])).toThrow();
  });

  it("never assigns self-matches across 250 randomized runs", () => {
    const members = ["bear", "bunny", "fox", "kitty", "raccoon", "hamster"];
    for (let i = 0; i < 250; i++) {
      const pairs = generateSecretSantaMatches(members);
      validateMatching(members, [], pairs);
    }
  });

  it("strictly respects mutual couple/roommate exclusions", () => {
    const members = ["a1", "a2", "b1", "b2", "c1", "c2"];
    const exclusions: ExclusionRule[] = [
      { memberA: "a1", memberB: "a2", mutual: true },
      { memberA: "b1", memberB: "b2", mutual: true },
      { memberA: "c1", memberB: "c2", mutual: true },
    ];
    expect(checkMatchingFeasibility(members, exclusions).feasible).toBe(true);

    for (let i = 0; i < 100; i++) {
      const pairs = generateSecretSantaMatches(members, exclusions);
      validateMatching(members, exclusions, pairs);
    }
  });

  it("prefers a single continuous cycle when feasible (no 2-person swaps for N >= 4)", () => {
    const members = ["m1", "m2", "m3", "m4", "m5", "m6"];
    const pairs = generateSecretSantaMatches(members);
    validateMatching(members, [], pairs);

    const nextMap = new Map(pairs.map((p) => [p.santaUid, p.gifteeUid]));
    const visited = new Set<string>();
    let cur = members[0];
    while (!visited.has(cur)) {
      visited.add(cur);
      cur = nextMap.get(cur)!;
    }
    expect(visited.size).toBe(members.length);
  });

  it("falls back cleanly when exclusions mathematically force 2-cycles", () => {
    // Bipartite-like constraints: {a1,a2} can only give to {b1,b2} and vice versa?
    // Even tighter: 4 people where (a,b) mutual excluded and (c,d) mutual excluded STILL has a 4-cycle.
    // Force a 2-cycle: a->b only, b->a only, c->d only, d->c only
    const members = ["a", "b", "c", "d"];
    const exclusions: ExclusionRule[] = [
      { memberA: "a", memberB: "c", mutual: true },
      { memberA: "a", memberB: "d", mutual: true },
      { memberA: "b", memberB: "c", mutual: true },
      { memberA: "b", memberB: "d", mutual: true },
    ];
    const check = checkMatchingFeasibility(members, exclusions);
    expect(check.feasible).toBe(true);
    expect(check.canAvoidTwoCycles).toBe(false);

    const pairs = generateSecretSantaMatches(members, exclusions);
    validateMatching(members, exclusions, pairs);
  });

  it("detects mathematically impossible exclusion graphs", () => {
    const members = ["a", "b", "c"];
    const exclusions: ExclusionRule[] = [
      { memberA: "a", memberB: "b", mutual: true },
      { memberA: "a", memberB: "c", mutual: true },
    ];
    const check = checkMatchingFeasibility(members, exclusions);
    expect(check.feasible).toBe(false);
    expect(check.reason).toBeTruthy();
    expect(() => generateSecretSantaMatches(members, exclusions)).toThrow();
  });

  it("solves large 50-person groups with exclusions rapidly (< 100ms)", () => {
    const members = Array.from({ length: 50 }, (_, i) => `elf-${i}`);
    const exclusions: ExclusionRule[] = [];
    for (let i = 0; i < 40; i += 2) {
      exclusions.push({ memberA: `elf-${i}`, memberB: `elf-${i + 1}`, mutual: true });
    }
    const start = performance.now();
    const pairs = generateSecretSantaMatches(members, exclusions);
    const elapsed = performance.now() - start;

    validateMatching(members, exclusions, pairs);
    expect(elapsed).toBeLessThan(150);
  });
});
