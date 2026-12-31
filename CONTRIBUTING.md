# Adding a mechanism

[中文开发规范](ARCHITECTURE.md) · [Figure index](CATALOG.md) · [Development commands](README.md#local-development)

## Start with an existing assembly

Check the figure index and search the library in both languages. If a second illustration differs only in dimensions, camera, starting angle or assembly settings, add a preset to the existing module. Keep the first figure number and the order of existing controls stable. Shared links, bookmarks, saved items and offline updates depend on them.

For a distinct design, run the following command with a descriptive filename in lowercase kebab case.

```sh
npm run new:model -- my-mechanism
```

This creates `models/my-mechanism.js` from the [crank disc example](templates/mechanism.js). The command chooses the next free extension number and refuses to overwrite a file. The example lives outside the catalog. Replace its names, notes, tags and geometry before publishing. Leave `refs` empty for extensions. Brown’s 507 figure numbers are already assigned.

## One entry per module

Export one `model({...})` object. Reuse shared components from [lib/assemblies/](lib/assemblies/) or the [geometry helpers](lib/solid.js). Keep functions used by just this mechanism local. Importing a neighboring model would load it whenever this one is opened.

- Supply a Chinese `title`, motion `type`, short `desc` and long `detail`, plus `english.title`, `english.summary` and `english.detail`. Keep the numbers and figure references consistent. Use matching figure keys for the two `aliases` maps.
- Choose the primary `cat` and any additional `facets.also` values from [categories](locales/en/categories.json). Use additional types only for working principles central to the assembly.
- Give every entry at least one value for each of `facets.motion`, `facets.purpose` and `facets.scene`. Use the Chinese keys in the [filter vocabulary](locales/en/filters.json). Describe the input and output, what the device achieves, and where the principle can be used. Example applications need not be historical claims.
- Define dimensions with `range` and configurations with `pick`. Verify both limits, every choice and coupled controls. Preserve old option indices. Add any new terms to the relevant [shared dictionaries](locales/en/).
- Build the assembly in `build(root, values)`. Use the same centers and compatible bore sizes for connected parts. Keep assembly layers separated. Reuse the [shared finishes](lib/materials.js) without mutating them. Mark a private material with `userData.owned = true` if it requires disposal.
- Return `move(t)`, part `labels` and optionally a `metric`. Derive poses from absolute radians, including negative values and repeated turns. See the [kinematics helpers](lib/motion.js) and [slider-crank](models/slider-crank.js). Attach each label to the object it describes.

## Curiosities

The [curiosities index](CURIOSITIES.md) groups independent teaching models with an experiment and primary references. Keep the Q number stable, use `curiosity` as the only extension identifier and add a bilingual `tryIt` pair and a `reading` array of HTTPS links. Each model supplies a live measurement from its pose through [measured](lib/assemblies/instruments.js). For an example, see [the path-programmed roller](models/programmed-roller.js). Add a geometric invariant in [the collection checks](scripts/curiosities.mjs) and verify both locales with `npm run test:curiosities`.

## Verify the change

Run `npm run dev` in another terminal for previews. Regenerate the index before running browser tests if you changed catalog metadata.

```sh
npm run catalog
npm run thumbnails -- my-mechanism
npm run test:models -- my-mechanism
npm run test:controls -- my-mechanism --presets
npm run test:fit -- my-mechanism --all --steps=120
npm run test:joins -- my-mechanism --precise --all --steps=12
```

Inspect the moving parts from several angles and at the limits of each control. The surface and clearance checks sample discrete poses. They cannot guarantee collision-free motion at every angle.

Use `npm run test:pilot` for a quick check of ten representative mechanisms and the template. Run `npm test` and `npm run build` before publishing. Run `npm run test:browser -- --all --adjust`, `npm run test:language` and `npm run test:filters` against the development server or a preview via `URL`. Run `npm run test:pwa -- --all` with `URL` unset to verify the production build offline.

Include the source, preview, generated indexes and rebuilt `docs/` in the same change. New entries are discovered automatically. The [legacy mapping](scripts/legacy-families.json) is reserved for migrating old caches and accepting historical command-line selectors.
