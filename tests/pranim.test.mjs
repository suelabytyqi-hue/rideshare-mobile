import test from "node:test";
import assert from "node:assert/strict";
import { evaluateRequestAcceptance } from "../lib/requestAcceptance.mjs";

test("pranimi i vlefshem konsumon nje vend", () => {
  const result = evaluateRequestAcceptance({
    tripOwnerId: "Dritoni",
    actorId: "Dritoni",
    availableSeats: 1,
    requestStatus: "nepritje",
  });

  assert.equal(result.allowed, true);
  assert.equal(result.status, 200);
  assert.equal(result.remainingSeats, 0);
});

test("vendi i fundit i zene refuzon K2 me konflikt", () => {
  const result = evaluateRequestAcceptance({
    tripOwnerId: "Dritoni",
    actorId: "Dritoni",
    availableSeats: 0,
    requestStatus: "nepritje",
  });

  assert.equal(result.allowed, false);
  assert.equal(result.status, 409);
  assert.equal(result.remainingSeats, 0);
});

test("shoferi tjeter nuk ka leje", () => {
  const result = evaluateRequestAcceptance({
    tripOwnerId: "Dritoni",
    actorId: "Beni",
    availableSeats: 1,
    requestStatus: "nepritje",
  });

  assert.equal(result.allowed, false);
  assert.equal(result.status, 403);
  assert.equal(result.remainingSeats, 1);
});
