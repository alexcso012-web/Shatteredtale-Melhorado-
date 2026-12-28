/**
 * Creative, absurd, character-driven Snowdin puzzles for Zack & Blue Natsuki.
 * Inspired by Undertale's comedic over-explanations and spinning demonstrations,
 * while staying 100% faithful to Zack's earnest Royal-Guard-wannabe personality
 * and Blue's dry, supportive laziness in Shatteredtale V4.2.
 */

export interface ZackDialogueLine {
  text: string;
  speaker?: string;
  portrait?: string;
  voice?: string;
  onCompleteAction?: string;
  choices?: Array<{
    label: string;
    reply: ZackDialogueLine[];
  }>;
}

export interface ZackSpinDemoState {
  active: boolean;
  roomId: string;
  kind: 'spin_demo' | 'bypass_cone' | 'guard_stamp' | 'blue_nap_demo';
  timer: number;
  duration: number;
  zackBaseX: number;
  zackBaseY: number;
  blueBaseX: number;
  blueBaseY: number;
  spinAngle: number;
  dizzyPhase: number;
  repeatCount: number;
}

export function createInitialSpinDemoState(): ZackSpinDemoState {
  return {
    active: false,
    roomId: 'snowdin_ice_puzzle',
    kind: 'spin_demo',
    timer: 0,
    duration: 3.1,
    zackBaseX: 336,
    zackBaseY: 56,
    blueBaseX: 56,
    blueBaseY: 192,
    spinAngle: 0,
    dizzyPhase: 0,
    repeatCount: 0,
  };
}

export function startZackDemo(
  state: ZackSpinDemoState,
  roomId: string,
  kind: ZackSpinDemoState['kind'],
  zackX: number,
  zackY: number,
  blueX: number,
  blueY: number,
): ZackSpinDemoState {
  const duration = kind === 'spin_demo' ? 3.2 : kind === 'blue_nap_demo' ? 2.4 : 2.1;
  return {
    active: true,
    roomId,
    kind,
    timer: 0,
    duration,
    zackBaseX: zackX,
    zackBaseY: zackY,
    blueBaseX: blueX,
    blueBaseY: blueY,
    spinAngle: 0,
    dizzyPhase: 0,
    repeatCount: kind === 'spin_demo' ? state.repeatCount + 1 : state.repeatCount,
  };
}

export function stepZackDemo(state: ZackSpinDemoState, rawDt: number): ZackSpinDemoState {
  if (!state.active) return state;
  const dt = Math.min(0.05, Math.max(0, rawDt));
  const timer = state.timer + dt;
  if (timer >= state.duration) {
    return { ...state, active: false, timer: state.duration, spinAngle: 0, dizzyPhase: 0 };
  }
  const p = timer / state.duration;
  // Spin accelerates dramatically then wobbles into dizzy sway
  const speed = p < 0.72 ? 12 + Math.sin(p * Math.PI) * 28 : 4;
  const spinAngle = state.spinAngle + dt * speed;
  const dizzyPhase = p >= 0.72 ? (p - 0.72) / 0.28 : 0;
  return { ...state, timer, spinAngle, dizzyPhase };
}

/** Pure helper returning the facing direction for a rapid spinning character */
export function getSpinFacing(angle: number): 'down' | 'right' | 'up' | 'left' {
  const dirs: Array<'down' | 'right' | 'up' | 'left'> = ['down', 'right', 'up', 'left'];
  const idx = Math.floor(((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI / 2));
  return dirs[idx % 4];
}

/** Returns creative multi-choice dialogue for Zack's Snowdin Ice Puzzle */
export function getZackIcePuzzleDialogue(
  flags: Record<string, unknown>,
  route: string,
  repeatCount: number,
): ZackDialogueLine[] {
  const kills = Number(flags.snowdinKillsCount ?? 0);
  if (route === 'genocide' || kills >= 2) {
    return [
      {
        text: '* Ei... a floresta ficou quieta demais desde que você passou pela ponte. Você tá bem?',
        speaker: 'Zack',
        portrait: 'zack_determined',
        voice: 'zack',
      },
      {
        text: '* Eu até ia fazer a minha demonstração especial giratória... mas o vento tá meio pesado hoje.',
        speaker: 'Zack',
        portrait: 'zack_serious',
        voice: 'zack',
      },
      {
        text: '* De qualquer forma, as duas alavancas azuis continuam ativas. Regras justas valem para todo mundo.',
        speaker: 'Zack',
        portrait: 'zack_proud',
        voice: 'zack',
      },
    ];
  }

  if (flags.icePuzzleSolved) {
    return [
      {
        text: '* HAHA! VOCÊ PASSOU! Minha engenharia de gelo foi aprovada pela ciência e pelo bom senso!',
        speaker: 'Zack',
        portrait: 'zack_proud',
        voice: 'zack',
      },
      {
        text: '* ...bem, pelo menos o Blue não quebrou nenhuma alavanca dessa vez.',
        speaker: 'Zack',
        portrait: 'zack_happy',
        voice: 'zack',
      },
    ];
  }

  const repeatLabel =
    repeatCount === 0
      ? 'Pedir para repetir as regras'
      : 'Pedir para repetir DE NOVO!';

  return [
    {
      text: '* AHA!! Admirando o meu COMPLEXÍSSIMO Complexo de Engenharia Glacial-Patrulhística?!',
      speaker: 'Zack',
      portrait: 'zack_proud',
      voice: 'zack',
      choices: [
        {
          label: 'Ouvir explicação dramática',
          reply: [
            {
              text: '* É MUITO SIMPLES! Basta alinhar o Fluxo Sub-Zero Bifronte puxando a ALAVANCA 1 e a ALAVANCA 2!',
              speaker: 'Zack',
              portrait: 'zack_excited',
              voice: 'zack',
            },
            {
              text: '* Só tome cuidado para não pisar no gelo como o Blue fez tentando equilibrar três espetinhos ao mesmo tempo.',
              speaker: 'Zack',
              portrait: 'zack_happy',
              voice: 'zack',
            },
            {
              text: '* ...foram quatro espetinhos. e eu quase consegui.',
              speaker: 'Blue Natsuki',
              portrait: 'blue_smirk',
              voice: 'blue',
            },
          ],
        },
        {
          label: repeatLabel,
          reply: [
            {
              text: '* O QUÊ?! VOCÊ QUER A DEMONSTRAÇÃO DE CORPO INTEIRO DA TÉCNICA?!',
              speaker: 'Zack',
              portrait: 'zack_excited',
              voice: 'zack',
            },
            {
              text: '* BLUE! POSIÇÃO DE TURBINA! VAMOS MOSTRAR COMO SE GIRA UM FLUXO DE NEVE!!',
              speaker: 'Zack',
              portrait: 'zack_proud',
              voice: 'zack',
              onCompleteAction: 'st_zack_spin_demo_ice',
            },
            {
              text: '* espera eu nem terminei meu café-- AAAAAGH!',
              speaker: 'Blue Natsuki',
              portrait: 'blue_shocked',
              voice: 'blue',
            },
            {
              text:
                repeatCount >= 1
                  ? '* ...tudo está girando em 60 frames por segundo. puxe logo as duas alavancas azuis antes que eu caia no mato.'
                  : '* ...pronto. viu? agora é só puxar as duas alavancas azuis. vou ficar deitado aqui até o teto parar.',
              speaker: 'Zack',
              portrait: 'zack_happy',
              voice: 'zack',
            },
          ],
        },
        {
          label: 'Tentar contornar pelo canto',
          reply: [
            {
              text: '* EI, EI, EI! EU VI VOCÊ OLHANDO PARA A BORDA DO GELO!',
              speaker: 'Zack',
              portrait: 'zack_shocked',
              voice: 'zack',
              onCompleteAction: 'st_zack_bypass_cone_ice',
            },
            {
              text: '* Esse cone de neve invisível tem 400 pontos de autoridade oficial! Ninguém pode dar a volta!',
              speaker: 'Zack',
              portrait: 'zack_proud',
              voice: 'zack',
            },
            {
              text: '* (...na real ele esqueceu de prender a cerca. mas não fala nada, ele tá tão feliz.)',
              speaker: 'Blue Natsuki',
              portrait: 'blue_wink',
              voice: 'blue',
            },
          ],
        },
        {
          label: 'Perguntar ao Blue',
          reply: [
            {
              text: '* ...regra resumida? empurra duas alavancas. finge que deu muito trabalho.',
              speaker: 'Blue Natsuki',
              portrait: 'blue_neutral',
              voice: 'blue',
              onCompleteAction: 'st_zack_blue_nap_ice',
            },
            {
              text: '* ei! EU OUVI ISSO! ISSO É INSTRUÇÃO OFICIALMENTE... tecnicamente correta, mas sem DRAMA!',
              speaker: 'Zack',
              portrait: 'zack_excited',
              voice: 'zack',
            },
          ],
        },
      ],
    },
  ];
}

/** Returns creative multi-choice dialogue for Zack's Patrol Gauntlet */
export function getZackGauntletDialogue(
  flags: Record<string, unknown>,
  route: string,
): ZackDialogueLine[] {
  if (route === 'genocide') {
    return [
      {
        text: '* ...pare. Eu não vou fazer piada agora.',
        speaker: 'Zack',
        portrait: 'zack_serious',
        voice: 'zack',
      },
      {
        text: '* Se ainda existe alguma parte de você ouvindo, pise nos três selos e pense no que está deixando para trás.',
        speaker: 'Zack',
        portrait: 'zack_determined',
        voice: 'zack',
      },
    ];
  }

  if (flags.zackGauntletSolved) {
    return [
      {
        text: '* IMPRESSIONANTE, HUMANA! Em duas semanas de Guarda Real, ninguém completou meu circuito de sinalização tão rápido!',
        speaker: 'Zack',
        portrait: 'zack_proud',
        voice: 'zack',
      },
      {
        text: '* Pode seguir! Os cães patrulheiros logo à frente vão adorar... bem, cheirar seu cachecol de forma regulamentar.',
        speaker: 'Zack',
        portrait: 'zack_happy',
        voice: 'zack',
      },
    ];
  }

  return [
    {
      text: '* PARE! Antes da cidade, você enfrenta a PROVA SUPREMA DE SINALIZAÇÃO DA GUARDA (versão 4.2, com fita isolante nova)!',
      speaker: 'Zack',
      portrait: 'zack_proud',
      voice: 'zack',
      choices: [
        {
          label: 'Explicar os três painéis',
          reply: [
            {
              text: '* AZUL significa: pare e observe! LARANJA significa: siga firme! BRANCO significa: tenha estilo no frio!',
              speaker: 'Zack',
              portrait: 'zack_excited',
              voice: 'zack',
            },
            {
              text: '* É só pisar nos três painéis coloridos no chão! (Eu colei um sticker de estrela atrás de cada um.)',
              speaker: 'Zack',
              portrait: 'zack_happy',
              voice: 'zack',
            },
          ],
        },
        {
          label: 'Repetir fazendo dancinha',
          reply: [
            {
              text: '* FINALMENTE ALGUÉM APRECIA A COREOGRAFIA DE SEGURANÇA!',
              speaker: 'Zack',
              portrait: 'zack_excited',
              voice: 'zack',
              onCompleteAction: 'st_zack_spin_demo_gauntlet',
            },
            {
              text: '* AZUL! LARANJA! BRANCO! GIRA! GIRA! ...uhhh... Blue, qual botão era o do freio?',
              speaker: 'Zack',
              portrait: 'zack_shocked',
              voice: 'zack',
            },
            {
              text: '* não tem freio. eu só me jogo no banco de neve e espero.',
              speaker: 'Blue Natsuki',
              portrait: 'blue_smirk',
              voice: 'blue',
            },
          ],
        },
        {
          label: 'Fingir ser um cão da Guarda',
          reply: [
            {
              text: '* *Você faz um "AU-AU" extremamente convincente e sério.*',
              voice: 'narrator',
              onCompleteAction: 'st_zack_guard_stamp',
            },
            {
              text: '* ...ESPERA. Isso foi um latido regulamentar NÍVEL 3?! Meu Deus, talvez você já tenha autorização...',
              speaker: 'Zack',
              portrait: 'zack_shocked',
              voice: 'zack',
            },
            {
              text: '* Toma o Carimbo Oficial de Patrulha! Liberei a passagem — é um segredo entre colegas de ronda!',
              speaker: 'Zack',
              portrait: 'zack_proud',
              voice: 'zack',
              onCompleteAction: 'st_zack_gauntlet_bypass',
            },
          ],
        },
      ],
    },
  ];
}

/** Crisp canvas rendering of Zack & Blue's absurd spinning/cone/stamp gags */
export function drawZackDemoOverlay(
  ctx: CanvasRenderingContext2D,
  state: ZackSpinDemoState,
  roomId: string,
  camX: number,
  camY: number,
  t: number,
): void {
  if (!state.active || state.roomId !== roomId) return;
  const p = state.timer / state.duration;
  const vis = (window as unknown as {
    __ST_VISUALS__?: {
      drawOverworldChar?: (
        c: CanvasRenderingContext2D,
        id: string,
        x: number,
        y: number,
        dir: string,
        phase: number,
        t: number,
      ) => boolean;
    };
  }).__ST_VISUALS__;

  ctx.save();
  if (state.kind === 'spin_demo') {
    const faceZ = getSpinFacing(state.spinAngle);
    const faceB = getSpinFacing(-state.spinAngle * 1.15);
    const lift = p < 0.72 ? Math.abs(Math.sin(state.spinAngle * 0.5)) * 6 : 0;
    const wobble = state.dizzyPhase > 0 ? Math.sin(t * 16) * 3 * (1 - state.dizzyPhase) : 0;

    // Dramatic speed aura rings behind Zack & Blue
    const drawSpinActor = (bx: number, by: number, spriteId: string, dir: string, col: string) => {
      const sx = Math.round(bx - camX + wobble);
      const sy = Math.round(by - camY - lift);
      if (p < 0.72) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          const r = 10 + i * 5;
          const a0 = state.spinAngle + i * 2.1;
          ctx.beginPath();
          ctx.arc(sx + 8, sy + 10, r, a0, a0 + 1.15);
          ctx.stroke();
        }
        // Little white wind puffs orbiting feet
        for (let i = 0; i < 4; i++) {
          const ang = state.spinAngle * 1.2 + (i * Math.PI) / 2;
          const px = sx + 8 + Math.cos(ang) * 14;
          const py = sy + 16 + Math.sin(ang) * 5;
          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          ctx.fillRect(Math.round(px), Math.round(py), 3, 2);
        }
      } else {
        // Orbiting dizzy stars!
        for (let i = 0; i < 3; i++) {
          const ang = t * 8 + (i * Math.PI * 2) / 3;
          const px = sx + 8 + Math.cos(ang) * 9;
          const py = sy - 4 + Math.sin(ang) * 3;
          ctx.fillStyle = '#ffe44d';
          ctx.fillRect(Math.round(px) - 1, Math.round(py), 3, 1);
          ctx.fillRect(Math.round(px), Math.round(py) - 1, 1, 3);
        }
      }
      if (vis?.drawOverworldChar) {
        vis.drawOverworldChar(ctx, spriteId, sx + 8, sy + 18, dir, state.spinAngle, t);
      }
    };

    drawSpinActor(state.zackBaseX, state.zackBaseY, 'zack', faceZ, 'rgba(255, 168, 60, 0.72)');
    drawSpinActor(state.blueBaseX, state.blueBaseY, 'blue', faceB, 'rgba(92, 242, 255, 0.72)');

    // Comic label banner popping overhead
    ctx.fillStyle = 'rgba(10, 6, 18, 0.85)';
    ctx.fillRect(76, 14, 168, 16);
    ctx.strokeStyle = '#ffe44d';
    ctx.lineWidth = 1;
    ctx.strokeRect(76, 14, 168, 16);
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p < 0.72 ? 'MODO TURBINA ATIVADO!' : 'TONTURA REGULAMENTAR...', 160, 25);
  } else if (state.kind === 'bypass_cone') {
    // Pops up a hilariously dramatic bright orange traffic cone + "400 PTS AUTORIDADE" badge
    const cx = Math.round(state.zackBaseX - camX - 24);
    const cy = Math.round(state.zackBaseY - camY + 18);
    const drop = Math.min(1, p * 4);
    const dy = Math.round((1 - drop) * -28);
    ctx.fillStyle = '#ff6b1a';
    ctx.fillRect(cx + 4, cy + dy, 8, 12);
    ctx.fillRect(cx + 2, cy + 8 + dy, 12, 4);
    ctx.fillRect(cx + 1, cy + 12 + dy, 14, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx + 4, cy + 5 + dy, 8, 2);
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CONE OFICIAL', cx + 8, cy - 4 + dy);
  } else if (state.kind === 'guard_stamp') {
    // Golden bouncing "APROVADO! AU-AU" seal stamp
    const scale = 0.85 + Math.sin(Math.min(1, p * 3) * Math.PI) * 0.25;
    ctx.translate(160, 82);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(20, 12, 6, 0.9)';
    ctx.fillRect(-68, -14, 136, 28);
    ctx.strokeStyle = '#ffe44d';
    ctx.lineWidth = 2;
    ctx.strokeRect(-68, -14, 136, 28);
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★ CARIMBO OFICIAL ★', 0, -2);
    ctx.fillStyle = '#ffbe66';
    ctx.font = 'bold 7px monospace';
    ctx.fillText('LATIDO NÍVEL 3 APROVADO', 0, 9);
  } else if (state.kind === 'blue_nap_demo') {
    const bx = Math.round(state.blueBaseX - camX);
    const by = Math.round(state.blueBaseY - camY);
    const drift = (t * 14) % 16;
    ctx.fillStyle = '#5cf2ff';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('Z', bx + 14, by - drift * 0.7);
    ctx.fillText('z', bx + 19, by - drift * 0.4 - 4);
  }
  ctx.restore();
}
