import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { HOME_SERVICE_DEPARTMENTS, HOME_SERVICE_SPECIALTIES, MAX_SPECIALTIES_PER_PROVIDER, specialtySelectionError } from "../../src/services";

describe("provider service selection", () => {
  test("one service inside one group is accepted", () => {
    assert.equal(specialtySelectionError(["PAINTING"]), null);
    assert.equal(specialtySelectionError(["SOLAR"]), null);
  });

  test("nothing selected, or an unknown service, is rejected", () => {
    assert.ok(specialtySelectionError([]));
    assert.ok(specialtySelectionError(["WINDOW_CLEANING"]));
  });

  test("services from two groups are rejected, for example Painting with Plumbing", () => {
    assert.match(specialtySelectionError(["PAINTING", "PLUMBING"]) ?? "", /more than one group/);
  });

  test("two services in the same group are rejected while the limit is one", () => {
    assert.equal(MAX_SPECIALTIES_PER_PROVIDER, 1);
    assert.ok(specialtySelectionError(["PAINTING", "FURNITURE"]));
    assert.ok(specialtySelectionError(["PAINTING", "PAINTING"]));
  });

  test("every service group has at least one service, and every service belongs to a group", () => {
    for (const group of HOME_SERVICE_DEPARTMENTS) {
      assert.ok(HOME_SERVICE_SPECIALTIES.some((item) => item.department === group.value), group.value);
    }
    const groups = new Set<string>(HOME_SERVICE_DEPARTMENTS.map((group) => group.value));
    for (const item of HOME_SERVICE_SPECIALTIES) assert.ok(groups.has(item.department), item.value);
  });
});
