import { memo, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw } from 'lucide-react';
import { WALIMA_CONFIG } from '../config/walima';

interface CoupleGlassDome3DProps {
  hintText: string;
}

/**
 * Generates a warm champagne-cream Carrara marble texture (zero pure #ffffff).
 */
function createCarraraMarbleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#f6e8da';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 16; i += 1) {
    const x = (i * 53) % 256;
    const y = (i * 89) % 256;
    const rad = 36 + (i % 4) * 20;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, rad);
    grad.addColorStop(0, 'rgba(214, 186, 162, 0.25)');
    grad.addColorStop(1, 'rgba(246, 232, 218, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }

  ctx.strokeStyle = 'rgba(176, 140, 118, 0.24)';
  for (let v = 0; v < 8; v += 1) {
    ctx.lineWidth = v % 2 === 0 ? 1.2 : 0.7;
    ctx.beginPath();
    let x = (v * 37) % 256;
    let y = 0;
    ctx.moveTo(x, y);
    for (let s = 1; s <= 10; s += 1) {
      x += Math.sin(s * 0.9 + v) * 16;
      y = (s / 10) * 256;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates a high-detail painted porcelain face texture (realistic eyebrows, almond eyes,
 * iris + catchlight, warm nose blush, rose-petal lips, and optional neat beard/stubble).
 */
function createDetailedFaceTexture(variant: 'bride' | 'groom'): THREE.CanvasTexture {
  const W = 512;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Warm natural peach-wheat skin base
  ctx.fillStyle = variant === 'bride' ? '#e3ae90' : '#d89f7e';
  ctx.fillRect(0, 0, W, H);

  // Soft cheek & forehead shading
  for (const cx of [188, 324]) {
    const blush = ctx.createRadialGradient(cx, 286, 4, cx, 286, 48);
    blush.addColorStop(0, variant === 'bride' ? 'rgba(210, 118, 108, 0.34)' : 'rgba(186, 108, 92, 0.2)');
    blush.addColorStop(1, 'rgba(227, 174, 144, 0)');
    ctx.fillStyle = blush;
    ctx.fillRect(0, 0, W, H);
  }

  // Note: SphereGeometry UV places front center at u=0.5 (x=256) when rotated -PI/2 around Y,
  // or let's draw at u=0.5 (x=256) and orient head mesh rotation.y = -Math.PI / 2!
  const midX = 256;

  // Groom beard & jawline stubble (neatly contoured along lower face, NOT covering eyes/nose!)
  if (variant === 'groom') {
    const beardGrad = ctx.createLinearGradient(0, 290, 0, 445);
    beardGrad.addColorStop(0, 'rgba(38, 22, 16, 0.0)');
    beardGrad.addColorStop(0.28, 'rgba(38, 22, 16, 0.72)');
    beardGrad.addColorStop(1, 'rgba(28, 16, 12, 0.92)');

    ctx.fillStyle = beardGrad;
    ctx.beginPath();
    ctx.moveTo(155, 275);
    ctx.quadraticCurveTo(165, 395, midX, 422);
    ctx.quadraticCurveTo(347, 395, 357, 275);
    ctx.lineTo(340, 282);
    ctx.quadraticCurveTo(328, 345, midX, 355);
    ctx.quadraticCurveTo(184, 345, 172, 282);
    ctx.closePath();
    ctx.fill();

    // Subtle neat mustache
    ctx.strokeStyle = 'rgba(32, 18, 13, 0.85)';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(midX - 30, 326);
    ctx.quadraticCurveTo(midX - 14, 318, midX, 324);
    ctx.quadraticCurveTo(midX + 14, 318, midX + 30, 326);
    ctx.stroke();
  }

  // Eyebrows (expressive arched brows)
  ctx.strokeStyle = variant === 'bride' ? '#3b2218' : '#24140d';
  ctx.lineWidth = variant === 'bride' ? 6 : 8.5;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const ex = midX + side * 42;
    ctx.beginPath();
    ctx.moveTo(ex - side * 22, 226);
    ctx.quadraticCurveTo(ex, 214, ex + side * 24, 224);
    ctx.stroke();
  }

  // Almond Eyes (soft cream sclera, warm dark brown iris, pupil + crisp catchlight)
  for (const side of [-1, 1]) {
    const ex = midX + side * 40;
    const ey = 250;

    // Sclera
    ctx.fillStyle = '#fcf4ec';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark espresso iris
    ctx.fillStyle = '#2d1912';
    ctx.beginPath();
    ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#120906';
    ctx.beginPath();
    ctx.arc(ex, ey, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Catchlight sparkle
    ctx.fillStyle = '#fcf5ee';
    ctx.beginPath();
    ctx.arc(ex - 2.6, ey - 2.8, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Upper lash eyeliner
    ctx.strokeStyle = '#1f100b';
    ctx.lineWidth = variant === 'bride' ? 4.2 : 3.2;
    ctx.beginPath();
    ctx.moveTo(ex - 19, ey + 1);
    ctx.quadraticCurveTo(ex, ey - 12, ex + 19, ey + 1);
    ctx.stroke();
  }

  // Soft nose bridge contour
  ctx.strokeStyle = 'rgba(154, 96, 72, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(midX - 5, 256);
  ctx.quadraticCurveTo(midX - 8, 286, midX, 294);
  ctx.stroke();

  // Warm gentle lips / smile
  ctx.fillStyle = variant === 'bride' ? '#b85c56' : '#a85a50';
  ctx.beginPath();
  ctx.moveTo(midX - 24, 340);
  ctx.quadraticCurveTo(midX - 8, 333, midX, 336);
  ctx.quadraticCurveTo(midX + 8, 333, midX + 24, 340);
  ctx.quadraticCurveTo(midX, 353, midX - 24, 340);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a smooth sculpted organic limb/drape along a 3D CatmullRomCurve3 with variable radius.
 */
function buildTaperedCurveMesh(
  points: THREE.Vector3[],
  radialFn: (t: number) => number,
  material: THREE.Material,
  tubularSegments = 22,
  radialSegments = 12,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, 1, radialSegments, false);
  const pos = geo.attributes.position;
  const ringStride = radialSegments + 1;

  for (let i = 0; i <= tubularSegments; i += 1) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(t);
    const radius = radialFn(t);
    for (let j = 0; j < ringStride; j += 1) {
      const idx = i * ringStride + j;
      const vx = pos.getX(idx) - center.x;
      const vy = pos.getY(idx) - center.y;
      const vz = pos.getZ(idx) - center.z;
      pos.setXYZ(idx, center.x + vx * radius, center.y + vy * radius, center.z + vz * radius);
    }
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

/**
 * Builds the 3D sculpted Islamic Walima couple centerpiece inspired directly by
 * the modest hijab-and-bouquet bride & charcoal sherwani groom illustration.
 */
function buildSculptedCoupleFigurine(): THREE.Group {
  const group = new THREE.Group();

  const brideSkinMat = new THREE.MeshPhysicalMaterial({
    color: 0xe3ae90,
    roughness: 0.42,
    metalness: 0.02,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xf7cfb8),
  });

  const groomSkinMat = new THREE.MeshPhysicalMaterial({
    color: 0xd89f7e,
    roughness: 0.44,
    metalness: 0.02,
    sheen: 0.4,
    sheenColor: new THREE.Color(0xf0c1a5),
  });

  const brideFaceMat = new THREE.MeshPhysicalMaterial({
    map: createDetailedFaceTexture('bride'),
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.1,
  });

  const groomFaceMat = new THREE.MeshPhysicalMaterial({
    map: createDetailedFaceTexture('groom'),
    roughness: 0.44,
    metalness: 0.02,
    clearcoat: 0.08,
  });

  const champagneGownMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4e4d4,
    roughness: 0.42,
    metalness: 0.05,
    sheen: 0.85,
    sheenColor: new THREE.Color(0xfcf5ee),
    clearcoat: 0.15,
  });

  const hijabMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7ebde,
    roughness: 0.38,
    sheen: 0.9,
    sheenColor: new THREE.Color(0xfcf5ee),
  });

  const veilDupattaMat = new THREE.MeshPhysicalMaterial({
    color: 0xf9efe4,
    roughness: 0.36,
    transparent: true,
    opacity: 0.84,
    sheen: 0.85,
    side: THREE.DoubleSide,
  });

  const sherwaniMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d1a1b,
    roughness: 0.54,
    metalness: 0.08,
    sheen: 0.55,
    sheenColor: new THREE.Color(0x52464b),
  });

  const groomHairMat = new THREE.MeshPhysicalMaterial({
    color: 0x1f1410,
    roughness: 0.48,
    sheen: 0.45,
    sheenColor: new THREE.Color(0x4b352c),
  });

  const roseGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd9a173,
    roughness: 0.24,
    metalness: 0.86,
  });

  const sageLeafMat = new THREE.MeshStandardMaterial({
    color: 0x5c7557,
    roughness: 0.58,
  });

  const creamRoseMat = new THREE.MeshStandardMaterial({
    color: 0xfbf2e8,
    roughness: 0.38,
  });

  // =========================================================================
  // 1. MODEST HIJAB BRIDE WITH BOUQUET (Left side x = -0.27)
  // =========================================================================
  const bride = new THREE.Group();
  bride.position.set(-0.27, -1.14, 0.03);
  bride.rotation.y = 0.2;
  group.add(bride);

  // Flowing Pleated Couture Gown Skirt + Gold Zardozi Hem Trim
  const skirtProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.44, 0.01),
    new THREE.Vector2(0.41, 0.16),
    new THREE.Vector2(0.34, 0.42),
    new THREE.Vector2(0.25, 0.68),
    new THREE.Vector2(0.17, 0.94),
    new THREE.Vector2(0.145, 1.08),
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtProfile, 44);
  const skirtPos = skirtGeo.attributes.position;
  for (let i = 0; i < skirtPos.count; i += 1) {
    const x = skirtPos.getX(i);
    const y = skirtPos.getY(i);
    const z = skirtPos.getZ(i);
    const angle = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    const heightFactor = Math.max(0, 1.0 - y / 1.08);
    const pleat = 1.0 + Math.sin(angle * 9.0) * 0.05 * heightFactor;
    const trainStretch = z < 0 ? 1.0 + Math.abs(z / (r + 0.001)) * 0.26 * heightFactor : 1.0;
    skirtPos.setXYZ(i, x * pleat, y, z * pleat * trainStretch);
  }
  skirtGeo.computeVertexNormals();
  bride.add(new THREE.Mesh(skirtGeo, champagneGownMat));

  // Zardozi Gold Hem & Waist Sash
  const hemGoldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.425, 0.016, 10, 48),
    roseGoldMat,
  );
  hemGoldRing.rotation.x = Math.PI / 2;
  hemGoldRing.position.y = 0.04;
  bride.add(hemGoldRing);

  const waistSash = new THREE.Mesh(
    new THREE.TorusGeometry(0.148, 0.016, 10, 32),
    roseGoldMat,
  );
  waistSash.rotation.x = Math.PI / 2;
  waistSash.position.y = 1.07;
  bride.add(waistSash);

  // Modest Long-Sleeved Fitted Bodice (LatheGeometry)
  const bodiceProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.142, 0.0),
    new THREE.Vector2(0.15, 0.14),
    new THREE.Vector2(0.168, 0.27),
    new THREE.Vector2(0.155, 0.34),
    new THREE.Vector2(0.085, 0.39),
  ];
  const bodiceGeo = new THREE.LatheGeometry(bodiceProfile, 28);
  bodiceGeo.scale(1.06, 1.0, 0.78);
  const brideBodice = new THREE.Mesh(bodiceGeo, champagneGownMat);
  brideBodice.position.y = 1.07;
  bride.add(brideBodice);

  // Sculpted Oval Face + Modest Hijab Wrap + Gold Headband Trim
  const brideHeadGroup = new THREE.Group();
  brideHeadGroup.position.set(0.01, 1.6, 0.02);
  brideHeadGroup.rotation.set(-0.04, 0.12, -0.04);
  bride.add(brideHeadGroup);

  const brideHeadGeo = new THREE.SphereGeometry(0.128, 32, 28);
  brideHeadGeo.scale(0.86, 1.06, 0.94);
  const brideHead = new THREE.Mesh(brideHeadGeo, brideFaceMat);
  // Orient UV u=0.5 directly forward (+Z)
  brideHead.rotation.y = -Math.PI / 2;
  brideHeadGroup.add(brideHead);

  // Subtle sculpted nose bridge protruding gently from face
  const brideNose = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.036, 10), brideSkinMat);
  brideNose.rotation.x = Math.PI / 2.2;
  brideNose.position.set(0, -0.01, 0.118);
  brideHeadGroup.add(brideNose);

  // Hijab Under-Cap & Side Hood Wrap (frames oval face cleanly without covering eyes/mouth)
  const hijabHoodGeo = new THREE.SphereGeometry(0.142, 28, 24, Math.PI * 0.22, Math.PI * 1.56, 0, Math.PI * 0.78);
  hijabHoodGeo.scale(0.95, 1.08, 1.02);
  const hijabHood = new THREE.Mesh(hijabHoodGeo, hijabMat);
  // Rotate so opening faces +Z
  hijabHood.rotation.y = Math.PI / 2;
  hijabHood.position.set(0, 0.01, -0.012);
  brideHeadGroup.add(hijabHood);

  // Hijab Neck Drape (modest wrap around neck & upper chest)
  const hijabNeckDrape = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.155, 0.22, 24),
    hijabMat,
  );
  hijabNeckDrape.scale.set(1.0, 1.0, 0.88);
  hijabNeckDrape.position.set(0, -0.14, -0.01);
  brideHeadGroup.add(hijabNeckDrape);

  // Gold Embroidered Matha-Patti / Hijab Forehead Trim
  const hijabCrownTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.128, 0.01, 8, 28, Math.PI * 1.15),
    roseGoldMat,
  );
  hijabCrownTrim.rotation.set(-0.35, 0, -Math.PI * 0.075);
  hijabCrownTrim.position.set(0, 0.04, 0.035);
  brideHeadGroup.add(hijabCrownTrim);

  // Flowing Gold-Bordered Dupatta Veil Cascading Down Back & Sides (-Z back of bride)
  const veilProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.03, 0.16),
    new THREE.Vector2(0.16, 0.06),
    new THREE.Vector2(0.25, -0.34),
    new THREE.Vector2(0.35, -0.84),
    new THREE.Vector2(0.42, -1.28),
  ];
  const veilGeo = new THREE.LatheGeometry(veilProfile, 26, Math.PI * 0.56, Math.PI * 0.88);
  const brideVeil = new THREE.Mesh(veilGeo, veilDupattaMat);
  brideVeil.position.set(0, 1.56, -0.04);
  bride.add(brideVeil);

  // Modest Long-Sleeved Arms Holding Floral Bouquet in Front
  const leftSleeve = buildTaperedCurveMesh(
    [
      new THREE.Vector3(-0.15, 1.36, 0.0),
      new THREE.Vector3(-0.16, 1.15, 0.08),
      new THREE.Vector3(-0.04, 1.07, 0.19),
    ],
    (t) => 0.048 * (1 - t * 0.25),
    champagneGownMat,
  );
  bride.add(leftSleeve);

  const rightSleeve = buildTaperedCurveMesh(
    [
      new THREE.Vector3(0.15, 1.36, 0.0),
      new THREE.Vector3(0.17, 1.16, 0.08),
      new THREE.Vector3(0.06, 1.08, 0.19),
    ],
    (t) => 0.048 * (1 - t * 0.25),
    champagneGownMat,
  );
  bride.add(rightSleeve);

  for (const hx of [-0.04, 0.05]) {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), brideSkinMat);
    hand.position.set(hx, 1.07, 0.2);
    bride.add(hand);
  }

  // 3D Bridal White-Rose Bouquet with Sage Green Foliage
  const bouquet = new THREE.Group();
  bouquet.position.set(0.01, 1.1, 0.24);
  bride.add(bouquet);

  for (let i = 0; i < 7; i += 1) {
    const ang = (i / 7) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.058;
    const rose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.038, 1), creamRoseMat);
    rose.position.set(Math.cos(ang) * r, Math.sin(ang) * r * 0.8 + (i === 0 ? 0.02 : 0), i === 0 ? 0.03 : 0);
    bouquet.add(rose);

    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.075, 4), sageLeafMat);
    leaf.rotation.set(0.5, ang, Math.PI / 2.4);
    leaf.position.set(Math.cos(ang + 0.3) * 0.085, Math.sin(ang + 0.3) * 0.075, -0.02);
    bouquet.add(leaf);
  }

  // =========================================================================
  // 2. TAILORED CHARCOAL SHERWANI GROOM (Right side x = +0.25)
  // =========================================================================
  const groom = new THREE.Group();
  groom.position.set(0.25, -1.14, -0.02);
  groom.rotation.y = -0.18;
  group.add(groom);

  // Tailored Trousers
  const makeLeg = (xOff: number) => {
    const leg = buildTaperedCurveMesh(
      [
        new THREE.Vector3(xOff, 0.04, 0),
        new THREE.Vector3(xOff * 0.94, 0.52, 0.01),
        new THREE.Vector3(xOff * 0.88, 0.95, 0),
      ],
      (t) => 0.07 + t * 0.016,
      sherwaniMat,
      14,
      12,
    );
    groom.add(leg);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.09, 8, 12), sherwaniMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(0.95, 1.0, 0.65);
    shoe.position.set(xOff, 0.034, 0.045);
    groom.add(shoe);
  };
  makeLeg(-0.082);
  makeLeg(0.082);

  // Bandhgala / Achkan Sherwani Coat Torso (knee-length tailored silhouette)
  const sherwaniProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.215, 0.0),
    new THREE.Vector2(0.195, 0.35),
    new THREE.Vector2(0.175, 0.62),
    new THREE.Vector2(0.205, 0.85),
    new THREE.Vector2(0.218, 0.96),
    new THREE.Vector2(0.18, 1.06),
    new THREE.Vector2(0.082, 1.11),
  ];
  const sherwaniGeo = new THREE.LatheGeometry(sherwaniProfile, 32);
  sherwaniGeo.scale(1.06, 1.0, 0.72);
  const sherwaniCoat = new THREE.Mesh(sherwaniGeo, sherwaniMat);
  sherwaniCoat.position.y = 0.44;
  groom.add(sherwaniCoat);

  // Mandarin Bandhgala Collar + Rose-Gold Collar Rim
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.076, 0.084, 0.075, 24),
    sherwaniMat,
  );
  collar.position.set(0, 1.54, 0.005);
  groom.add(collar);

  const collarGoldTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.077, 0.009, 8, 28),
    roseGoldMat,
  );
  collarGoldTrim.rotation.x = Math.PI / 2;
  collarGoldTrim.position.set(0, 1.576, 0.005);
  groom.add(collarGoldTrim);

  // Burnished Rose-Gold Front Buttons + Pocket Square
  for (let b = 0; b < 6; b += 1) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), roseGoldMat);
    btn.position.set(0, 1.46 - b * 0.085, 0.146);
    groom.add(btn);
  }

  const pocketSquare = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.035, 3), roseGoldMat);
  pocketSquare.position.set(0.095, 1.38, 0.14);
  pocketSquare.rotation.z = -0.15;
  groom.add(pocketSquare);

  // Groom Neck & Detailed Sculpted Oval Head
  const groomNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.066, 0.11, 20),
    groomSkinMat,
  );
  groomNeck.position.set(0, 1.6, 0.008);
  groom.add(groomNeck);

  const groomHeadGroup = new THREE.Group();
  groomHeadGroup.position.set(0, 1.74, 0.02);
  groomHeadGroup.rotation.set(0.04, -0.1, 0.03);
  groom.add(groomHeadGroup);

  const groomHeadGeo = new THREE.SphereGeometry(0.136, 32, 28);
  groomHeadGeo.scale(0.86, 1.08, 0.96);
  const groomHead = new THREE.Mesh(groomHeadGeo, groomFaceMat);
  groomHead.rotation.y = -Math.PI / 2;
  groomHeadGroup.add(groomHead);

  const groomNose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.04, 10), groomSkinMat);
  groomNose.rotation.x = Math.PI / 2.2;
  groomNose.position.set(0, -0.008, 0.128);
  groomHeadGroup.add(groomNose);

  // Neat Textured Dark Hair Crown + Styled Quiff
  const groomHairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.143, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.56),
    groomHairMat,
  );
  groomHairTop.scale.set(0.92, 1.05, 1.0);
  groomHairTop.rotation.x = -0.34;
  groomHairTop.position.set(0, 0.038, -0.012);
  groomHeadGroup.add(groomHairTop);

  const hairQuiff = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.075, 8, 12), groomHairMat);
  hairQuiff.rotation.set(0.4, 0, Math.PI / 2.1);
  hairQuiff.position.set(0, 0.128, 0.045);
  groomHeadGroup.add(hairQuiff);

  // Groom Arms (left arm relaxed at side with gold cuff, right arm gently behind bride)
  const groomLeftArm = buildTaperedCurveMesh(
    [
      new THREE.Vector3(0.2, 1.46, 0.0),
      new THREE.Vector3(0.24, 1.16, 0.02),
      new THREE.Vector3(0.22, 0.88, 0.05),
    ],
    (t) => 0.054 * (1 - t * 0.22),
    sherwaniMat,
  );
  groom.add(groomLeftArm);

  const cuffLeft = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.007, 8, 20), roseGoldMat);
  cuffLeft.rotation.x = Math.PI / 2;
  cuffLeft.position.set(0.22, 0.89, 0.05);
  groom.add(cuffLeft);

  const groomLeftHand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), groomSkinMat);
  groomLeftHand.scale.set(0.9, 1.2, 0.7);
  groomLeftHand.position.set(0.22, 0.84, 0.055);
  groom.add(groomLeftHand);

  const groomRightArm = buildTaperedCurveMesh(
    [
      new THREE.Vector3(-0.19, 1.46, -0.02),
      new THREE.Vector3(-0.24, 1.18, -0.07),
      new THREE.Vector3(-0.34, 1.03, -0.08),
    ],
    (t) => 0.052 * (1 - t * 0.22),
    sherwaniMat,
  );
  groom.add(groomRightArm);

  return group;
}

/**
 * Interactive 3D sculpted Walima couple centerpiece enclosed in a warm cream crystal
 * glass dome on a Carrara marble & rose-gold pedestal.
 */
export const CoupleGlassDome3D = memo(function CoupleGlassDome3D({ hintText }: CoupleGlassDome3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);
  const spinBoostRef = useRef<(() => void) | null>(null);

  const handleSpinClick = useCallback(() => {
    spinBoostRef.current?.();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 360;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const maxDpr = nav.connection?.saveData || (navigator.hardwareConcurrency || 4) <= 4 ? 1.25 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.36, 6.45);

    // Warm Rose-Gold Studio Lighting (single-pass, fast 60fps)
    scene.add(new THREE.AmbientLight(0xfcf5ee, 1.35));

    const keyLight = new THREE.DirectionalLight(0xffe6d0, 1.95);
    keyLight.position.set(3.4, 5.0, 4.6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf6e8da, 1.1);
    fillLight.position.set(-3.0, 2.4, 3.8);
    scene.add(fillLight);

    const rimRoseGold = new THREE.PointLight(0xe6b49e, 1.9, 12);
    rimRoseGold.position.set(-3.0, 2.2, -2.4);
    scene.add(rimRoseGold);

    const rimGold = new THREE.PointLight(0xf6d4a0, 2.0, 12);
    rimGold.position.set(3.0, 1.8, -2.2);
    scene.add(rimGold);

    // Root Pivot Group (rotates 360 degrees smoothly on drag)
    const domeGroup = new THREE.Group();
    domeGroup.position.y = -0.15;
    scene.add(domeGroup);

    // 1. Cream-Ivory Carrara Marble & Burnished Rose-Gold Turned Pedestal
    const marbleTex = createCarraraMarbleTexture();
    const creamMarbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xfcf5ee,
      map: marbleTex,
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.75,
      clearcoatRoughness: 0.14,
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af6a,
      roughness: 0.22,
      metalness: 0.88,
    });

    const plinthProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.56),
      new THREE.Vector2(1.48, -1.56),
      new THREE.Vector2(1.46, -1.42),
      new THREE.Vector2(1.36, -1.36),
      new THREE.Vector2(1.34, -1.24),
      new THREE.Vector2(1.26, -1.16),
      new THREE.Vector2(1.24, -1.13),
      new THREE.Vector2(0.0, -1.13),
    ];
    domeGroup.add(new THREE.Mesh(new THREE.LatheGeometry(plinthProfile, 56), creamMarbleMat));

    const goldRingBottom = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.028, 14, 64), goldMat);
    goldRingBottom.rotation.x = Math.PI / 2;
    goldRingBottom.position.y = -1.35;
    domeGroup.add(goldRingBottom);

    const goldRingTop = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.024, 14, 64), goldMat);
    goldRingTop.rotation.x = Math.PI / 2;
    goldRingTop.position.y = -1.14;
    domeGroup.add(goldRingTop);

    // 2. Sculpted Cream-Blush & Dusty Mauve Garden Roses Around Base
    const creamBloomMat = new THREE.MeshStandardMaterial({ color: 0xfcf5f1, roughness: 0.38 });
    const roseBloomMat = new THREE.MeshStandardMaterial({ color: 0xc28a8c, roughness: 0.38 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x5c7557, roughness: 0.55 });

    for (let i = 0; i < 16; i += 1) {
      const angle = (i / 16) * Math.PI * 2;
      const r = 1.02;
      const rose = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.072, 1),
        i % 2 === 0 ? creamBloomMat : roseBloomMat,
      );
      rose.position.set(Math.cos(angle) * r, -1.07, Math.sin(angle) * r);
      rose.scale.set(1.0, 0.78, 1.0);
      domeGroup.add(rose);

      if (i % 2 === 0) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.09, 5), leafMat);
        leaf.rotation.set(Math.PI / 2.3, angle, 0);
        leaf.position.set(Math.cos(angle + 0.12) * 1.06, -1.11, Math.sin(angle + 0.12) * 1.06);
        domeGroup.add(leaf);
      }
    }

    // 3. Detailed 3D Sculpted Modest Hijab Bride & Sherwani Groom
    domeGroup.add(buildSculptedCoupleFigurine());

    // 4. Warm Cream Crystal Glass Cloche Dome
    const clochePoints: THREE.Vector2[] = [];
    const domeRadius = 1.24;
    const cylinderHeight = 1.54;
    clochePoints.push(new THREE.Vector2(domeRadius, -1.14));
    clochePoints.push(new THREE.Vector2(domeRadius, -1.14 + cylinderHeight));

    const domeSteps = 24;
    for (let i = 1; i <= domeSteps; i += 1) {
      const theta = (i / domeSteps) * (Math.PI / 2);
      const r = Math.cos(theta) * domeRadius;
      const y = -1.14 + cylinderHeight + Math.sin(theta) * (domeRadius * 0.94);
      clochePoints.push(new THREE.Vector2(Math.max(0.001, r), y));
    }

    const glassGeo = new THREE.LatheGeometry(clochePoints, 48);
    const creamCrystalGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfcf5ee,
      transparent: true,
      opacity: 0.2,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    domeGroup.add(new THREE.Mesh(glassGeo, creamCrystalGlassMat));

    const frostRing = new THREE.Mesh(
      new THREE.TorusGeometry(domeRadius, 0.018, 12, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0xfcf5ee,
        roughness: 0.3,
        transparent: true,
        opacity: 0.72,
      }),
    );
    frostRing.rotation.x = Math.PI / 2;
    frostRing.position.y = -1.12;
    domeGroup.add(frostRing);

    const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.07, 24), goldMat);
    finialBase.position.y = 1.61;
    domeGroup.add(finialBase);

    const crystalKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 24, 18),
      new THREE.MeshPhysicalMaterial({
        color: 0xfcf5ee,
        transparent: true,
        opacity: 0.78,
        roughness: 0.05,
        clearcoat: 1.0,
      }),
    );
    crystalKnob.position.y = 1.74;
    domeGroup.add(crystalKnob);

    // 5. Floating Rose-Gold & Crimson Petals Inside Dome
    interface OrbitItem {
      mesh: THREE.Mesh;
      radius: number;
      angle: number;
      speed: number;
      baseY: number;
      bobPhase: number;
    }

    const orbitItems: OrbitItem[] = [];
    const petalGeo = new THREE.CircleGeometry(0.044, 6);
    const innerPetalMat = new THREE.MeshStandardMaterial({
      color: 0x8c2e5e,
      side: THREE.DoubleSide,
      roughness: 0.4,
    });
    const goldSparkMat = new THREE.MeshBasicMaterial({ color: 0xf7e6c4 });
    const sparkGeo = new THREE.OctahedronGeometry(0.022, 0);

    for (let i = 0; i < 16; i += 1) {
      const isPetal = i % 2 === 0;
      const mesh = new THREE.Mesh(
        isPetal ? petalGeo : sparkGeo,
        isPetal ? innerPetalMat : goldSparkMat,
      );
      const radius = 0.74 + (i % 5) * 0.08;
      const angle = (i / 16) * Math.PI * 2;
      const baseY = -0.82 + (i / 16) * 1.9;
      mesh.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
      domeGroup.add(mesh);

      orbitItems.push({
        mesh,
        radius,
        angle,
        speed: 0.26 + (i % 4) * 0.1,
        baseY,
        bobPhase: i * 0.7,
      });
    }

    // 6. Smooth 360-degree Interactive Drag + Inertial Spin
    let targetYaw = 0.14;
    let currentYaw = 0.14;
    let targetPitch = 0.06;
    let currentPitch = 0.06;
    let yawVelocity = 0.0038;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    spinBoostRef.current = () => {
      yawVelocity = 0.11;
    };

    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      yawVelocity = 0;
      domEl.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      targetYaw += dx * 0.013;
      yawVelocity = dx * 0.0036;
      targetPitch = Math.max(-0.26, Math.min(0.42, targetPitch + dy * 0.008));
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (domEl.hasPointerCapture(e.pointerId)) {
        domEl.releasePointerCapture(e.pointerId);
      }
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointercancel', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 300;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize, { passive: true });

    let rafId = 0;
    let isInView = true;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isInView) {
        rafId = 0;
        return;
      }

      const elapsed = clock.getElapsedTime();

      if (!isDragging) {
        targetYaw += yawVelocity;
        yawVelocity = yawVelocity * 0.955 + 0.0038 * 0.045;
        targetPitch += (0.06 - targetPitch) * 0.025;
      }

      currentYaw += (targetYaw - currentYaw) * 0.12;
      currentPitch += (targetPitch - currentPitch) * 0.12;

      domeGroup.rotation.y = currentYaw;
      domeGroup.rotation.x = currentPitch;

      for (const item of orbitItems) {
        const a = item.angle + elapsed * item.speed;
        item.mesh.position.x = Math.cos(a) * item.radius;
        item.mesh.position.z = Math.sin(a) * item.radius;
        item.mesh.position.y = item.baseY + Math.sin(elapsed * 1.4 + item.bobPhase) * 0.11;
        item.mesh.rotation.x = elapsed * 0.9 + item.bobPhase;
        item.mesh.rotation.y = elapsed * 1.1;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isInView = visible;
        if (visible && rafId === 0) {
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    rafId = requestAnimationFrame(animate);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointercancel', onPointerUp);
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  if (webglFallback) {
    return (
      <div className="relative mx-auto flex h-[320px] w-[250px] items-center justify-center rounded-t-full border-2 border-[#d4af6a]/85 bg-gradient-to-b from-[#d9b2ad]/55 via-[#c28e8d]/38 to-[#f3e3dc]/75 p-4 shadow-[0_20px_50px_rgba(45,21,56,0.2)]">
        <picture>
          <source srcSet={WALIMA_CONFIG.coupleImageWebp} type="image/webp" />
          <img
            src={WALIMA_CONFIG.coupleImageJpg}
            alt={`${WALIMA_CONFIG.brideName} & ${WALIMA_CONFIG.groomName}`}
            className="h-full w-full rounded-t-full object-contain"
          />
        </picture>
      </div>
    );
  }

  return (
    <div
      data-interactive-3d="true"
      className="relative mx-auto flex w-full max-w-[300px] sm:max-w-[320px] flex-col items-center"
    >
      {/* Soft luminous dusty mauve rose-gold aura behind the crystal glass dome */}
      <div className="pointer-events-none absolute inset-x-5 top-4 bottom-10 rounded-t-full bg-radial from-[#d9b2ad]/75 via-[#b88988]/45 to-transparent blur-xl" />

      {/* 3D WebGL Cream Glass Cloche */}
      <div
        ref={containerRef}
        className="relative z-10 h-[330px] sm:h-[360px] w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Couple inside White Glass Dome"
      />

      {/* Interactive 360 Spin Hint & Spin Trigger */}
      <div className="relative z-20 mt-1 flex items-center gap-2">
        <button
          type="button"
          onClick={handleSpinClick}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af6a]/80 bg-[#fcf5f1]/95 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#4b2140] shadow-sm transition hover:bg-[#f3e3dc] active:scale-95 cursor-pointer"
        >
          <RotateCw className="h-3.5 w-3.5 text-[#7a3b5c]" />
          <span>{hintText}</span>
        </button>
      </div>
    </div>
  );
});
