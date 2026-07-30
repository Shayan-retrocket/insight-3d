# Insight villa 3D asset

`insight-villa-source.glb` is an original parametric model generated inside
this repository. It does not contain downloaded geometry, textures, characters,
or other third-party artwork.

The model uses metres, Y-up coordinates, named materials, and preserved groups
for the scroll journey. It includes rounded architectural edges, layered
travertine and bronze detailing, furnished living/kitchen/bedroom zones, a
coping-and-sun-shelf pool, thermowood deck, olive trees, planting, and exterior
arrival details.

The camera-facing entrance is `Primary_Entry_Corridor`: an unobstructed
1.62 m × 2.58 m passage centered on the oak pivot door near
`[-3.44, 1.5, 1.65]`. No fixed glazing crosses that approach. Important
animated nodes are:

- `Primary_Entry_Corridor`
- `Door_Entry_Pivot`
- `Door_Sliding_Left`
- `Door_Sliding_Right`
- `UpperFloor`
- `RoofCanopy`
- `Resident_Arrival`
- `Resident_Living`
- `Resident_Terrace`

The three residents are intentionally restrained architectural scale figures.
They live under the named `Residents` group, whose metadata marks it optional,
so the runtime can hide the whole group without affecting the architecture.

Generate and optimize:

```bash
node scripts/generate-insight-villa.mjs

npx gltf-transform optimize \
  assets/3d/source/insight-villa-source.glb \
  public/models/insight-villa.glb \
  --compress meshopt \
  --flatten false \
  --join false \
  --instance false \
  --palette false \
  --simplify false \
  --texture-compress false
```

Regenerate the typed React Three Fiber component:

```bash
npx gltfjsx public/models/insight-villa.glb \
  --output components/experience/insight-villa-model.tsx \
  --types \
  --keepnames \
  --keepgroups \
  --shadows \
  --root public
```

The checked-in component keeps the generated JSX intact but exposes the more
specific `InsightVillaModel` named export with standard R3F group props.

Only the optimized GLB under `public/models` is served by the website. Keep the
larger source GLB under `assets/3d/source` for reproducible future edits.

Current generated asset metrics:

- source: 12,503,684 bytes (11.92 MiB)
- optimized Meshopt GLB: 364,124 bytes (355.59 KiB)
- scene bounds: `[-9, -0.52852, -7.00043]` to
  `[9, 7.58494, 7.20826]`
- render/upload vertices: 412,104 / 41,222
