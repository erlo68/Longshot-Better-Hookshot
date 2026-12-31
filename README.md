<img align="right" width="104" height="104" src="mod/media/icon.png" alt="Better Hookshot icon">

# Better Hookshot

Cross a ravine with the Longshot, grab a wooden fence, or keep the usual targets and give the Hookshot a little more reach. Better Hookshot lets you choose where each shot can stick and how far each tool can travel in *Ocarina of Time*.

[![A grapple pulls Link across a ravine toward a tree at night](mod/media/cover.png)](mod/media/cover.png)

**Requires [Longshot Nightly 2116](https://git2.magicbean.dev/MagicBeanDev/Longshot/releases/tag/nightly-2116-7bf10c0a) or newer.** Tested in game on [Nightly 2124](https://git2.magicbean.dev/MagicBeanDev/Longshot/releases/tag/nightly-2124-abc8e280). [Stable 4.3.1](https://git2.magicbean.dev/MagicBeanDev/Longshot/releases/tag/v4.3.1) lacks the required APIs. Stable players need a release with both [grapple reach](https://git2.magicbean.dev/MagicBeanDev/Longshot/pulls/4849) and [material selection](https://git2.magicbean.dev/MagicBeanDev/Longshot/pulls/4850).

## Install

1. Download [Better Hookshot 0.1.0](https://github.com/erlo68/Longshot-Better-Hookshot/releases/download/v0.1.0/erlo68.better-hookshot_0.1.0.lsmod).
2. In the Longshot launcher, select your profile and choose **Mods → Add mods → Add a file**. Select the intact `.lsmod` file.
3. Enable **Better Hookshot**. Open **Mods → Better Hookshot** to adjust the settings for this profile.

Use the game's usual aim and fire controls. You still need to obtain each tool in game.

## Choose your targets

| What you want | Any Surface | Add wood |
| --- | :---: | :---: |
| Latch on a surface that would normally bounce the hook | On | Either |
| Keep normal targets and add wood | Off | On |
| Keep normal targets only | Off | Off |

**Any Surface** starts on and takes priority. **Add wood** starts off. It uses the material the game detects on contact, so a wooden-looking object can still count as something else.

A green point and beam help you aim. The game checks contact again when the hook arrives. Moving targets, invisible barriers and unloaded collision can still stop a pull. After changing a setting, lower the tool and aim again to refresh the sight.

## Choose your reach

Each slider starts at **100%** and goes up to **300%** in steps of 1%. Both work with any target choice.

| Tool | 100% | 200% | 300% |
| --- | ---: | ---: | ---: |
| Hookshot | 10 m | 20 m | 30 m |
| Longshot | 20 m | 40 m | 60 m |

For **double reach on normal targets**, turn off both surface switches and Extreme range, then set both sliders to 200%.

**Extreme range** lets either tool aim up to **200 m**. It starts off. Keep it on until the hook reaches its target. Turning it off restores your saved percentages. The hook travels at its usual speed, so a distant miss takes longer to reel in.

| Aiming across the field | Default settings |
| --- | --- |
| [![A chain extending across the field toward a distant windmill](mod/media/field.png)](mod/media/field.png) | [![Better Hookshot settings with Any Surface on and both range sliders at 100%](mod/media/settings.png)](mod/media/settings.png) |

## Permissions

- `state.write` registers surface and reach rules. The mod grants no items and makes no direct save edits.
- `gfx.particles` lets Any Surface switch the point and beam to the game's grab effects. Wood-only mode uses the native material cue.

Disabling the mod releases its rules. A pull already underway remains under the game's control.

## Development

The [script](mod/src/main.ts) uses Longshot's public API. The [manifest](mod/mod.toml) lists the required features. To run the [simulator tests](mod/test/combined.test.ts) and build a package, use a compatible Longshot builder and TypeScript 7 (`tsgo`) from the repository root.

```sh
Longshot.exe mod types mod
Longshot.exe mod check mod --types
Longshot.exe mod test mod
Longshot.exe mod pack mod
```

## Credits and license

Inspired by [SteveTheTitan's original mod](https://gamebanana.com/mods/743650). Better Hookshot is an independent Longshot implementation by **erlo68**. It uses no code, binaries or assets from the original mod.

The [source](mod/src) and [launcher icon](mod/media/icon.png) are available under [GPL-3.0-or-later](LICENSE). The screenshots show gameplay and the settings menu. The depicted game artwork belongs to its respective owners.
