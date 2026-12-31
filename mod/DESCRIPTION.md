**Requires [Longshot Nightly 2116](https://git2.magicbean.dev/MagicBeanDev/Longshot/releases/tag/nightly-2116-7bf10c0a) or newer.** Tested on Nightly 2124. Stable 4.3.1 lacks the required APIs. Stable players need a release with both [grapple reach](https://git2.magicbean.dev/MagicBeanDev/Longshot/pulls/4849) and [material selection](https://git2.magicbean.dev/MagicBeanDev/Longshot/pulls/4850).

Use the Hookshot and Longshot on more surfaces, change their reach, or do both. The usual controls and item requirements still apply.

## Choose your targets

Open **Mods → Better Hookshot** in your profile.

- **Any Surface** starts on. It lets both tools latch on a hit that would normally bounce.
- To **add wood** to the normal targets, turn Any Surface off and Add wood on. The game checks the material it detects on contact, so looks can be misleading.
- For **normal targets only**, turn both switches off.

The green point and beam help you aim. The game checks the surface again when the hook arrives. Lower the tool and aim again after changing a setting.

## Choose your reach

Each slider runs from **100% to 300%**. Both start at 100%. For double reach, set both to 200%. The Hookshot then reaches 20 m and the Longshot reaches 40 m.

**Extreme range** lets either tool aim up to 200 m. It starts off. Keep it on until impact for long pulls. Turning it off restores your slider values. Distant targets need loaded collision, barriers can stop Link and a miss takes longer to reel in.

## Permissions and credits

The mod uses `state.write` for grapple rules and `gfx.particles` for the Any Surface sight. Settings are saved per profile.

Inspired by [SteveTheTitan's original mod](https://gamebanana.com/mods/743650). This independent Longshot implementation by erlo68 is licensed under GPL-3.0-or-later.
