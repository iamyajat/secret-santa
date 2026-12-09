export interface ExclusionRule {
  memberA: string;
  memberB: string;
  mutual?: boolean; // default true
}

export interface AssignmentPair {
  santaUid: string;
  gifteeUid: string;
}

export interface FeasibilityResult {
  feasible: boolean;
  reason?: string;
  canAvoidTwoCycles?: boolean;
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildAllowedMap(
  memberIds: string[],
  exclusions: ExclusionRule[]
): Map<string, string[]> {
  const memberSet = new Set(memberIds);
  const blocked = new Map<string, Set<string>>();

  for (const id of memberIds) {
    blocked.set(id, new Set([id])); // Never match with self
  }

  for (const rule of exclusions) {
    if (!memberSet.has(rule.memberA) || !memberSet.has(rule.memberB)) {
      continue;
    }
    blocked.get(rule.memberA)?.add(rule.memberB);
    if (rule.mutual !== false) {
      blocked.get(rule.memberB)?.add(rule.memberA);
    }
  }

  const allowed = new Map<string, string[]>();
  for (const id of memberIds) {
    const forbidden = blocked.get(id)!;
    allowed.set(
      id,
      memberIds.filter((candidate) => !forbidden.has(candidate))
    );
  }
  return allowed;
}

/**
 * Solves for a constrained Secret Santa matching using randomized MRV
 * (Minimum Remaining Values) backtracking.
 *
 * When `avoidTwoCycles` is true (and N >= 4), forbids mutual A <-> B pairs.
 * When `preferSingleCycle` is true, attempts to build a single Hamiltonian cycle
 * through all participants so everyone is part of one continuous gift chain.
 */
function solveBacktracking(
  memberIds: string[],
  allowed: Map<string, string[]>,
  options: { avoidTwoCycles: boolean; singleCycle: boolean; maxSteps?: number }
): AssignmentPair[] | null {
  const n = memberIds.length;
  const maxSteps = options.maxSteps ?? 15000;
  let steps = 0;

  if (options.singleCycle) {
    // Build a single Hamiltonian cycle: start -> ... -> back to start
    const shuffledStarts = shuffle(memberIds);
    const start = shuffledStarts[0];
    const visited = new Set<string>([start]);
    const path: string[] = [start];

    function dfsCycle(current: string): boolean {
      if (++steps > maxSteps) return false;
      if (path.length === n) {
        return allowed.get(current)!.includes(start);
      }

      const candidates = shuffle(
        allowed.get(current)!.filter((next) => !visited.has(next))
      );

      // Warnsdorff-like heuristic: visit nodes with fewer onward options first
      candidates.sort((a, b) => {
        const degA = allowed.get(a)!.filter((x) => !visited.has(x)).length;
        const degB = allowed.get(b)!.filter((x) => !visited.has(x)).length;
        return degA - degB;
      });

      for (const next of candidates) {
        visited.add(next);
        path.push(next);
        if (dfsCycle(next)) return true;
        path.pop();
        visited.delete(next);
      }
      return false;
    }

    if (dfsCycle(start)) {
      const pairs: AssignmentPair[] = [];
      for (let i = 0; i < n; i++) {
        pairs.push({
          santaUid: path[i],
          gifteeUid: path[(i + 1) % n],
        });
      }
      return pairs;
    }
    return null;
  }

  // General constrained derangement via MRV backtracking
  const assigned = new Map<string, string>();
  const usedGiftees = new Set<string>();
  const randomizedAllowed = new Map<string, string[]>();
  for (const id of memberIds) {
    randomizedAllowed.set(id, shuffle(allowed.get(id)!));
  }

  function backtrack(): boolean {
    if (++steps > maxSteps) return false;
    if (assigned.size === n) return true;

    // Pick unassigned Santa with the fewest currently valid Giftees (MRV)
    let chosenSanta: string | null = null;
    let chosenCandidates: string[] = [];
    let minCount = Infinity;

    for (const santa of memberIds) {
      if (assigned.has(santa)) continue;
      const valid = randomizedAllowed.get(santa)!.filter((giftee) => {
        if (usedGiftees.has(giftee)) return false;
        if (options.avoidTwoCycles && assigned.get(giftee) === santa) {
          return false;
        }
        return true;
      });

      if (valid.length === 0) return false; // Dead end — prune immediately
      if (valid.length < minCount) {
        minCount = valid.length;
        chosenSanta = santa;
        chosenCandidates = valid;
        if (minCount === 1) break;
      }
    }

    if (!chosenSanta) return false;

    for (const giftee of chosenCandidates) {
      assigned.set(chosenSanta, giftee);
      usedGiftees.add(giftee);
      if (backtrack()) return true;
      assigned.delete(chosenSanta);
      usedGiftees.delete(giftee);
    }
    return false;
  }

  if (backtrack()) {
    return memberIds.map((santaUid) => ({
      santaUid,
      gifteeUid: assigned.get(santaUid)!,
    }));
  }
  return null;
}

/**
 * Checks whether a valid Secret Santa assignment exists for the given members and exclusions.
 */
export function checkMatchingFeasibility(
  memberIds: string[],
  exclusions: ExclusionRule[] = []
): FeasibilityResult {
  const uniqueIds = Array.from(new Set(memberIds));
  if (uniqueIds.length < 3) {
    return {
      feasible: false,
      reason: "A Secret Santa cabin needs at least 3 members to spin the machine!",
    };
  }

  const allowed = buildAllowedMap(uniqueIds, exclusions);

  // Fast out-degree / in-degree sanity check
  const inDegree = new Map<string, number>();
  for (const id of uniqueIds) inDegree.set(id, 0);

  for (const [santa, giftees] of allowed.entries()) {
    if (giftees.length === 0) {
      return {
        feasible: false,
        reason: "One member has been excluded from giving to everyone else. Remove an exclusion rule to continue.",
      };
    }
    for (const g of giftees) {
      inDegree.set(g, (inDegree.get(g) ?? 0) + 1);
    }
    void santa;
  }

  for (const count of inDegree.values()) {
    if (count === 0) {
      return {
        feasible: false,
        reason: "One member cannot receive a gift from anyone due to the current exclusion rules.",
      };
    }
  }

  const avoidTwo = uniqueIds.length >= 4;
  if (
    avoidTwo &&
    solveBacktracking(uniqueIds, allowed, {
      avoidTwoCycles: true,
      singleCycle: false,
      maxSteps: 20000,
    })
  ) {
    return { feasible: true, canAvoidTwoCycles: true };
  }

  if (
    solveBacktracking(uniqueIds, allowed, {
      avoidTwoCycles: false,
      singleCycle: false,
      maxSteps: 30000,
    })
  ) {
    return { feasible: true, canAvoidTwoCycles: false };
  }

  return {
    feasible: false,
    reason:
      "The current exclusion rules create a mathematical deadlock—no valid Secret Santa loop exists. Try relaxing one exclusion.",
  };
}

/**
 * Generates a randomized valid Secret Santa matching.
 *
 * Strategy:
 * 1. Try a single Hamiltonian cycle (best holiday chain — zero sub-loops).
 * 2. Fallback to a valid derangement with no 2-cycles (if N >= 4).
 * 3. Fallback to any valid constrained derangement.
 */
export function generateSecretSantaMatches(
  memberIds: string[],
  exclusions: ExclusionRule[] = []
): AssignmentPair[] {
  const uniqueIds = Array.from(new Set(memberIds));
  if (uniqueIds.length < 3) {
    throw new Error("At least 3 members are required to draw Secret Santa matches.");
  }

  const allowed = buildAllowedMap(uniqueIds, exclusions);

  // 1. Prefer a single continuous gift cycle
  const singleCycle = solveBacktracking(uniqueIds, allowed, {
    avoidTwoCycles: true,
    singleCycle: true,
    maxSteps: 12000,
  });
  if (singleCycle) return singleCycle;

  // 2. Prefer no 2-person mutual swaps when N >= 4
  if (uniqueIds.length >= 4) {
    const noTwoCycles = solveBacktracking(uniqueIds, allowed, {
      avoidTwoCycles: true,
      singleCycle: false,
      maxSteps: 20000,
    });
    if (noTwoCycles) return noTwoCycles;
  }

  // 3. Any valid constrained derangement
  const anyValid = solveBacktracking(uniqueIds, allowed, {
    avoidTwoCycles: false,
    singleCycle: false,
    maxSteps: 35000,
  });
  if (anyValid) return anyValid;

  throw new Error(
    "Impossible to match with current exclusions. Please relax at least one exclusion rule."
  );
}
