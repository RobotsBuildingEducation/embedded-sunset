import test from "node:test";
import assert from "node:assert/strict";
import {
  applyPassPayload,
  availablePasses,
  buildInviteUrl,
  canRedeemInvite,
  canStillEarn,
  emptyPassStatus,
  guestPassState,
  hasMintedPasses,
  isFinalRedeemError,
  isPassActive,
  isPastTutorial,
  nextPassAction,
  passDaysLeft,
} from "./invitePassModel.js";

const DAY = 24 * 60 * 60 * 1000;
const NOW = 1_800_000_000_000;
const fromServer = (extra = {}) => ({
  ...emptyPassStatus(),
  fromServer: true,
  ...extra,
});
const ready = { accountReady: true, patreonResolved: true };

test("a payload updates the status and keeps codes it leaves out", () => {
  const passes = [{ code: "RBE-AAAA-AAAA", status: "active" }];
  const signed = applyPassPayload(
    emptyPassStatus(),
    { serverNowMs: NOW, freeAccessUntilMs: NOW + DAY, passes },
    { nowMs: NOW },
  );
  const plain = applyPassPayload(
    signed,
    { serverNowMs: NOW, freeAccessUntilMs: NOW + 2 * DAY },
    { nowMs: NOW },
  );
  assert.equal(plain.fromServer, true);
  assert.equal(plain.passes, passes);
  assert.equal(plain.freeAccessUntilMs, NOW + 2 * DAY);
});

test("a pass read from Nostr is not mistaken for a server answer", () => {
  const status = applyPassPayload(emptyPassStatus(), {
    freeAccessUntilMs: NOW + DAY,
    starterClaimed: true,
  });
  assert.equal(status.fromServer, false);
  assert.equal(isPassActive(status, NOW), true);
  assert.equal(canRedeemInvite(status), false);
});

test("expiry follows the server clock, not a wrong device clock", () => {
  const deviceNow = NOW - 3 * DAY;
  const status = applyPassPayload(
    emptyPassStatus(),
    { serverNowMs: NOW, freeAccessUntilMs: NOW - 1 },
    { nowMs: deviceNow },
  );
  assert.equal(isPassActive(status, deviceNow), false);
  assert.equal(passDaysLeft(status, deviceNow), 0);
  assert.equal(
    passDaysLeft({ ...status, freeAccessUntilMs: NOW + 6 * DAY + 1 }, deviceNow),
    7,
  );
});

test("nothing is collected before the account or its access is known", () => {
  const context = { status: fromServer(), hasFinishedTutorial: true };
  assert.equal(nextPassAction({ ...context, patreonResolved: true }), null);
  assert.equal(nextPassAction({ ...context, accountReady: true }), null);
  assert.equal(
    nextPassAction({ ...ready, status: emptyPassStatus(), hasFinishedTutorial: true }),
    null,
  );
});

test("finishing the tutorial claims the starter pass once", () => {
  const context = { ...ready, hasFinishedTutorial: true };
  assert.equal(nextPassAction({ ...ready, status: fromServer() }), null);
  assert.equal(
    nextPassAction({ ...context, status: fromServer() }),
    "claim-starter",
  );
  assert.equal(
    nextPassAction({ ...context, status: fromServer({ starterClaimed: true }) }),
    null,
  );
});

test("a friend's gift is redeemed first and activated by the first task", () => {
  const pendingCode = "RBE-7K9D-2M4X";
  assert.equal(
    nextPassAction({
      ...ready,
      status: fromServer(),
      pendingCode,
      hasFinishedTutorial: true,
    }),
    "redeem",
  );
  const redeemed = fromServer({ inviteRedeemed: true, activationPending: true });
  assert.equal(nextPassAction({ ...ready, status: redeemed }), null);
  assert.equal(
    nextPassAction({ ...ready, status: redeemed, hasFinishedTutorial: true }),
    "activate",
  );
});

test("subscribers get one gift, never spend a code, and still reward a friend", () => {
  const member = { ...ready, patreonVerified: true };
  assert.equal(nextPassAction({ ...member, status: fromServer() }), "claim-gift");
  assert.equal(
    nextPassAction({ ...member, status: fromServer(), pendingCode: "RBE-7K9D-2M4X" }),
    "claim-gift",
  );
  for (const had of [{ savedDays: 15 }, { starterClaimed: true }, { inviteRedeemed: true }]) {
    assert.equal(
      nextPassAction({ ...member, hasFinishedTutorial: true, status: fromServer(had) }),
      null,
    );
  }
  assert.equal(
    nextPassAction({
      ...member,
      hasFinishedTutorial: true,
      status: fromServer({ inviteRedeemed: true, activationPending: true }),
    }),
    "activate",
  );
});

test("saved days start once the subscription has ended", () => {
  const saving = fromServer({ savedDays: 30 });
  const past = { ...ready, hasFinishedTutorial: true };
  assert.equal(nextPassAction({ ...past, status: saving }), "claim-starter");
  assert.equal(
    nextPassAction({ ...past, status: saving, patreonResolved: false }),
    null,
  );
  // The codes were handed out already, and an invite cannot be added on top.
  assert.equal(hasMintedPasses(saving), true);
  assert.equal(canRedeemInvite(saving), false);
});

test("guest pass helpers", () => {
  const pass = { code: "RBE-AAAA-AAAA", status: "active" };
  assert.equal(guestPassState(pass), "available");
  assert.equal(guestPassState(pass, [pass.code]), "sent");
  assert.equal(guestPassState({ ...pass, status: "redeemed" }), "waiting");
  assert.equal(
    guestPassState({ ...pass, status: "redeemed", bonusUnavailable: true }),
    "joined",
  );
  assert.equal(guestPassState({ ...pass, status: "credited" }), "credited");
  assert.equal(guestPassState({ ...pass, status: "expired" }), "expired");
  assert.deepEqual(availablePasses({ passes: null }), []);
  assert.equal(availablePasses({ passes: [pass, { status: "credited" }] }).length, 1);
  assert.equal(hasMintedPasses(fromServer()), false);
  assert.equal(
    hasMintedPasses(fromServer({ inviteRedeemed: true, activationPending: true })),
    false,
  );
  assert.equal(hasMintedPasses(fromServer({ inviteRedeemed: true })), true);
  assert.equal(canStillEarn(fromServer({ referralCreditsCount: 3 })), false);
  assert.equal(
    buildInviteUrl("RBE-AAAA-AAAA", "https://robotsbuildingeducation.com"),
    "https://robotsbuildingeducation.com/?invite=RBE-AAAA-AAAA",
  );
  assert.equal(isFinalRedeemError("code_used"), true);
  assert.equal(isFinalRedeemError("network"), false);
});

test("the tutorial counts as finished at the paywall and beyond", () => {
  for (const step of ["subscription", "award", 10, "10", 80]) {
    assert.equal(isPastTutorial(step, 9), true, String(step));
  }
  for (const step of [0, 9, "9", null, undefined, "onboarding"]) {
    assert.equal(isPastTutorial(step, 9), false, String(step));
  }
});
