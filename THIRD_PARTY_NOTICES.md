# Third-party notices

Insight includes the following redistributed browser assets:

## MediaPipe Tasks Vision

- Package: `@mediapipe/tasks-vision`
- Version: `1.0.0`
- Copyright: Google LLC
- License: Apache License 2.0
- Project: <https://mediapipe.dev/>
- License text: <https://www.apache.org/licenses/LICENSE-2.0>

The browser runtime files under `public/mediapipe/` and the hand landmark
model under `public/models/` are loaded only after a visitor explicitly
enables hand control.

## Khronos Car Concept

- Work: Car Concept
- Creator: Eric Chadwick / Darmstadt Graphics Group GmbH
- Copyright: 2024 Darmstadt Graphics Group GmbH
- Source: <https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept>
- License: Creative Commons Attribution 4.0 International
- License text: <https://creativecommons.org/licenses/by/4.0/>
- Local files:
  - `public/models/insight-concept-car.glb`
  - `public/models/insight-concept-car-lite.glb`
- Local changes: geometry joined for fewer draw calls; textures converted to
  WebP; meshopt compression applied; paint recolored at runtime; the lite
  version is additionally mesh-decimated.

Names, brands and legal marks shown in the Khronos sample repository remain
the property of their respective owners. Their inclusion does not imply
endorsement of Insight.

## Poly Haven architectural assets

- Provider: Poly Haven
- License: CC0 1.0 Universal (public domain dedication)
- License: <https://polyhaven.com/license>
- Download API: <https://polyhaven.com/our-api>
- Downloaded: 2026-07-30
- Local modifications: the HDR is redistributed byte-for-byte; the 1K
  material maps are converted from JPG to WebP for faster browser delivery.

Poly Haven does not require attribution for these CC0 assets. The source
information below is retained for provenance and reproducibility.

### Kloppenheim 03 (Pure Sky)

- Asset page: <https://polyhaven.com/a/kloppenheim_03_puresky>
- Local file: `public/environments/kloppenheim-03-puresky-1k.hdr`
- Source file: <https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloppenheim_03_puresky_1k.hdr>
- MD5: `4398fb83b085aed97cef788cda6f9e2d`

### Concrete

- Asset page: <https://polyhaven.com/a/concrete>
- Local files:
  - `public/materials/concrete/albedo-1k.webp`
  - `public/materials/concrete/normal-gl-1k.webp`
  - `public/materials/concrete/roughness-1k.webp`
- Source files:
  - <https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete/concrete_diff_1k.jpg>
  - <https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete/concrete_nor_gl_1k.jpg>
  - <https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete/concrete_rough_1k.jpg>

### Wood Floor

- Asset page: <https://polyhaven.com/a/wood_floor>
- Local files:
  - `public/materials/wood-floor/albedo-1k.webp`
  - `public/materials/wood-floor/normal-gl-1k.webp`
  - `public/materials/wood-floor/roughness-1k.webp`
- Source files:
  - <https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/wood_floor/wood_floor_diff_1k.jpg>
  - <https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/wood_floor/wood_floor_nor_gl_1k.jpg>
  - <https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/wood_floor/wood_floor_rough_1k.jpg>

### Marble 01

- Asset page: <https://polyhaven.com/a/marble_01>
- Local files:
  - `public/materials/marble/albedo-1k.webp`
  - `public/materials/marble/normal-gl-1k.webp`
  - `public/materials/marble/roughness-1k.webp`
- Source files:
  - <https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/marble_01/marble_01_diff_1k.jpg>
  - <https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/marble_01/marble_01_nor_gl_1k.jpg>
  - <https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/marble_01/marble_01_rough_1k.jpg>
