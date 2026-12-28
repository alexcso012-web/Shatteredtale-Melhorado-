/**
 * 12 unique, cat-behavior-inspired attack rounds for the Black Cat battle
 * on the Pacifist (and Neutral) route.
 *
 * Every round uses Shatteredtale's standard bullet properties (`x, y, vx, vy,
 * radius, w, h, shape, rule, delay, maxAge, bounce, gravity, waveAmp, waveFreq`)
 * so collision detection, invulnerability frames, blue/orange rules, and cleanup
 * work identically to native battles with zero extra risk.
 */
import type { CatBoxRect, CatBullet, CatRoundSpec } from './types';

function b(partial: Partial<CatBullet> & Pick<CatBullet, 'kind' | 'x' | 'y' | 'vx' | 'vy'>): CatBullet {
  return {
    radius: 5,
    shape: 'circle',
    color: '#ffffff',
    rule: 'white',
    damage: 3,
    delay: 0,
    age: 0,
    maxAge: 4.5,
    ...partial,
  };
}

export const CAT_ROUNDS: readonly CatRoundSpec[] = [
  // Round 1: Rolling Yarn Balls
  {
    round: 1,
    title: 'Novelo Desenrolado',
    duration: 4.2,
    speech: 'Primeiro round! Achei um novelo nos arquivos do cenário.',
    flavor: '* Novelos de lã quicam pela arena deixando fios soltos.',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      for (let i = 0; i < 6; i++) {
        const fromLeft = i % 2 === 0;
        out.push(
          b({
            kind: 'yarn',
            x: fromLeft ? box.x + 8 : box.x + box.w - 8,
            y: box.y + 18 + (i % 3) * 22,
            vx: fromLeft ? 48 : -48,
            vy: i % 3 === 1 ? -32 : 30,
            radius: 5,
            color: i % 2 === 0 ? '#ff79b0' : '#b784ff',
            bounce: true,
            delay: i * 0.48,
            maxAge: 3.4,
            damage: 2,
          }),
        );
      }
      return out;
    },
  },

  // Round 2: Alternating Paw Swipes
  {
    round: 2,
    title: 'Patadas de Aviso',
    duration: 4.4,
    speech: 'Miau! Patinha pra esquerda... patinha pra direita!',
    flavor: '* A Gata Preta dá patadas preguiçosas pelas laterais.',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      const ys = [16, 42, 68, 28, 56, 18, 46];
      ys.forEach((offY, i) => {
        const fromLeft = i % 2 === 0;
        out.push(
          b({
            kind: 'paw',
            shape: 'bone',
            w: 18,
            h: 10,
            radius: 6,
            x: fromLeft ? box.x - 10 : box.x + box.w + 10,
            y: box.y + offY,
            vx: fromLeft ? 66 : -66,
            vy: 0,
            color: '#f2e8f8',
            delay: i * 0.46,
            maxAge: 2.9,
            damage: 3,
          }),
        );
      });
      return out;
    },
  },

  // Round 3: Knocking Mugs Off the Table
  {
    round: 3,
    title: 'Derrubar a Caneca',
    duration: 4.6,
    speech: 'Oops. Olhei pra caneca do criador e... escorregou.',
    flavor: '* Canecas caem lá de cima e soltam cacos quicando!',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      const cols = [20, 58, 96, 38, 76];
      cols.forEach((cx, i) => {
        const delay = i * 0.62;
        out.push(
          b({
            kind: 'mug',
            x: box.x + cx,
            y: box.y - 6,
            vx: 0,
            vy: 56,
            gravity: 22,
            radius: 5,
            color: '#e8edf8',
            delay,
            maxAge: 2.1,
            damage: 3,
          }),
        );
        // Porcelain shards bursting upward/sideways near bottom
        out.push(
          b({
            kind: 'shard',
            x: box.x + cx,
            y: box.y + box.h - 10,
            vx: -38,
            vy: -42,
            gravity: 65,
            radius: 3.5,
            color: '#9ee8ff',
            delay: delay + 0.92,
            maxAge: 1.4,
            damage: 2,
          }),
          b({
            kind: 'shard',
            x: box.x + cx,
            y: box.y + box.h - 10,
            vx: 38,
            vy: -42,
            gravity: 65,
            radius: 3.5,
            color: '#9ee8ff',
            delay: delay + 0.92,
            maxAge: 1.4,
            damage: 2,
          }),
        );
      });
      return out;
    },
  },

  // Round 4: Laser Pointer Chase (Blue + White timing)
  {
    round: 4,
    title: 'Ponto de Laser',
    duration: 4.5,
    speech: 'Cadê aquele pontinho vermelho?! Pega ele!',
    flavor: '* Pontos de laser cruzam a caixa! Fique parado nos azuis.',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      for (let i = 0; i < 8; i++) {
        const isBlue = i === 2 || i === 5;
        const fromTop = i % 2 === 0;
        const startX = box.x + 12 + ((i * 29) % (box.w - 24));
        const endX = box.x + box.w - 12 - ((i * 23) % (box.w - 24));
        out.push(
          b({
            kind: 'laser',
            x: startX,
            y: fromTop ? box.y - 4 : box.y + box.h + 4,
            vx: (endX - startX) * 0.95,
            vy: fromTop ? 78 : -78,
            radius: isBlue ? 5.5 : 4,
            color: isBlue ? '#38b6ff' : '#ff3d63',
            rule: isBlue ? 'blue' : 'white',
            delay: i * 0.42,
            maxAge: 2.2,
            damage: 3,
          }),
        );
      }
      return out;
    },
  },

  // Round 5: Surprise Pounce Drops
  {
    round: 5,
    title: 'Salto Surpresa',
    duration: 4.6,
    speech: '*rebola a bunda antes de pular* ...Lá vou eu!',
    flavor: '* A gata prepara saltos repentinos de cima da caixa!',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      const xs = [22, 94, 58, 34, 82, 58];
      xs.forEach((offX, i) => {
        out.push(
          b({
            kind: 'pounce',
            shape: 'bone',
            w: 22,
            h: 14,
            radius: 7,
            x: box.x + offX,
            y: box.y - 10,
            vx: 0,
            vy: 96,
            accelY: 42,
            color: i % 2 === 0 ? '#ffe066' : '#f2d9ff',
            delay: 0.35 + i * 0.56,
            maxAge: 1.9,
            damage: 4,
          }),
        );
      });
      return out;
    },
  },

  // Round 6: 3 AM Zoomies
  {
    round: 6,
    title: 'Corrida das 3 da Manhã',
    duration: 4.8,
    speech: 'ZOOMIES!! Ninguém sabe o motivo, nem o roteiro!',
    flavor: '* A gata dispara de um lado para o outro sem motivo aparente.',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      for (let i = 0; i < 6; i++) {
        const leftToRight = i % 2 === 0;
        const laneY = box.y + 12 + ((i * 19) % (box.h - 24));
        out.push(
          b({
            kind: 'zoomie',
            shape: 'bone',
            w: 16,
            h: 8,
            radius: 5,
            x: leftToRight ? box.x - 8 : box.x + box.w + 8,
            y: laneY,
            vx: leftToRight ? 92 : -92,
            vy: 0,
            waveAmp: 16,
            waveFreq: 7,
            waveAxis: 'y',
            color: i % 3 === 0 ? '#ff9632' : '#ffffff',
            rule: i % 3 === 0 ? 'orange' : 'white',
            delay: i * 0.54,
            maxAge: 2.3,
            damage: 3,
          }),
        );
      }
      return out;
    },
  },

  // Round 7: Cardboard Box Ambush
  {
    round: 7,
    title: 'Caixa de Papelão',
    duration: 4.7,
    speech: 'Se cabe, eu sento. Inclusive no meio do seu desvio.',
    flavor: '* Caixas de papelão avançam deixando só pequenas frestas!',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      const gaps = [22, 66, 44, 86, 30];
      gaps.forEach((gapX, i) => {
        const delay = i * 0.72;
        const leftW = Math.max(12, gapX - 16);
        const rightW = Math.max(12, box.w - (gapX + 16));
        out.push(
          b({
            kind: 'box',
            shape: 'bone',
            w: leftW,
            h: 12,
            radius: 6,
            x: box.x + leftW / 2,
            y: box.y - 8,
            vx: 0,
            vy: 56,
            color: '#c9935a',
            delay,
            maxAge: 2.5,
            damage: 3,
          }),
          b({
            kind: 'box',
            shape: 'bone',
            w: rightW,
            h: 12,
            radius: 6,
            x: box.x + box.w - rightW / 2,
            y: box.y - 8,
            vx: 0,
            vy: 56,
            color: '#c9935a',
            delay,
            maxAge: 2.5,
            damage: 3,
          }),
        );
      });
      return out;
    },
  },

  // Round 8: Moth on the Window (Sinusoidal Flutter)
  {
    round: 8,
    title: 'Mariposa na Janela',
    duration: 4.8,
    speech: 'Shhh... uma mariposa. Ignora o combate por um segundo.',
    flavor: '* Mariposas brilhantes flutuam em zigue-zague suave.',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      for (let i = 0; i < 8; i++) {
        const startX = box.x + 14 + (i % 4) * 29;
        out.push(
          b({
            kind: 'moth',
            x: startX,
            y: box.y + box.h + 8,
            vx: 0,
            vy: -42,
            waveAmp: 24,
            waveFreq: 5.5,
            waveAxis: 'x',
            radius: 4.5,
            color: i % 2 === 0 ? '#d9f2ff' : '#ffd8a8',
            delay: i * 0.42,
            maxAge: 3.1,
            damage: 2,
          }),
        );
      }
      return out;
    },
  },

  // Round 9: Double Claw Slash (Diagonal X-Trails)
  {
    round: 9,
    title: 'Arranhão Duplo',
    duration: 4.6,
    speech: 'Uninha afiada! Mas só de brincadeira, prometo.',
    flavor: '* Garras riscam a arena em diagonais cruzadas!',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      for (let i = 0; i < 4; i++) {
        const d = i * 0.85;
        const isBlue = i === 1 || i === 3;
        out.push(
          b({
            kind: 'claw',
            x: box.x + 6,
            y: box.y + 6,
            vx: 76,
            vy: 56,
            radius: 5,
            color: isBlue ? '#38b6ff' : '#ffffff',
            rule: isBlue ? 'blue' : 'white',
            delay: d,
            maxAge: 2.0,
            damage: 3,
          }),
          b({
            kind: 'claw',
            x: box.x + box.w - 6,
            y: box.y + 6,
            vx: -76,
            vy: 56,
            radius: 5,
            color: isBlue ? '#38b6ff' : '#ffffff',
            rule: isBlue ? 'blue' : 'white',
            delay: d + 0.14,
            maxAge: 2.0,
            damage: 3,
          }),
          b({
            kind: 'claw',
            x: box.x + box.w / 2,
            y: box.y + box.h + 4,
            vx: i % 2 === 0 ? -36 : 36,
            vy: -62,
            radius: 4.5,
            color: '#ffe066',
            delay: d + 0.36,
            maxAge: 2.1,
            damage: 3,
          }),
        );
      }
      return out;
    },
  },

  // Round 10: Flying Fish Treats & Bells (Orange rule mix!)
  {
    round: 10,
    title: 'Petiscos Voadores',
    duration: 4.9,
    speech: 'Chuva de peixinho e guizo! Continua se mexendo nos laranjas!',
    flavor: '* Guizos laranjas exigem movimento; peixinhos quicam em arco!',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      for (let i = 0; i < 6; i++) {
        const fromLeft = i % 2 === 0;
        out.push(
          b({
            kind: 'fish',
            x: fromLeft ? box.x - 6 : box.x + box.w + 6,
            y: box.y + 34,
            vx: fromLeft ? 58 : -58,
            vy: -44,
            gravity: 54,
            radius: 4.5,
            color: '#8de3ff',
            delay: i * 0.56,
            maxAge: 2.8,
            damage: 3,
          }),
        );
      }
      for (let j = 0; j < 2; j++) {
        out.push(
          b({
            kind: 'bell',
            shape: 'bone',
            w: 14,
            h: box.h - 14,
            radius: 6,
            x: j === 0 ? box.x - 6 : box.x + box.w + 6,
            y: box.y + box.h / 2,
            vx: j === 0 ? 52 : -52,
            vy: 0,
            color: '#ff9632',
            rule: 'orange',
            delay: 0.7 + j * 1.75,
            maxAge: 3.1,
            damage: 3,
          }),
        );
      }
      return out;
    },
  },

  // Round 11: Nap on the Keyboard
  {
    round: 11,
    title: 'Soneca no Teclado',
    duration: 4.9,
    speech: 'asdjklçweirj — ops, deitei no teclado do criador de novo.',
    flavor: '* Teclas caem em ritmo maluco direto da mesa de dev!',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      const keys = ['W', 'A', 'S', 'D', 'Z', 'X', 'G', 'M', 'E', 'O'];
      keys.forEach((label, i) => {
        const col = (i * 3) % 5;
        out.push(
          b({
            kind: 'keycap',
            shape: 'bone',
            w: 16,
            h: 12,
            radius: 6,
            x: box.x + 16 + col * 21,
            y: box.y - 10,
            vx: 0,
            vy: 58 + (i % 3) * 14,
            color: i % 4 === 0 ? '#38b6ff' : '#e6dcf5',
            rule: i % 4 === 0 ? 'blue' : 'white',
            label,
            delay: i * 0.36,
            maxAge: 2.5,
            damage: 3,
          }),
        );
      });
      return out;
    },
  },

  // Round 12: Grand Feline Chaos Finale!
  {
    round: 12,
    title: 'Grande Bagunça Felina',
    duration: 5.8,
    speech: 'ÚLTIMO ROUND! Tudo junto: novelo, caneca, patada e laser!',
    flavor: '* Round 12/12! A Gata Preta mostra todo o caos da casa!',
    buildBullets: (box: CatBoxRect) => {
      const out: CatBullet[] = [];
      // Beat 1: Bouncing yarn pair
      out.push(
        b({
          kind: 'yarn',
          x: box.x + 10,
          y: box.y + 16,
          vx: 54,
          vy: 34,
          radius: 5,
          color: '#ff79b0',
          bounce: true,
          delay: 0,
          maxAge: 4.9,
          damage: 2,
        }),
        b({
          kind: 'yarn',
          x: box.x + box.w - 10,
          y: box.y + box.h - 16,
          vx: -54,
          vy: -32,
          radius: 5,
          color: '#b784ff',
          bounce: true,
          delay: 0.25,
          maxAge: 4.9,
          damage: 2,
        }),
      );
      // Beat 2: Left/right paw sweeps
      out.push(
        b({
          kind: 'paw',
          shape: 'bone',
          w: 18,
          h: 10,
          radius: 6,
          x: box.x - 10,
          y: box.y + 22,
          vx: 72,
          vy: 0,
          color: '#f2e8f8',
          delay: 0.9,
          maxAge: 2.6,
          damage: 3,
        }),
        b({
          kind: 'paw',
          shape: 'bone',
          w: 18,
          h: 10,
          radius: 6,
          x: box.x + box.w + 10,
          y: box.y + 62,
          vx: -72,
          vy: 0,
          color: '#f2e8f8',
          delay: 1.5,
          maxAge: 2.6,
          damage: 3,
        }),
      );
      // Beat 3: Blue laser pause + orange bell move!
      out.push(
        b({
          kind: 'laser',
          x: box.x + 20,
          y: box.y - 6,
          vx: 46,
          vy: 82,
          radius: 5,
          color: '#38b6ff',
          rule: 'blue',
          delay: 2.2,
          maxAge: 2.2,
          damage: 3,
        }),
        b({
          kind: 'bell',
          shape: 'bone',
          w: 12,
          h: box.h - 14,
          radius: 6,
          x: box.x - 6,
          y: box.y + box.h / 2,
          vx: 58,
          vy: 0,
          color: '#ff9632',
          rule: 'orange',
          delay: 2.95,
          maxAge: 2.6,
          damage: 3,
        }),
      );
      // Beat 4: Falling mug & final pounce
      out.push(
        b({
          kind: 'mug',
          x: box.x + 28,
          y: box.y - 6,
          vx: 0,
          vy: 64,
          gravity: 24,
          radius: 5,
          color: '#e8edf8',
          delay: 3.7,
          maxAge: 2.0,
          damage: 3,
        }),
        b({
          kind: 'mug',
          x: box.x + box.w - 28,
          y: box.y - 6,
          vx: 0,
          vy: 64,
          gravity: 24,
          radius: 5,
          color: '#e8edf8',
          delay: 3.85,
          maxAge: 2.0,
          damage: 3,
        }),
        b({
          kind: 'pounce',
          shape: 'bone',
          w: 22,
          h: 12,
          radius: 6,
          x: box.x + box.w / 2,
          y: box.y - 10,
          vx: 0,
          vy: 102,
          accelY: 36,
          color: '#ffe066',
          delay: 4.5,
          maxAge: 1.8,
          damage: 3,
        }),
      );
      return out;
    },
  },
];

export function getCatRound(roundIndexZeroBased: number): CatRoundSpec {
  const clamped = Math.max(0, Math.min(CAT_ROUNDS.length - 1, Math.floor(roundIndexZeroBased)));
  return CAT_ROUNDS[clamped];
}
