import { describe, expect, it } from "vitest";
import {
  serializeAnonymousMail,
  serializeCabinForMember,
  type RawAnonymousMessage,
  type RawCabin,
} from "../secrecy";

const baseCabin: RawCabin = {
  _id: "cabin-123",
  code: "HOLLY-404",
  name: "The Holly Jolly Crew",
  leaderUid: "uid-leader",
  status: "LOCKED",
  rules: {
    budget: "$20 max",
    currency: "USD",
    theme: "Cozy & Quirky",
    notes: "Wrap it nicely!",
  },
  members: [
    { uid: "uid-leader", nickname: "Barnaby", critterId: "barnaby-bear", joinedAt: new Date() },
    { uid: "uid-pip", nickname: "Pip", critterId: "pip-bunny", joinedAt: new Date() },
    { uid: "uid-ollie", nickname: "Ollie", critterId: "ollie-fox", joinedAt: new Date() },
  ],
  exclusions: [],
  assignments: [
    { santaUid: "uid-leader", gifteeUid: "uid-pip", revealedAt: new Date(), giftStatus: "BOUGHT" },
    { santaUid: "uid-pip", gifteeUid: "uid-ollie", revealedAt: null, giftStatus: "IDEA" },
    { santaUid: "uid-ollie", gifteeUid: "uid-leader", revealedAt: null, giftStatus: "WRAPPED" },
  ],
  drawRound: 1,
};

describe("Blind-Leader Secrecy & Anonymous Mail Redaction", () => {
  it("never leaks assignments to the Cabin Leader while status is LOCKED", () => {
    const serialized = serializeCabinForMember(baseCabin, "uid-leader");
    expect(serialized.isLeader).toBe(true);
    expect(serialized.revealedChain).toBeNull();
    expect(JSON.stringify(serialized)).not.toContain("gifteeUid");
    expect(serialized.progress.revealedCount).toBe(1);
    expect(serialized.progress.wrappedOrDoneCount).toBe(1);
  });

  it("reveals the full chain only when status is REVEALED (Gift Day)", () => {
    const revealedCabin: RawCabin = { ...baseCabin, status: "REVEALED" };
    const serialized = serializeCabinForMember(revealedCabin, "uid-pip");
    expect(serialized.revealedChain).toHaveLength(3);
  });

  it("strictly redacts santaUid from incoming Secret Santa mail before Gift Day", () => {
    const messages: RawAnonymousMessage[] = [
      {
        _id: "m1",
        cabinId: "cabin-123",
        drawRound: 1,
        santaUid: "uid-ollie",
        gifteeUid: "uid-leader",
        senderRole: "SANTA",
        body: "Do you like cinnamon socks?",
        readByRecipient: false,
        createdAt: new Date(),
      },
      {
        _id: "m2",
        cabinId: "cabin-123",
        drawRound: 1,
        santaUid: "uid-leader",
        gifteeUid: "uid-pip",
        senderRole: "SANTA",
        body: "What tea do you like?",
        readByRecipient: true,
        createdAt: new Date(),
      },
    ];

    const secretMail = serializeAnonymousMail(messages, "uid-leader", false);
    expect(secretMail.fromSanta).toHaveLength(1);
    expect(secretMail.fromSanta[0].revealedSantaUid).toBeUndefined();
    expect(JSON.stringify(secretMail.fromSanta)).not.toContain("uid-ollie");

    expect(secretMail.toGiftee).toHaveLength(1);
    expect(secretMail.toGiftee[0].isMine).toBe(true);

    const giftDayMail = serializeAnonymousMail(messages, "uid-leader", true);
    expect(giftDayMail.fromSanta[0].revealedSantaUid).toBe("uid-ollie");
  });
});
