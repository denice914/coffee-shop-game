// 寵物的模型和動作。每一隻的體型、耳朵、尾巴和毛都各自做，不共用。
// 頭、身體、四隻腳、尾巴分開，才能走路、坐下、睡覺。正面朝 +z。
import * as THREE from 'three';
import { kindOf, type AnyPetId, type GuestPetId, type PetId } from '../pets.ts';
import type { PetOutfit } from '../petwear.ts';
import { INK, PINK, SIDES, WHITE, blush, earUp, whiskers, type Model } from './pet-parts.ts';
import { backShape, hatShape, neckShape } from './pet-wear.ts';
import { MORE_GUESTS, MORE_PETS } from './pets-more.ts';
import { Butterfly, antic, playAntic, type AnticId } from './antics.ts';
import { Shape, fur, glaze, type Vec } from './shape.ts';

const ORANGE = '#ffa640';
const BLACK = '#33303f';
const SHIBA = '#e8944a';
const CREAM = '#fff4e2';
const GRAY = '#69788f';

const MODELS: Record<PetId, Model> = {
  ...MORE_PETS,
  // 圓滾滾的胖貓：大肚子、短腿、小圓耳、粗尾巴
  orange: {
    fit: { top: { y: 0.25, z: -0.01, size: 1.15 }, neck: { y: 0.315, z: 0.33, r: 0.2, tilt: 0.5, size: 1.05 }, back: { y: 0.3, z: -0.03, w: 0.25, h: 0.225, len: 0.25 } },
    body(s) {
      s.ball(0.25, 0.21, 0.28, ORANGE, { at: [0, 0.3, -0.01] }, 18).ball(0.19, 0.16, 0.14, CREAM, { at: [0, 0.25, 0.17] }, 14);
      for (const z of [-0.2, -0.08, 0.04]) s.ball(Math.sqrt(1 - (z / 0.3) ** 2) * 0.2, 0.08, 0.026, '#e27a1c', { at: [0, 0.445, z] }, 12);
    },
    headAt: [0, 0.48, 0.2],
    head(s) {
      s.ball(0.28, 0.21, 0.21, ORANGE, { at: [0, 0.05, 0] }, 20);
      for (const side of SIDES) s.ball(0.085, 0.07, 0.05, CREAM, { at: [side * 0.055, -0.035, 0.18] }, 12);
      s.ball(0.024, 0.017, 0.02, PINK, { at: [0, 0, 0.232] }, 8);
      earUp(s, 0.185, 0.17, 0.075, 0.1, 0.45, ORANGE, 0.03);
      for (const x of [-0.06, 0, 0.06]) s.ball(0.017, 0.055, 0.03, '#e27a1c', { at: [x, 0.205, 0.1] }, 7);
      for (const side of SIDES) for (const y of [0.02, 0.07]) s.ball(0.03, 0.012, 0.05, '#e27a1c', { at: [side * 0.262, y, 0.05] }, 7);
      blush(s, 0.18, -0.01, 0.165);
      whiskers(s, 0.2, -0.04, 0.17);
    },
    eyes: { x: 0.1, y: 0.06, z: 0.195, size: 0.95 },
    leg: { x: 0.12, front: 0.14, back: -0.15, length: 0.13, r: 0.065, color: ORANGE, paw: CREAM },
    tail(s) {
      for (let i = 0; i < 7; i++) s.ball(0.062, 0.062, 0.062, i % 2 ? '#e27a1c' : ORANGE, { at: [Math.sin(i * 0.55) * 0.07, i * 0.045, -0.04 - Math.sin(i * 0.42) * 0.07] }, 10);
    },
    tailAt: [0, 0.33, -0.25],
  },

  // 高挑的紳士貓：長腿、長脖子、大尖耳、細長尾巴，戴小禮帽和領結
  tuxedo: {
    fit: { top: { y: 0.205, z: 0, size: 0.9 }, neck: { y: 0.47, z: 0.27, r: 0.1, tilt: 0.35, size: 0.85 }, back: { y: 0.34, z: -0.05, w: 0.135, h: 0.135, len: 0.23 } },
    body(s) {
      s.ball(0.135, 0.135, 0.26, BLACK, { at: [0, 0.34, -0.02] }, 16).ball(0.095, 0.12, 0.075, WHITE, { at: [0, 0.35, 0.19] }, 12);
      s.tube(0.07, 0.095, 0.2, BLACK, { at: [0, 0.36, 0.16], rot: [0.3, 0, 0] }, 12).tube(0.04, 0.06, 0.15, WHITE, { at: [0, 0.36, 0.215], rot: [0.2, 0, 0] }, 10);
    },
    collar(s) {
      for (const side of SIDES) s.ball(0.06, 0.042, 0.03, '#ff3f5e', { at: [side * 0.055, 0.475, 0.29], rot: [0, 0, side * -0.3] }, 10);
      s.ball(0.022, 0.026, 0.028, '#ffd23f', { at: [0, 0.475, 0.305] }, 8);
    },
    headAt: [0, 0.63, 0.22],
    head(s) {
      s.ball(0.215, 0.18, 0.18, BLACK, { at: [0, 0.03, 0] }, 18).ball(0.1, 0.065, 0.06, WHITE, { at: [0, -0.045, 0.145] }, 12).ball(0.03, 0.08, 0.02, WHITE, { at: [0, 0.06, 0.172], rot: [-0.2, 0, 0] }, 8);
      blush(s, 0.135, -0.03, 0.145);
      s.ball(0.02, 0.015, 0.018, PINK, { at: [0, -0.015, 0.205] }, 8);
      earUp(s, 0.13, 0.125, 0.072, 0.18, 0.25, BLACK);
      whiskers(s, 0.17, -0.045, 0.14);
    },
    hat(s) {
      const hat: Vec = [0, 0, -0.12];
      s.tube(0.1, 0.1, 0.014, '#1f1c29', { at: [0.02, 0.185, 0.01], rot: hat }, 16).tube(0.062, 0.058, 0.1, '#1f1c29', { at: [0.02, 0.19, 0.01], rot: hat }, 14).tube(0.063, 0.063, 0.025, '#ff3f5e', { at: [0.022, 0.198, 0.01], rot: hat }, 14);
    },
    eyes: { x: 0.09, y: 0.04, z: 0.163, size: 1.1, color: '#ffe25a' },
    leg: { x: 0.07, front: 0.14, back: -0.17, length: 0.22, r: 0.038, color: BLACK, paw: WHITE },
    tail(s) {
      for (let i = 0; i < 12; i++) s.ball(0.026, 0.034, 0.026, i > 9 ? WHITE : BLACK, { at: [0, i * 0.046, -0.03 - Math.sin(i * 0.5) * 0.075] }, 8);
    },
    tailAt: [0, 0.38, -0.25],
  },

  // 長毛貓：蓬鬆的圍脖、垂折的耳朵、羽毛一樣的大尾巴
  calico: {
    fit: { top: { y: 0.225, z: 0, size: 1 }, neck: { y: 0.38, z: 0.285, r: 0.165, tilt: 0.5, size: 0.95 }, back: { y: 0.32, z: -0.05, w: 0.205, h: 0.185, len: 0.23 } },
    body(s) {
      s.ball(0.2, 0.175, 0.26, '#fffaf2', { at: [0, 0.31, -0.02] }, 16);
      for (const [x, y, z, r, c] of [[0.12, 0.37, -0.1, 0.13, '#f0923a'], [-0.11, 0.38, -0.02, 0.12, '#4b3a3c'], [0.02, 0.4, -0.2, 0.11, '#4b3a3c']] as const) s.ball(r, r * 0.85, r, c, { at: [x, y, z] }, 12);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        s.ball(0.07, 0.11, 0.06, i % 2 ? '#fff3e2' : WHITE, { at: [Math.cos(a) * 0.14, 0.36 + Math.sin(a) * 0.11, 0.2], rot: [0.2, 0, a - Math.PI / 2] }, 9);
      }
      for (let i = 0; i < 8; i++) s.ball(0.055, 0.07, 0.07, WHITE, { at: [(i % 2 ? 1 : -1) * 0.14, 0.2, -0.2 + Math.floor(i / 2) * 0.11] }, 8);
    },
    headAt: [0, 0.53, 0.22],
    head(s) {
      s.ball(0.23, 0.19, 0.18, WHITE, { at: [0, 0.04, 0] }, 18).ball(0.12, 0.1, 0.13, '#f0923a', { at: [0.11, 0.13, 0.03] }, 12).ball(0.12, 0.1, 0.13, '#4b3a3c', { at: [-0.11, 0.13, 0.02] }, 12);
      for (const side of SIDES) {
        for (const [y, r] of [[0.03, 0.3], [-0.04, 0.1], [-0.1, -0.2]] as const) s.ball(0.09, 0.04, 0.06, WHITE, { at: [side * 0.2, y, 0.02], rot: [0, 0, side * r] }, 9);
        s.ball(0.075, 0.03, 0.06, side > 0 ? '#e07e24' : '#382a2c', { at: [side * 0.14, 0.2, 0.06], rot: [0.75, 0, side * -0.35] }, 10);
        s.ball(0.055, 0.045, 0.04, WHITE, { at: [side * 0.04, -0.035, 0.165] }, 10);
      }
      s.ball(0.02, 0.014, 0.018, PINK, { at: [0, -0.01, 0.205] }, 8);
      blush(s, 0.14, -0.02, 0.145);
      for (let i = 0; i < 5; i++) s.ball(0.026, 0.026, 0.014, '#ff8fb3', { at: [0.17 + Math.cos(i * 1.257) * 0.032, 0.19 + Math.sin(i * 1.257) * 0.032, 0.13] }, 7);
      s.ball(0.017, 0.017, 0.016, '#ffd84d', { at: [0.17, 0.19, 0.142] }, 7);
    },
    eyes: { x: 0.085, y: 0.045, z: 0.168, size: 1.05 },
    leg: { x: 0.1, front: 0.13, back: -0.16, length: 0.15, r: 0.06, color: '#fffaf2', paw: WHITE },
    tail(s) {
      for (let i = 0; i < 7; i++) {
        const r = 0.055 + Math.sin((i / 6) * Math.PI * 0.85) * 0.07;
        s.ball(r, 0.075, r, i < 2 ? '#fffaf2' : i % 2 ? '#4b3a3c' : '#f0923a', { at: [0, i * 0.065, -0.05 - Math.sin(i * 0.45) * 0.07] }, 10);
      }
    },
    tailAt: [0, 0.34, -0.25],
  },

  // 柴犬：結實的小身體、白臉頰、豆豆眉，尾巴捲在背上，圍著三角巾
  shiba: {
    fit: { top: { y: 0.235, z: 0, size: 1 }, neck: { y: 0.36, z: 0.285, r: 0.155, tilt: 0.5, size: 0.95 }, back: { y: 0.32, z: -0.03, w: 0.17, h: 0.168, len: 0.22 } },
    body(s) {
      s.ball(0.17, 0.165, 0.25, SHIBA, { at: [0, 0.32, -0.01] }, 16).ball(0.13, 0.13, 0.11, CREAM, { at: [0, 0.31, 0.17] }, 12);
    },
    collar(s) {
      s.ring(0.13, 0.026, '#2f9f8f', { at: [0, 0.425, 0.14], rot: [1.15, 0, 0] }).tube(0.11, 0.004, 0.15, '#2f9f8f', { at: [0, 0.25, 0.262], rot: [-0.12, 0, 0], scale: [1, 1, 0.16] }, 4);
    },
    headAt: [0, 0.52, 0.2],
    head(s) {
      s.ball(0.225, 0.19, 0.19, SHIBA, { at: [0, 0.05, 0] }, 18);
      for (const side of SIDES) s.ball(0.11, 0.085, 0.09, CREAM, { at: [side * 0.115, -0.015, 0.09] }, 12).ball(0.028, 0.02, 0.015, CREAM, { at: [side * 0.08, 0.14, 0.168] }, 8);
      s.ball(0.085, 0.065, 0.1, CREAM, { at: [0, -0.02, 0.17] }, 12).ball(0.034, 0.025, 0.02, INK, { at: [0, 0.02, 0.262] }, 8).ball(0.028, 0.035, 0.012, '#ff7a90', { at: [0, -0.07, 0.235] }, 8);
      earUp(s, 0.14, 0.17, 0.07, 0.13, 0.22, SHIBA, 0.016);
      blush(s, 0.16, -0.01, 0.15);
    },
    eyes: { x: 0.085, y: 0.065, z: 0.178, size: 0.85 },
    leg: { x: 0.09, front: 0.14, back: -0.15, length: 0.18, r: 0.048, color: SHIBA, paw: CREAM },
    tail(s) {
      for (let i = 0; i < 10; i++) {
        const a = -0.6 + i * 0.52;
        const r = 0.1 - i * 0.004;
        s.ball(0.055, 0.052, 0.052, i > 6 ? CREAM : SHIBA, { at: [0, 0.1 - Math.cos(a) * r, -0.02 - Math.sin(a) * r] }, 9);
      }
    },
    tailAt: [0, 0.42, -0.2],
  },

  // 比熊：看不到身體線條的棉花糖
  bichon: {
    fit: { top: { y: 0.315, z: 0, size: 1.05 }, neck: { y: 0.36, z: 0.315, r: 0.2, tilt: 0.5, size: 1 }, back: { y: 0.3, z: -0.02, w: 0.24, h: 0.225, len: 0.23 } },
    body(s) {
      s.ball(0.21, 0.19, 0.25, WHITE, { at: [0, 0.29, 0] }, 14);
      for (let i = 0; i < 16; i++) s.ball(0.105, 0.105, 0.105, i % 2 ? WHITE : '#fdf3e8', { at: [Math.cos(i * 2.4) * 0.155, 0.3 + Math.sin(i * 2.4) * 0.12, -0.2 + i * 0.027] }, 8);
    },
    headAt: [0, 0.52, 0.2],
    head(s) {
      s.ball(0.23, 0.21, 0.19, WHITE, { at: [0, 0.06, 0] }, 16);
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * Math.PI * 2;
        s.ball(0.09, 0.09, 0.09, i % 2 ? WHITE : '#fdf3e8', { at: [Math.cos(a) * 0.2, 0.09 + Math.sin(a) * 0.17, -0.01] }, 8);
      }
      for (const side of SIDES) {
        s.ball(0.07, 0.12, 0.07, '#fbeee0', { at: [side * 0.25, 0.03, 0] }, 10).ball(0.06, 0.05, 0.05, WHITE, { at: [side * 0.045, -0.03, 0.18] }, 10);
      }
      s.ball(0.034, 0.026, 0.024, INK, { at: [0, 0.012, 0.225] }, 8);
      blush(s, 0.15, -0.005, 0.165);
    },
    hat(s) {
      for (const side of SIDES) s.ball(0.05, 0.036, 0.026, '#6fa8ff', { at: [side * 0.045, 0.29, 0.08], rot: [0, 0, side * 0.3] }, 8);
    },
    eyes: { x: 0.08, y: 0.07, z: 0.185, size: 0.8 },
    leg: { x: 0.1, front: 0.13, back: -0.14, length: 0.12, r: 0.07, color: WHITE, paw: '#fdf3e8' },
    tail(s) {
      s.ball(0.1, 0.1, 0.1, WHITE, { at: [0, 0.09, -0.02] }, 10).ball(0.07, 0.07, 0.07, '#fdf3e8', { at: [0.05, 0.15, -0.03] }, 8).ball(0.07, 0.07, 0.07, WHITE, { at: [-0.05, 0.15, 0] }, 8);
    },
    tailAt: [0, 0.38, -0.24],
  },

  // 哈士奇：大個子、長嘴、高聳的耳朵、厚胸毛、藍眼睛，掃把一樣的尾巴
  husky: {
    fit: { top: { y: 0.23, z: 0, size: 1 }, neck: { y: 0.47, z: 0.34, r: 0.175, tilt: 0.5, size: 1 }, back: { y: 0.41, z: -0.07, w: 0.195, h: 0.19, len: 0.27 } },
    body(s) {
      s.ball(0.19, 0.185, 0.31, GRAY, { at: [0, 0.4, -0.04] }, 18).ball(0.165, 0.14, 0.28, WHITE, { at: [0, 0.34, -0.02] }, 14);
      s.ball(0.165, 0.18, 0.12, WHITE, { at: [0, 0.41, 0.2] }, 14).ball(0.17, 0.14, 0.14, GRAY, { at: [0, 0.5, 0.12] }, 12);
      for (const [x, y] of [[-0.09, 0.38], [0.09, 0.38], [0, 0.34], [-0.05, 0.45], [0.05, 0.45]] as const) s.ball(0.06, 0.085, 0.05, WHITE, { at: [x, y, 0.285], rot: [0.15, 0, x * 3] }, 10);
    },
    collar(s) {
      s.ring(0.145, 0.02, '#ff7a3d', { at: [0, 0.545, 0.2], rot: [1.1, 0, 0] }).ball(0.034, 0.034, 0.016, '#ffd23f', { at: [0, 0.475, 0.345] }, 10);
    },
    headAt: [0, 0.67, 0.25],
    head(s) {
      s.ball(0.225, 0.195, 0.19, GRAY, { at: [0, 0.04, 0] }, 18);
      for (const side of SIDES) {
        s.ball(0.11, 0.095, 0.08, WHITE, { at: [side * 0.095, -0.015, 0.105] }, 12).ball(0.04, 0.022, 0.02, WHITE, { at: [side * 0.085, 0.135, 0.163], rot: [0, 0, side * 0.35] }, 8);
      }
      s.ball(0.085, 0.062, 0.125, WHITE, { at: [0, -0.04, 0.18] }, 14);
      s.ball(0.038, 0.028, 0.026, INK, { at: [0, -0.005, 0.292] }, 8).ball(0.032, 0.04, 0.014, '#ff7a90', { at: [0, -0.1, 0.245], rot: [0.3, 0, 0] }, 8);
      earUp(s, 0.13, 0.155, 0.07, 0.19, 0.12, '#55637a');
      blush(s, 0.165, -0.02, 0.155);
    },
    eyes: { x: 0.092, y: 0.06, z: 0.176, size: 1, color: '#3fa9f5' },
    leg: { x: 0.1, front: 0.17, back: -0.22, length: 0.25, r: 0.058, color: '#8b98ab', paw: WHITE },
    tail(s) {
      for (let i = 0; i < 8; i++) {
        const r = 0.05 + Math.sin((i / 7) * Math.PI) * 0.055;
        s.ball(r, r, 0.07, i > 5 ? WHITE : i % 2 ? '#7b8aa1' : GRAY, { at: [0, 0.05 + Math.sin(i * 0.5) * 0.1 - i * 0.004, -0.04 - i * 0.052] }, 10);
      }
    },
    tailAt: [0, 0.45, -0.31],
  },
};

const TAN = '#f0a448';
const SAUSAGE = '#8a4521';
const APRICOT = '#f6b27e';

/** 客人帶來的寵物：店裡沒有的品種，外形各自不同 */
const STREET = '#9aa3ad';
const STRIPE = '#5f6872';
const GUEST_MODELS: Record<GuestPetId, Model> = {
  ...MORE_GUESTS,
  // 柯基：長長矮矮的身體、超短腿、又大又尖的耳朵、圓圓的屁股，尾巴只有一小球
  corgi: {
    body(s) {
      s.ball(0.17, 0.15, 0.3, TAN, { at: [0, 0.25, -0.03] }, 16).ball(0.13, 0.12, 0.2, CREAM, { at: [0, 0.2, 0.05] }, 12);
      s.ball(0.16, 0.15, 0.13, TAN, { at: [0, 0.26, -0.24] }, 12).ball(0.1, 0.11, 0.08, CREAM, { at: [0, 0.31, 0.23] }, 10);
      s.ring(0.105, 0.02, '#e8434f', { at: [0, 0.37, 0.19], rot: [1.2, 0, 0] }).ball(0.026, 0.026, 0.02, '#ffd23f', { at: [0, 0.3, 0.29] }, 8).mark(0, 2);
    },
    headAt: [0, 0.42, 0.27],
    head(s) {
      s.ball(0.2, 0.17, 0.17, TAN, { at: [0, 0.04, 0] }, 18).ball(0.03, 0.12, 0.02, CREAM, { at: [0, 0.09, 0.15], rot: [-0.3, 0, 0] }, 8);
      s.ball(0.085, 0.065, 0.11, CREAM, { at: [0, -0.04, 0.14] }, 12).ball(0.032, 0.024, 0.02, INK, { at: [0, -0.005, 0.245] }, 8);
      earUp(s, 0.12, 0.15, 0.085, 0.19, 0.3, TAN, 0.012);
      blush(s, 0.14, -0.03, 0.14);
    },
    eyes: { x: 0.08, y: 0.06, z: 0.155, size: 0.85 },
    leg: { x: 0.1, front: 0.17, back: -0.22, length: 0.1, r: 0.05, color: TAN, paw: CREAM },
    tail(s) {
      s.ball(0.06, 0.06, 0.05, TAN, {}, 9).ball(0.035, 0.035, 0.03, CREAM, { at: [0, 0.03, -0.03] }, 7);
    },
    tailAt: [0, 0.3, -0.36],
  },

  // 臘腸狗：好長好長的身體、細短腿、垂下來的長耳朵、細長尾巴
  dachshund: {
    body(s) {
      for (let i = 0; i < 6; i++) s.ball(0.12, 0.115, 0.12, SAUSAGE, { at: [0, 0.22, -0.3 + i * 0.1] }, 12);
      s.ball(0.09, 0.08, 0.32, '#b8683a', { at: [0, 0.16, -0.05] }, 12);
      s.box(0.2, 0.012, 0.26, '#3f7bd9', { at: [0, 0.335, -0.05] }, 0.02).mark(0);
    },
    headAt: [0, 0.34, 0.33],
    head(s) {
      s.ball(0.14, 0.13, 0.15, SAUSAGE, { at: [0, 0.03, 0] }, 16).ball(0.075, 0.07, 0.15, SAUSAGE, { at: [0, -0.01, 0.13] }, 12);
      s.ball(0.035, 0.028, 0.025, INK, { at: [0, 0.015, 0.275] }, 8);
      for (const side of SIDES) s.ball(0.06, 0.15, 0.035, '#5c2a12', { at: [side * 0.135, -0.05, 0.0], rot: [0.1, 0, side * 0.15] }, 10);
      blush(s, 0.1, -0.03, 0.13);
    },
    eyes: { x: 0.065, y: 0.06, z: 0.125, size: 0.8 },
    leg: { x: 0.07, front: 0.17, back: -0.26, length: 0.11, r: 0.035, color: SAUSAGE, paw: '#b8683a' },
    tail(s) {
      for (let i = 0; i < 8; i++) s.ball(0.03 - i * 0.002, 0.03 - i * 0.002, 0.04, SAUSAGE, { at: [0, i * 0.03, -i * 0.04] }, 7);
    },
    tailAt: [0, 0.24, -0.4],
  },

  // 貴賓狗：剪成一球一球的毛，細長的腿、腳上和尾巴尖都是毛球，頭頂一大團捲毛
  poodle: {
    body(s) {
      s.ball(0.1, 0.1, 0.17, APRICOT, { at: [0, 0.4, -0.08] }, 12);
      s.ball(0.16, 0.16, 0.15, APRICOT, { at: [0, 0.44, 0.1] }, 14);
      for (let i = 0; i < 7; i++) s.ball(0.06, 0.06, 0.06, i % 2 ? APRICOT : '#ffc79b', { at: [Math.cos(i * 0.9) * 0.12, 0.47 + Math.sin(i * 0.9) * 0.1, 0.15] }, 8);
      s.ball(0.11, 0.1, 0.1, APRICOT, { at: [0, 0.42, -0.24] }, 12);
    },
    headAt: [0, 0.66, 0.2],
    head(s) {
      s.ball(0.13, 0.13, 0.13, APRICOT, { at: [0, 0, 0] }, 14).ball(0.06, 0.055, 0.1, '#e89a62', { at: [0, -0.04, 0.11] }, 10);
      s.ball(0.028, 0.022, 0.02, INK, { at: [0, -0.02, 0.205] }, 8);
      for (let i = 0; i < 7; i++) s.ball(0.07, 0.07, 0.07, i % 2 ? '#ffc79b' : APRICOT, { at: [Math.cos(i * 0.9) * 0.08, 0.14 + Math.sin(i * 0.9) * 0.04, Math.sin(i * 1.7) * 0.05] }, 8);
      for (const side of SIDES) for (let i = 0; i < 3; i++) s.ball(0.06, 0.06, 0.05, APRICOT, { at: [side * 0.13, -0.02 - i * 0.07, -0.01] }, 8);
      s.ball(0.04, 0.03, 0.03, '#ff5c9a', { at: [0.06, 0.2, 0.04], rot: [0, 0, 0.5] }, 8).ball(0.04, 0.03, 0.03, '#ff5c9a', { at: [0.1, 0.2, 0.04], rot: [0, 0, -0.5] }, 8);
      blush(s, 0.1, -0.03, 0.11);
    },
    eyes: { x: 0.055, y: 0.03, z: 0.12, size: 0.75 },
    leg: { x: 0.07, front: 0.12, back: -0.2, length: 0.3, r: 0.03, color: APRICOT, paw: '#ffc79b', pom: 0.065 },
    tail(s) {
      s.tube(0.018, 0.022, 0.16, APRICOT, { rot: [-0.35, 0, 0] }, 8).ball(0.07, 0.07, 0.07, '#ffc79b', { at: [0, 0.17, -0.06] }, 9);
    },
    tailAt: [0, 0.46, -0.3],
  },

  // 小白兔：圓滾滾的身體、兩隻好長的直立耳朵、棉花糖尾巴、後腳大大的
  bunny: {
    body(s) {
      s.ball(0.17, 0.16, 0.2, WHITE, { at: [0, 0.2, -0.04] }, 16).ball(0.13, 0.1, 0.1, '#fff3f6', { at: [0, 0.18, 0.12] }, 12);
      for (const side of SIDES) s.ball(0.07, 0.08, 0.13, WHITE, { at: [side * 0.12, 0.1, -0.1] }, 10);
      s.ring(0.09, 0.016, '#7fd3ff', { at: [0, 0.3, 0.12], rot: [1.25, 0, 0] }).mark(0);
    },
    headAt: [0, 0.38, 0.12],
    head(s) {
      s.ball(0.15, 0.14, 0.14, WHITE, { at: [0, 0.02, 0] }, 16);
      for (const side of SIDES) {
        s.ball(0.045, 0.17, 0.03, WHITE, { at: [side * 0.06, 0.27, -0.02], rot: [-0.1, 0, side * -0.12] }, 10);
        s.ball(0.025, 0.13, 0.012, PINK, { at: [side * 0.06, 0.27, 0.01], rot: [-0.1, 0, side * -0.12] }, 8);
      }
      s.ball(0.022, 0.016, 0.016, '#ff7a9c', { at: [0, -0.01, 0.142] }, 8);
      blush(s, 0.1, -0.03, 0.115);
    },
    eyes: { x: 0.065, y: 0.04, z: 0.12, size: 0.85, color: '#c2185b' },
    leg: { x: 0.08, front: 0.1, back: -0.12, length: 0.07, r: 0.04, color: WHITE, paw: '#fff3f6' },
    tail(s) {
      s.ball(0.07, 0.07, 0.07, WHITE, {}, 10).ball(0.045, 0.045, 0.045, '#fff3f6', { at: [0.02, 0.03, -0.02] }, 8);
    },
    tailAt: [0, 0.22, -0.26],
  },

  // 小野貓：瘦瘦長長的灰色虎斑、一隻耳朵折了一角、尾巴尾端彎彎的，身上沾了一片葉子
  stray: {
    body(s) {
      s.ball(0.12, 0.12, 0.25, STREET, { at: [0, 0.3, -0.03] }, 14).ball(0.08, 0.08, 0.1, '#d9dde3', { at: [0, 0.27, 0.15] }, 10);
      for (const z of [-0.17, -0.07, 0.03]) s.ball(0.11, 0.03, 0.022, STRIPE, { at: [0, 0.4, z] }, 10);
      s.ball(0.045, 0.012, 0.03, '#6fbf4a', { at: [0.06, 0.41, -0.1], rot: [0.2, 0.5, 0.3] }, 6);
    },
    headAt: [0, 0.46, 0.2],
    head(s) {
      s.ball(0.17, 0.15, 0.15, STREET, { at: [0, 0.03, 0] }, 16).ball(0.07, 0.05, 0.05, '#d9dde3', { at: [0, -0.04, 0.12] }, 10);
      for (const x of [-0.04, 0.04]) s.ball(0.014, 0.05, 0.02, STRIPE, { at: [x, 0.13, 0.08], rot: [-0.4, 0, 0] }, 6);
      s.ball(0.02, 0.014, 0.016, PINK, { at: [0, 0, 0.165] }, 7);
      // 右耳完整、左耳折了一角
      s.tube(0.006, 0.07, 0.13, STREET, { at: [0.1, 0.1, -0.01], rot: [0, 0, -0.3], scale: [1, 1, 0.6] }, 10);
      s.tube(0.006, 0.07, 0.07, STREET, { at: [-0.1, 0.1, -0.01], rot: [0.5, 0, 0.6], scale: [1, 1, 0.6] }, 10);
      whiskers(s, 0.13, -0.03, 0.12);
    },
    eyes: { x: 0.065, y: 0.04, z: 0.135, size: 0.85, color: '#9ccc3c' },
    leg: { x: 0.065, front: 0.14, back: -0.18, length: 0.17, r: 0.035, color: STREET, paw: '#d9dde3' },
    tail(s) {
      for (let i = 0; i < 8; i++) s.ball(0.03, 0.03, 0.035, i % 2 ? STRIPE : STREET, { at: [i > 5 ? (i - 5) * 0.035 : 0, i * 0.045, -0.02 - i * 0.012] }, 8);
    },
    tailAt: [0, 0.33, -0.27],
  },

  // 天狼：威風的大貓，脖子一圈蓬鬆的長毛，耳朵尖有一撮毛，掛著星星項圈，尾巴像大掃把
  sirius: {
    body(s) {
      s.ball(0.17, 0.17, 0.28, STREET, { at: [0, 0.31, -0.03] }, 18).ball(0.12, 0.1, 0.2, '#e6e9ef', { at: [0, 0.24, 0] }, 12);
      for (const z of [-0.2, -0.09, 0.02]) s.ball(0.155, 0.04, 0.028, STRIPE, { at: [0, 0.45, z] }, 12);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        s.ball(0.075, 0.09, 0.06, i % 2 ? '#ffffff' : '#e6e9ef', { at: [Math.cos(a) * 0.115, 0.37 + Math.sin(a) * 0.1, 0.17], rot: [0, 0, a + Math.PI / 2] }, 9);
      }
      s.ring(0.13, 0.02, '#3f5fd0', { at: [0, 0.4, 0.215], rot: [0.5, 0, 0] }).mark(0);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
        s.ball(0.02, 0.034, 0.014, '#ffd23f', { at: [Math.cos(a) * 0.026, 0.29 + Math.sin(a) * 0.026, 0.243], rot: [0, 0, a - Math.PI / 2] }, 7).mark(0);
      }
      s.ball(0.024, 0.024, 0.016, '#ffd23f', { at: [0, 0.29, 0.247] }, 8).mark(0);
    },
    headAt: [0, 0.54, 0.21],
    head(s) {
      s.ball(0.2, 0.17, 0.165, STREET, { at: [0, 0.03, 0] }, 18).ball(0.085, 0.06, 0.055, '#ffffff', { at: [0, -0.045, 0.125] }, 12);
      for (const x of [-0.05, 0, 0.05]) s.ball(0.014, 0.055, 0.02, STRIPE, { at: [x, 0.155, 0.085], rot: [-0.45, 0, 0] }, 7);
      s.ball(0.023, 0.016, 0.018, PINK, { at: [0, -0.005, 0.18] }, 8);
      for (const side of [-1, 1]) {
        s.tube(0.006, 0.075, 0.14, STREET, { at: [side * 0.115, 0.12, -0.01], rot: [0, 0, side * -0.3], scale: [1, 1, 0.6] }, 10).tube(0.004, 0.045, 0.09, PINK, { at: [side * 0.115, 0.135, 0.022], rot: [0, 0, side * -0.3], scale: [1, 1, 0.5] }, 9).ball(0.009, 0.045, 0.009, '#ffffff', { at: [side * 0.162, 0.275, -0.01], rot: [0, 0, side * -0.3] }, 6);
        s.ball(0.07, 0.075, 0.05, '#e6e9ef', { at: [side * 0.155, -0.045, 0.03], rot: [0, 0, side * 0.5] }, 10);
      }
      whiskers(s, 0.155, -0.035, 0.13);
    },
    eyes: { x: 0.075, y: 0.04, z: 0.15, size: 0.95, color: '#ffc62e' },
    leg: { x: 0.09, front: 0.14, back: -0.18, length: 0.18, r: 0.048, color: STREET, paw: '#ffffff' },
    tail(s) {
      for (let i = 0; i < 8; i++) s.ball(0.045 + Math.sin((i / 7) * Math.PI) * 0.045, 0.055, 0.05 + Math.sin((i / 7) * Math.PI) * 0.045, i % 3 === 2 ? STRIPE : i > 5 ? '#ffffff' : STREET, { at: [0, i * 0.055, -0.03 - Math.sin(i * 0.42) * 0.09] }, 10);
    },
    tailAt: [0, 0.36, -0.28],
  },
};

export const modelOf = (id: AnyPetId): Model => (id in MODELS ? MODELS[id as PetId] : GUEST_MODELS[id as GuestPetId]);

const lighter = (color: string): string => `#${new THREE.Color(color).lerp(new THREE.Color(WHITE), 0.45).getHexString()}`;

/** 鼻子下面的小嘴巴：沿著臉的表面，左右各一道往上翹的弧線 */
function smile(head: Shape): Shape {
  const { attributes: { position, color }, index } = head.geometry();
  const [at, tint, faces] = [position!.array, color!.array, index!.array];
  // 先找鼻子：正中間、顏色是鼻子的那些點
  let [low, front] = [Infinity, -Infinity];
  for (let i = 0; i < position!.count; i++) {
    if (Math.abs(at[i * 3]!) > 0.02 || !isNose(tint, i)) continue;
    front = Math.max(front, at[i * 3 + 2]!);
    low = Math.min(low, at[i * 3 + 1]!);
  }
  const s = new Shape();
  if (front < 0) return s;
  /** 從正前方看過去，臉的表面在哪裡 */
  const surface = (x: number, y: number): number => {
    let best = -Infinity;
    for (let i = 0; i < faces.length; i += 3) {
      const [a, b, c] = [faces[i]! * 3, faces[i + 1]! * 3, faces[i + 2]! * 3];
      const [ax, ay, bx, by, cx, cy] = [at[a]!, at[a + 1]!, at[b]!, at[b + 1]!, at[c]!, at[c + 1]!];
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(area) < 1e-9) continue;
      const u = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / area;
      const v = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / area;
      if (u < 0 || v < 0 || u + v > 1) continue;
      best = Math.max(best, u * at[a + 2]! + v * at[b + 2]! + (1 - u - v) * at[c + 2]!);
    }
    return best;
  };
  for (const side of SIDES) {
    for (let i = 0; i <= 9; i++) {
      const a = (i / 9) * Math.PI;
      const [x, y] = [side * (0.019 - Math.cos(a) * 0.019), low - 0.006 - Math.sin(a) * 0.017];
      const z = surface(x, y);
      if (z > 0) s.ball(0.0056, 0.0056, 0.0056, MOUTH, { at: [x, y, z + 0.0015] }, 6);
    }
  }
  return s.ware();
}
const MOUTH = '#6b3340';

/** 穿戴的東西 */
const worn = (make: (s: Shape) => void): Shape => {
  const s = new Shape();
  make(s);
  return s.ware();
};
/** 毛茸茸的零件；帽子、項圈、鬍鬚（標成 0 的）和鼻子、舌頭不長毛 */
const BARE = [INK, PINK, '#ff7a90', '#ff7a9c'].map((color) => new THREE.Color(color));
const isNose = (colors: ArrayLike<number>, i: number): boolean => BARE.some((c) => Math.abs(c.r - colors[i * 3]!) + Math.abs(c.g - colors[i * 3 + 1]!) + Math.abs(c.b - colors[i * 3 + 2]!) < 0.004);
function furry(shape: Shape, coat = 1): THREE.Mesh {
  const mesh = shape.mesh(fur);
  const { position, color } = mesh.geometry.attributes;
  const marks = shape.marks(coat);
  const list = marks.array as Float32Array;
  for (let i = 0; i < list.length; i++) {
    // 臉頰和耳朵裡的粉紅色還是毛
    if (Math.abs(position!.array[i * 3]!) < 0.045 && isNose(color!.array, i)) list[i] = 0;
  }
  mesh.geometry.setAttribute('fur', marks);
  return mesh;
}

export type PetMood = 'walk' | 'stand' | 'sit' | 'sleep' | 'happy';

/** 一種寵物（連同穿戴）做好的零件；同一種又來了就直接用 */
type Mold = Record<'open' | 'closed' | 'head' | 'tail' | 'body' | 'limb', THREE.Mesh>;
const molds = new Map<string, Mold>();
/** 最多留幾種；太久沒來的重做就好 */
const MOLDS = 40;
const again = ({ geometry, material, castShadow }: THREE.Mesh): THREE.Mesh => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
};
function moldOf(id: AnyPetId, outfit: PetOutfit): Mold {
  const key = `${id}|${JSON.stringify(outfit)}`;
  const mold = molds.get(key) ?? makeMold(id, outfit);
  // 剛用過的排到最後面
  molds.delete(key);
  molds.set(key, mold);
  if (molds.size > MOLDS) {
    const [oldest, parts] = molds.entries().next().value!;
    molds.delete(oldest);
    for (const { geometry } of Object.values(parts)) geometry.dispose();
  }
  return mold;
}

/** 客人會帶來的寵物先把模型做好，進門那一下才不會頓 */
export async function preparePet(id: AnyPetId): Promise<void> {
  moldOf(id, {});
}

function makeMold(id: AnyPetId, outfit: PetOutfit): Mold {
  const model = modelOf(id);
  const body = new Shape();
  const head = new Shape();
  const tail = new Shape();
  model.body(body);
  model.head(head);
  model.tail(tail);
  const { fit } = model;
  if (outfit.hat && fit) head.put(hatShape(outfit.hat).ware(), { at: [0, fit.top.y, fit.top.z], scale: [fit.top.size, fit.top.size, fit.top.size] });
  else if (model.hat) head.put(worn(model.hat));
  if (outfit.neck && fit) body.put(neckShape(outfit.neck, fit.neck).ware(), { at: [0, fit.neck.y, fit.neck.z] });
  else if (model.collar) body.put(worn(model.collar));
  if (outfit.back && fit) body.put(backShape(outfit.back, fit.back).ware(), { at: [0, fit.back.y, fit.back.z] });

  const { x, y, z, size, color } = model.eyes;
  const eyes = new Shape();
  const shut = new Shape();
  const lids = color === undefined || id === 'husky' ? INK : color;
  for (const side of SIDES) {
    // 圓滾滾的大眼睛：深色的邊、下半圈比較亮的眼珠、一大一小兩個亮點，跟著臉的弧度往外轉一點
    const one = new Shape();
    const [w, h] = color ? [0.046 * size, 0.052 * size] : [0.041 * size, 0.052 * size];
    one.ball(w, h, 0.019, INK, {}, 16);
    if (color) one.ball(w * 0.9, h * 0.9, 0.0195, color, { at: [0, 0, 0.0015] }, 16).ball(w * 0.66, h * 0.5, 0.017, lighter(color), { at: [0, -h * 0.32, 0.0045] }, 12).ball(w * 0.5, h * 0.7, 0.017, INK, { at: [0, h * 0.04, 0.0065] }, 12);
    else one.ball(w * 0.66, h * 0.42, 0.016, '#7d4a30', { at: [0, -h * 0.4, 0.0042] }, 12).ball(w * 0.55, h * 0.55, 0.016, INK, { at: [0, -h * 0.02, 0.0055] }, 12);
    one.ball(w * 0.34, h * 0.32, 0.007, WHITE, { at: [w * 0.32, h * 0.42, 0.0185] }, 9).ball(w * 0.17, h * 0.15, 0.006, WHITE, { at: [-w * 0.34, -h * 0.3, 0.0185] }, 7);
    eyes.put(one, { at: [side * x, y, z], rot: [0, side * 0.28, 0] });
    shut.ring(0.034 * size, 0.008, lids, { at: [side * x, y - 0.01, z + 0.01] }, Math.PI);
  }
  const open = eyes.mesh(glaze);
  const closed = shut.mesh();
  open.castShadow = closed.castShadow = false;
  const { leg } = model;
  const paw = leg.pom ? new Shape().ball(leg.pom, leg.pom, leg.pom, leg.paw, { at: [0, -leg.length + leg.pom * 0.8, 0] }, 9) : new Shape().ball(leg.r * 1.12, 0.036, leg.r * 1.4, leg.paw, { at: [0, -leg.length + 0.015, 0.015] }, 9);
  const limb = new Shape().tube(leg.r, leg.r * 0.85, leg.length + 0.02, leg.color, { at: [0, -leg.length, 0] }, 12).ball(leg.r, 0.05, leg.r, leg.color, { at: [0, 0.018, 0] }, 12).put(paw);
  return { open, closed, head: furry(head.put(smile(head)), model.coat), tail: furry(tail, model.coat), body: furry(body, model.coat), limb: furry(limb, model.coat) };
}

export class Pet extends THREE.Group {
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly tail = new THREE.Group();
  private readonly open: THREE.Object3D;
  private readonly closed: THREE.Object3D;
  private readonly phase = Math.random() * 10;
  private readonly cat: boolean;
  readonly kind: 'cat' | 'dog' | 'critter';
  readonly breed: AnyPetId;
  private readonly tall: number;
  private readonly two: boolean;

  /** outfit：身上穿的寵物服裝；換衣服就重做一隻 */
  constructor(id: AnyPetId, outfit: PetOutfit = {}) {
    super();
    const model = modelOf(id);
    this.breed = id;
    this.kind = kindOf(id);
    this.cat = this.kind !== 'dog';
    const mold = moldOf(id, outfit);
    this.open = again(mold.open);
    this.closed = again(mold.closed);
    this.head.add(again(mold.head), this.open, this.closed);
    this.head.position.set(...model.headAt);

    const { leg } = model;
    this.tall = leg.length;
    this.two = leg.two === true;
    for (const [side, at] of [[-1, leg.front], [1, leg.front], ...(leg.two ? [] : ([[-1, leg.back], [1, leg.back]] as const))] as const) {
      const group = new THREE.Group();
      group.add(again(mold.limb));
      group.position.set(side * leg.x, leg.length + 0.02, at);
      this.legs.push(group);
    }
    this.tail.add(again(mold.tail));
    this.tail.position.set(...model.tailAt);

    this.body.add(again(mold.body), this.head, this.tail, ...this.legs);
    this.add(this.body);
    this.animate(0, 'stand');
  }

  /** 被摸得很舒服：眼睛瞇起來，頭往手那邊靠（0 到 1） */
  bliss = 0;

  /** 摸哪裡：頭頂、下巴、翻過來的肚子，店裡的座標 */
  spot(way: 'head' | 'chin' | 'belly', out: THREE.Vector3): THREE.Vector3 {
    if (way === 'belly') return this.localToWorld(out.set(0, 0.4, 0.04));
    return this.head.localToWorld(way === 'head' ? out.set(0, 0.2, 0.02) : out.set(0, -0.04, 0.2));
  }

  private looking = 0;
  /** 轉頭看那一點（店裡的座標）；null 就看自己的 */
  watch(at: { x: number; y: number } | null, dt: number): void {
    const { position, rotation } = this;
    const turn = at ? Math.atan2(at.x - position.x, at.y - position.z) - rotation.y : 0;
    const near = Math.atan2(Math.sin(turn), Math.cos(turn));
    this.staring = at !== null && Math.abs(near) < 2;
    if (this.staring) this.looking += (Math.max(-1, Math.min(1, near)) - this.looking) * Math.min(1, dt * 7);
    this.keen += ((this.staring ? 1 : 0) - this.keen) * Math.min(1, dt * 5);
  }
  private staring = false;
  /** 看得多專心（0 是看自己的） */
  private keen = 0;

  /** 轉彎時頭先轉過去、尾巴慢半拍；last 是上一格的方向 */
  private bend = 0;
  private last = { yaw: 0, time: 0 };
  private bug: Butterfly | null = null;
  /** 腳本來在哪裡，踩奶的時候會抬起來 */
  private rests: number[] | null = null;

  /** deed 是正在自己找事做（洗臉、抓癢……）：做了幾秒 */
  animate(time: number, as: PetMood, deed: { id: AnticId; t: number } | null = null): void {
    const t = time + this.phase;
    const doing = deed && antic(deed.id);
    const mood = doing ? doing.from : as;
    const dt = Math.min(0.1, Math.max(0, time - this.last.time));
    const yaw = this.rotation.y;
    const turned = Math.atan2(Math.sin(yaw - this.last.yaw), Math.cos(yaw - this.last.yaw));
    this.last = { yaw, time };
    if (dt > 0) this.bend += (Math.max(-0.6, Math.min(0.6, (turned / dt) * 0.13)) - this.bend) * Math.min(1, dt * 9);
    const { body, head, tail, legs } = this;
    const step = Math.sin(t * 13);
    const shut = this.bliss > 0.5 && !doing ? true : doing ? doing.shut !== undefined && deed!.t > doing.shut[0] && deed!.t < doing.shut[1] : mood === 'sleep' || mood === 'happy' || t % 4.1 < 0.12;
    this.open.visible = !shut;
    this.closed.visible = shut;
    body.rotation.set(0, 0, 0);
    body.position.set(0, 0, 0);
    // 呼吸：坐著站著都輕輕起伏
    const breath = mood === 'sit' || mood === 'stand' ? Math.sin(t * 2.6) * 0.012 : 0;
    body.scale.set(1 - breath * 0.4, 1 + breath, 1 - breath * 0.4);
    if (this.rests) legs.forEach((leg, i) => (leg.position.y = this.rests![i]!));
    else this.rests = legs.map((leg) => leg.position.y);
    const idle = mood === 'stand' || mood === 'sit' ? Math.sin(t * 0.9) * 0.35 : 0;
    head.rotation.set(0, mood === 'walk' ? 0 : idle + (this.looking - idle) * this.keen, Math.sin(t * 1.1) * 0.06);
    tail.rotation.set(0, 0, Math.sin(t * (mood === 'happy' ? 16 : this.cat ? 2 : 7)) * (mood === 'sleep' ? 0.05 : 0.45));
    legs.forEach((leg, i) => {
      const back = i > 1;
      const diagonal = i === 0 || i === 3 ? 1 : -1;
      leg.rotation.set(mood === 'walk' ? step * diagonal * 0.65 : mood === 'sit' ? (this.two ? -1.35 : back ? -1.15 : 0.42) : mood === 'sleep' ? (back ? 1.35 : -1.35) : 0, 0, 0);
    });
    if (mood === 'walk') {
      body.position.y = Math.abs(step) * 0.025;
      // 兩隻腳的走路會左右搖
      if (this.two) body.rotation.z = step * 0.13;
    } else if (mood === 'sit' && this.two) {
      body.position.y = 0.03 - this.tall;
    } else if (mood === 'sit') {
      body.rotation.x = -0.42;
      body.position.set(0, -0.015 - Math.max(0, this.tall - 0.18) * 0.3, 0);
      head.rotation.x = 0.42;
      if (this.bliss > 0) {
        head.rotation.x -= this.bliss * 0.3;
        head.rotation.z += Math.sin(t * 2.4) * 0.16 * this.bliss;
      }
    } else if (mood === 'sleep') {
      // 趴下來，肚子貼到地
      body.position.y = 0.06 - this.tall + Math.sin(t * 1.6) * 0.006;
      head.rotation.set(0.35, 0.5, 0.15);
    } else if (mood === 'happy') {
      body.position.y = Math.abs(Math.sin(t * 8)) * 0.14;
      head.rotation.x = -0.2;
    }
    if (mood === 'walk') {
      head.rotation.y += this.bend;
      head.rotation.x += Math.sin(t * 13) * 0.05;
      tail.rotation.y = -this.bend * 1.2;
      body.rotation.z += this.bend * 0.18;
    } else if (!doing && (mood === 'sit' || mood === 'stand')) {
      // 每隔幾秒抖一下耳朵（整顆頭快快地抖兩下）
      const flick = (t * 0.17 + this.phase * 0.31) % 1;
      if (flick < 0.045) head.rotation.z += Math.sin(flick * 420) * 0.09;
    }
    if (deed) playAntic(deed.id, { body, head, tail, legs, tall: this.tall, two: this.two, bug: this.fly }, deed.t);
    if (this.bug && deed?.id !== 'pounce') this.bug.visible = false;
  }

  /** 蝴蝶飛到那裡；第一次要用才做 */
  private readonly fly = (at: readonly [number, number, number] | null, flap: number): void => {
    if (!at) {
      if (this.bug) this.bug.visible = false;
      return;
    }
    if (!this.bug) this.add((this.bug = new Butterfly()));
    this.bug.visible = true;
    this.bug.position.set(at[0], at[1], at[2]);
    this.bug.flap(flap);
  };

  /** 是哪一類動物，決定有什麼習慣 */
  get habit(): 'cat' | 'dog' | 'critter' | 'two' {
    return this.two ? 'two' : this.kind;
  }
}
