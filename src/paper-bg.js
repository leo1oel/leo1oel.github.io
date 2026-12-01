// Paper background — a static WebGL paper texture behind the whole page.
// Built on @paper-design/shaders (PaperTexture). Renders once (speed 0), so it costs nothing after load.
import { ShaderMount } from '@paper-design/shaders/dist/shader-mount.js';
import { paperTextureFragmentShader } from '@paper-design/shaders/dist/shaders/paper-texture.js';
import { getShaderNoiseTexture } from '@paper-design/shaders/dist/get-shader-noise-texture.js';
import { getShaderColorFromString } from '@paper-design/shaders/dist/get-shader-color-from-string.js';
import { ShaderFitOptions } from '@paper-design/shaders/dist/shader-sizing.js';

// Three looks to choose from. Colours are the design-system tokens.
export const PRESETS = {
  // A · Laid paper — quiet grain in faint laid rows, a few fibres. Closest to the flat page; safest for reading.
  laid: {
    colorBack: '#F3EBDD', colorPaper: '#F5EEE1', colorShadow: '#7A5C3A40',
    roughness: 0.3, roughnessSize: 0.2, roughnessRows: 0.7,
    fiber: 0.25, fiberSize: 0.3,
    folds: 0, wrinkles: 0, crumples: 0, drops: 0,
    angle: 300, seed: 455,
  },
  // B · Aged rag — more fibre, soft wrinkles and a little foxing. Most "old book".
  aged: {
    colorBack: '#EFE4CF', colorPaper: '#F4EBD9', colorShadow: '#7A5C3A59',
    roughness: 0.3, roughnessSize: 0.25, roughnessRows: 0.1,
    fiber: 0.5, fiberSize: 0.5,
    folds: 0, wrinkles: 0.15, wrinkleSize: 0.35, crumples: 0, drops: 0.25,
    angle: 300, seed: 37,
  },
  // C · Folded chart — the sheet carries the creases of a sea chart folded into panels.
  folded: {
    colorBack: '#F1E7D4', colorPaper: '#F5EDDF', colorShadow: '#7A5C3A55',
    roughness: 0.3, roughnessSize: 0.2, roughnessRows: 0.4,
    fiber: 0.3, fiberSize: 0.4,
    folds: 0.35, foldSizeX: 0.62, foldSizeY: 0.9, foldOffsetX: 0.5, foldOffsetY: 0.5,
    wrinkles: 0, crumples: 0, drops: 0.1,
    angle: 300, seed: 210,
  },
};

function uniformsFor(c, noise) {
  return {
    u_isImage: false,
    // No source image: the pattern space still needs an aspect ratio, so use the viewport's.
    u_imageAspectRatio: innerWidth / innerHeight,
    u_colorBack: getShaderColorFromString(c.colorBack),
    u_colorPaper: getShaderColorFromString(c.colorPaper),
    u_colorShadow: getShaderColorFromString(c.colorShadow),
    u_blending: 1, u_distortion: 0, u_clip: false,
    u_angle: c.angle ?? 300, u_seed: c.seed ?? 1,
    u_roughness: c.roughness ?? 0, u_roughnessSize: c.roughnessSize ?? 0.5, u_roughnessRows: c.roughnessRows ?? 0,
    u_fiber: c.fiber ?? 0, u_fiberSize: c.fiberSize ?? 0.5,
    u_folds: c.folds ?? 0, u_foldSizeX: c.foldSizeX ?? 1, u_foldSizeY: c.foldSizeY ?? 1,
    u_foldOffsetX: c.foldOffsetX ?? 0, u_foldOffsetY: c.foldOffsetY ?? 0,
    u_wrinkles: c.wrinkles ?? 0, u_wrinkleSize: c.wrinkleSize ?? 0.5,
    u_crumples: c.crumples ?? 0, u_crumpleCount: c.crumpleCount ?? 6,
    u_drops: c.drops ?? 0,
    u_noiseTexture: noise,
    u_fit: ShaderFitOptions.cover, u_scale: 1, u_rotation: 0,
    u_offsetX: 0, u_offsetY: 0, u_originX: 0.5, u_originY: 0.5,
    u_worldWidth: 0, u_worldHeight: 0,
  };
}

export async function mountPaperBackground(name = 'laid') {
  const noise = getShaderNoiseTexture();
  if (noise && !noise.complete) await new Promise((r) => { noise.onload = r; noise.onerror = r; });
  const preset = PRESETS[name] || PRESETS.laid;
  const host = document.createElement('div');
  host.id = 'paper-bg';
  host.setAttribute('aria-hidden', 'true');
  document.body.prepend(host);
  let mount;
  try {
    mount = new ShaderMount(host, paperTextureFragmentShader, uniformsFor(preset, noise), undefined, 0, 0, 1);
  } catch (e) {
    host.remove(); // no WebGL2 → the flat CSS paper colour stays
    return null;
  }
  document.documentElement.classList.add('has-paper-bg');
  // Night watch only darkens the chart plate, so the paper stays as it is.
  addEventListener('resize', () => mount.setUniforms({ u_imageAspectRatio: innerWidth / innerHeight }));
  return mount;
}

const v = new URLSearchParams(location.search).get('paper') || document.documentElement.dataset.paper || 'laid';
if (v !== 'off') mountPaperBackground(v);
