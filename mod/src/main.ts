import type { ParticleRule, Rule } from "longshot";
import gfx from "longshot/gfx";
import permissions from "longshot/permissions";
import { grappleBounces, grappleReach } from "longshot/rules";
import settings, { changed } from "longshot/settings";
import { sightEffects } from "./effects.ts";
import { rangeRequest } from "./range.ts";
import type { Ranges } from "./range.ts";

let bounce: { mode: "all" | "wood"; rule: Rule } | undefined;
let extremeRule: Rule | undefined;
let range: { request: Ranges; rule: Rule } | undefined;
let sight: [ParticleRule, ParticleRule] | undefined;

function enableSight(): [ParticleRule, ParticleRule] {
  const [ordinaryPoint, grabA, ordinaryBeam, alternateBeam] = sightEffects;
  const point = gfx.particles.replace(ordinaryPoint, grabA);
  try {
    return [point, gfx.particles.replace(ordinaryBeam, alternateBeam)];
  } catch (error) {
    point.release();
    throw error;
  }
}

function apply(refreshRules = false, refreshSight = false) {
  const write = permissions.has("state.write");
  const surface = settings.get("anySurface");
  const mode = surface ? "all" : settings.get("addWood") ? "wood" : undefined;
  const showSight = write && surface && permissions.has("gfx.particles");
  // ParticleRule.release needs no grant. Rule.remove requires state.write.
  if (sight && (!showSight || refreshSight)) {
    for (const effect of sight) effect.release();
    sight = undefined;
  }
  if (!write) return;

  if (bounce && (bounce.mode !== mode || refreshRules)) {
    bounce.rule.remove();
    bounce = undefined;
  }
  if (mode && !bounce) {
    const tools = { hookshot: true, longshot: true };
    const rule = grappleBounces.add(mode === "wood" ? { ...tools, material: "wood" } : tools);
    bounce = { mode, rule };
  }

  // Keep the saved percentages. Replace the active request only on a
  // mode change, a slider change while active, or a fresh write grant.
  const extreme = settings.get("extremeRange");
  if (extremeRule && (!extreme || refreshRules)) {
    extremeRule.remove();
    extremeRule = undefined;
  }
  const request = extreme ? undefined : rangeRequest(settings.get("hookshotRange"), settings.get("longshotRange"));
  if (range && (refreshRules || range.request.hookshot !== request?.hookshot
      || range.request.longshot !== request?.longshot)) {
    range.rule.remove();
    range = undefined;
  }
  if (extreme && !extremeRule) extremeRule = grappleReach.addExtreme({ hookshot: true, longshot: true });
  if (request && !range) range = { request, rule: grappleReach.add(request) };
  if (showSight && !sight) sight = enableSight();
}

apply();
changed.on(() => apply());
permissions.changed.on(({ permission }) => {
  // Revocation retires the engine rules before callbacks. Earlier events in
  // this same batch may already have registered replacements. Read the final
  // grants every time and retire any surviving handles before registering.
  if (permission === "state.write") apply(true, true);
  else if (permission === "gfx.particles") apply(false, true);
});
