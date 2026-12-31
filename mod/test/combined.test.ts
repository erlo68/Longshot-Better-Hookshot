import type { FakeGame, Tests } from "longshot/testing";
import { sightEffects } from "../src/effects.ts";
import { rangeRequest } from "../src/range.ts";

const [point, green, beam, alternate] = sightEffects;

function start(game: FakeGame) {
  game.allowGrappleBounces().allowGrappleReach().enterMap("test-field", { age: "adult" });
}

function state(game: FakeGame) {
  return {
    contacts: [game.grappleContact("hookshot"), game.grappleContact("longshot")],
    ranges: [game.grappleReach("hookshot"), game.grappleReach("longshot")],
    sight: [game.particleName(point), game.particleName(beam)],
  };
}

function expected(surface: boolean, hookshot = 100, longshot = 100, effects = surface) {
  return {
    contacts: [surface, surface],
    ranges: [hookshot, longshot],
    sight: effects ? [green, alternate] : [point, beam],
  };
}

export default {
  "the sight uses four separate exact names": {
    fake: true, run: async (game, assert) => {
      start(game);
      await game.frames(2);
      assert.equal(new Set(sightEffects).size, 4);
      for (const effect of sightEffects) {
        assert.ok(/^[A-Za-z0-9_.-]{1,63}$/.test(effect));
        assert.equal(effect.toLowerCase().includes("placeholder"), false);
      }
      assert.equal(game.faults.length, 0);
    },
  },
  "normal targets with double reach, wood, then back to the original ranges": {
    fake: true, run: async (game, assert) => {
      start(game);
      game.setSetting("anySurface", false).setSetting("hookshotRange", 200).setSetting("longshotRange", 200);
      await game.frames(2);
      assert.deepEqual(state(game), expected(false, 200, 200));
      for (const tool of ["hookshot", "longshot"] as const) {
        assert.equal(game.grappleContact(tool, { material: "wood" }), false);
        assert.ok(game.grappleContact(tool, { result: "latch" }));
      }
      game.setSetting("addWood", true).setSetting("hookshotRange", 100);
      await game.frames(2);
      assert.deepEqual(state(game), expected(false, 100, 200));
      game.setSetting("longshotRange", 100);
      await game.frames(2);
      assert.deepEqual(state(game), expected(false));
      for (const tool of ["hookshot", "longshot"] as const) {
        assert.ok(game.grappleContact(tool, { material: "wood" }));
        assert.equal(game.grappleContact(tool, { material: "metal" }), false);
        assert.equal(game.grappleContact(tool), false);
      }
      assert.equal(game.faults.length, 0);
    },
  },
  "Add wood preserves normal latches, nonwood bounces and unmodified particle mappings": {
    fake: true, run: async (game, assert) => {
      start(game);
      await game.frames(2);
      assert.equal(game.setting("addWood"), false);
      game.setSetting("hookshotRange", 171).setSetting("longshotRange", 221);
      game.setSetting("addWood", true);
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 171, 221));
      for (const any of [false, true, false]) {
        game.setSetting("anySurface", any);
        await game.frames(2);
        assert.deepEqual(state(game), expected(any, 171, 221));
        for (const tool of ["hookshot", "longshot"] as const) {
          assert.ok(game.grappleContact(tool, { material: "wood" }));
          assert.equal(game.grappleContact(tool, { material: "stone" }), any);
          assert.ok(game.grappleContact(tool, { material: "stone", result: "latch" }));
          assert.equal(game.grappleContact(tool, { material: "wood", link: false }), false);
          for (const result of ["miss", "outOfRange", "cancel", "blocked", "interaction"] as const) {
            assert.equal(game.grappleContact(tool, { material: "wood", result }), false);
          }
        }
      }
      game.setSetting("addWood", false);
      await game.frames(2);
      assert.equal(game.grappleContact("hookshot", { material: "wood" }), false);
      assert.deepEqual(state(game), expected(false, 171, 221));
      assert.equal(game.faults.length, 0);
    },
  },
  "Wood follows grants and reloads while Extreme keeps its own range": {
    fake: true, run: async (game, assert) => {
      start(game);
      game.setSetting("anySurface", false).setSetting("addWood", true).setSetting("extremeRange", true);
      await game.frames(2);
      const wood = () => game.grappleContact("longshot", { material: "wood" });
      assert.ok(wood());
      await game.hotReload();
      await game.frames(2);
      assert.ok(wood());
      game.revoke("state.write");
      await game.frames(2);
      assert.equal(wood(), false);
      assert.deepEqual(state(game), expected(false));
      game.grant("state.write").revoke("state.write").grant("state.write");
      game.revoke("gfx.particles").grant("gfx.particles");
      await game.frames(2);
      assert.ok(wood());
      assert.deepEqual(state(game), expected(false, 2000, 1000));
      await game.turnOff();
      await game.frames(2);
      assert.equal(wood(), false);
      assert.deepEqual(state(game), expected(false));
      assert.equal(game.faults.length, 0);
    },
  },
  "Extreme range overrides both sliders without replacing the saved values or surface policy": {
    fake: true, run: async (game, assert) => {
      start(game);
      await game.frames(2);
      assert.equal(game.setting("extremeRange"), false);
      game.setSetting("hookshotRange", 255).setSetting("longshotRange", 133).setSetting("anySurface", false);
      await game.frames(2);
      assert.deepEqual(state(game), expected(false, 255, 133));
      game.setSetting("extremeRange", true);
      await game.frames(2);
      assert.deepEqual(state(game), expected(false, 2000, 1000));
      assert.equal(game.setting("hookshotRange"), 255);
      assert.equal(game.setting("longshotRange"), 133);
      game.setSetting("anySurface", true).setSetting("hookshotRange", 107).setSetting("longshotRange", 300);
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 2000, 1000));
      for (const tool of ["hookshot", "longshot"] as const) {
        for (const result of ["miss", "outOfRange", "blocked", "cancel", "interaction"] as const) {
          assert.equal(game.grappleContact(tool, { result }), false, result);
        }
      }
      await game.hotReload();
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 2000, 1000));
      game.setSetting("extremeRange", false);
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 107, 300));
      assert.equal(game.faults.length, 0);
    },
  },
  "Extreme range follows removal and grant changes without leaking handles": {
    fake: true, run: async (game, assert) => {
      start(game);
      game.setSetting("extremeRange", true);
      await game.frames(2);
      for (let i = 0; i < 3; i++) {
        game.revoke("state.write").grant("state.write");
        await game.frames(2);
        assert.deepEqual(state(game), expected(true, 2000, 1000));
      }
      game.revoke("gfx.particles");
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 2000, 1000, false));
      game.revoke("state.write");
      await game.frames(2);
      assert.deepEqual(state(game), expected(false));
      game.setSetting("extremeRange", false).setSetting("hookshotRange", 225);
      game.grant("state.write").grant("gfx.particles");
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 225, 100));
      game.setSetting("extremeRange", true);
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 2000, 1000));
      await game.turnOff();
      await game.frames(2);
      assert.deepEqual(state(game), expected(false));
      assert.equal(game.faults.length, 0);
    },
  },
  "default profile keeps both ranges and changes only Link's bouncing contacts": {
    fake: true, run: async (game, assert) => {
      start(game);
      await game.frames(2);
      assert.equal(game.setting("anySurface"), true);
      assert.equal(game.setting("hookshotRange"), 100);
      assert.equal(game.setting("longshotRange"), 100);
      assert.deepEqual(state(game), expected(true));
      for (const tool of ["hookshot", "longshot"] as const) {
        assert.ok(game.grappleContact(tool, { result: "latch" }));
        assert.equal(game.grappleContact(tool, { result: "bounce", link: false }), false);
        for (const result of ["miss", "outOfRange", "blocked", "cancel", "interaction"] as const) {
          assert.equal(game.grappleContact(tool, { result }), false, result);
        }
      }
      assert.equal(game.particleName("unrelated-test-effect"), "unrelated-test-effect");
      assert.equal(game.particleName(green), green);
      assert.equal(game.particleName(alternate), alternate);
      assert.equal(game.faults.length, 0);
    },
  },
  "each slider omits its default and two defaults need no reach rule": {
    fake: true, run: async (game, assert) => {
      start(game);
      await game.frames(2);
      assert.equal(rangeRequest(100, 100), undefined);
      assert.deepEqual(rangeRequest(101, 100), { hookshot: 101 });
      assert.deepEqual(rangeRequest(100, 299), { longshot: 299 });
      assert.deepEqual(rangeRequest(200, 300), { hookshot: 200, longshot: 300 });
      for (const value of [99, 301, 100.5, Number.NaN, Number.POSITIVE_INFINITY]) {
        assert.deepEqual(rangeRequest(value, 200), { longshot: 200 });
        assert.deepEqual(rangeRequest(200, value), { hookshot: 200 });
      }
      for (const id of ["hookshotRange", "longshotRange"] as const) {
        for (const value of [99, 301, 100.5]) assert.throws(() => game.setSetting(id, value));
      }
      assert.equal(game.faults.length, 0);
    },
  },
  "changing either range and lowering both works with either surface policy": {
    fake: true, run: async (game, assert) => {
      start(game);
      await game.frames(2);
      for (const surface of [false, true]) {
        game.setSetting("anySurface", surface);
        for (const [hook, long] of [[200, 200], [300, 137], [100, 300], [201, 100], [101, 299], [100, 100]]) {
          game.setSetting("hookshotRange", hook).setSetting("longshotRange", long);
          await game.frames(2);
          assert.deepEqual(state(game), expected(surface, hook, long));
          assert.ok(game.grappleContact("longshot", { result: "latch" }));
          assert.equal(game.grappleContact("hookshot", { result: "outOfRange" }), false);
        }
      }
      assert.equal(game.faults.length, 0);
    },
  },
  "the switch changes both sight rules and both bounces without resetting reach": {
    fake: true, run: async (game, assert) => {
      start(game);
      game.setSetting("hookshotRange", 132).setSetting("longshotRange", 300);
      await game.frames(2);
      for (const surface of [false, true, false]) {
        game.setSetting("anySurface", surface);
        await game.frames(2);
        assert.deepEqual(state(game), expected(surface, 132, 300));
      }
      await game.hotReload();
      await game.frames(2);
      assert.deepEqual(state(game), expected(false, 132, 300));
      await game.turnOff();
      await game.frames(2);
      assert.deepEqual(state(game), expected(false));
      await game.turnOn();
      await game.frames(2);
      assert.deepEqual(state(game), expected(false, 132, 300));
      game.setSetting("anySurface", true);
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 132, 300));
      await game.turnOff();
      await game.frames(2);
      assert.deepEqual(state(game), expected(false));
      assert.equal(game.faults.length, 0);
    },
  },
  "permission loss and restoration use the final settings for each grant": {
    fake: true, run: async (game, assert) => {
      start(game);
      game.setSetting("hookshotRange", 200).setSetting("longshotRange", 250);
      await game.frames(2);
      game.revoke("gfx.particles");
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 200, 250, false));
      game.grant("gfx.particles").revoke("state.write");
      await game.frames(2);
      assert.deepEqual(state(game), expected(false));
      game.setSetting("hookshotRange", 145).setSetting("longshotRange", 100);
      game.setSetting("anySurface", false);
      await game.frames(2);
      assert.deepEqual(state(game), expected(false));
      game.grant("state.write");
      await game.frames(2);
      assert.deepEqual(state(game), expected(false, 145, 100));
      game.setSetting("anySurface", true);
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 145, 100));
      assert.equal(game.faults.length, 0);
    },
  },
  "simultaneous revokes and grants never leave duplicate rules after reset": {
    fake: true, run: async (game, assert) => {
      start(game);
      game.setSetting("hookshotRange", 300).setSetting("longshotRange", 300);
      await game.frames(2);
      for (let i = 0; i < 3; i++) {
        game.revoke("state.write").revoke("gfx.particles").grant("gfx.particles").grant("state.write");
      }
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 300, 300));
      game.setSetting("anySurface", false).setSetting("hookshotRange", 100).setSetting("longshotRange", 100);
      await game.frames(2);
      assert.deepEqual(state(game), expected(false));
      game.setSetting("anySurface", true).setSetting("longshotRange", 200);
      game.revoke("state.write").grant("state.write").revoke("state.write");
      game.revoke("gfx.particles").grant("gfx.particles").revoke("gfx.particles");
      await game.frames(2);
      assert.deepEqual(state(game), expected(false));
      game.grant("state.write").grant("gfx.particles");
      await game.frames(2);
      assert.deepEqual(state(game), expected(true, 100, 200));
      assert.equal(game.faults.length, 0);
    },
  },
} satisfies Tests;
