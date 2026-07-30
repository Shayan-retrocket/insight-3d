# Insight villa 3D asset

`insight-villa-source.glb` is an original parametric model generated inside
this repository. It does not contain downloaded geometry, textures, characters,
or other third-party artwork.

The model uses metres, Y-up coordinates, named materials, and preserved groups
for the scroll journey. Important animated nodes are:

- `Door_Entry_Pivot`
- `Door_Sliding_Left`
- `Door_Sliding_Right`
- `UpperFloor`
- `RoofCanopy`
- `Resident_Arrival`
- `Resident_Living`
- `Resident_Terrace`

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
