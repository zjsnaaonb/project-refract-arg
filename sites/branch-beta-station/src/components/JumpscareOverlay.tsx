import React, { useId, useMemo } from 'react';
import type { JumpscareKind } from '../audio/stationAudio.ts';

interface JumpscareOverlayProps {
  kind: JumpscareKind | null;
  reducedIntensity: boolean;
}

const DEG = Math.PI / 180;

/**
 * Hub-grade high-contrast IR etching / oscilloscope relief full-screen horror jumpscare overlay.
 * Completely replaced by a calm non-flashing banner when reducedIntensity is active.
 */
export const JumpscareOverlay: React.FC<JumpscareOverlayProps> = ({
  kind,
  reducedIntensity,
}) => {
  const uid = useId().replace(/:/g, '');

  // 68 procedural horizontal oscilloscope telemetry traces whose vertical relief sculpts a screaming phantom face
  const waveformLines = useMemo(() => {
    return Array.from({ length: 68 }, (_, row) => {
      const yBase = 48 + row * 12.2;
      let d = `M 0 ${yBase.toFixed(1)}`;
      for (let x = 24; x <= 1440; x += 24) {
        const dx = (x - 720) / 260;
        const dy = (yBase - 445) / 295;
        const faceMask = Math.max(0, 1 - (dx * dx + dy * dy));

        // Carve hollow left/right eye pits + vertical screaming mouth pit
        const eyeL = Math.hypot((x - 606) / 62, (yBase - 365) / 48);
        const eyeR = Math.hypot((x - 834) / 62, (yBase - 365) / 48);
        const mouth = Math.hypot((x - 720) / 76, (yBase - 575) / 112);

        const browLift = faceMask * (18 + Math.sin(x * 0.032 + row * 0.55) * 14);
        const pitDrop =
          (eyeL < 1 ? (1 - eyeL) * 46 : 0) +
          (eyeR < 1 ? (1 - eyeR) * 46 : 0) +
          (mouth < 1 ? (1 - mouth) * 58 : 0);

        const jitter = Math.sin(x * 0.14 + row * 1.9) * (3 + faceMask * 8);
        const y = yBase - browLift + pitDrop + jitter;
        d += ` L ${x} ${y.toFixed(1)}`;
      }
      return {
        d,
        crimson: row % 9 === 0 || (yBase > 320 && yBase < 410 && row % 3 === 0),
      };
    });
  }, []);

  // Chiaroscuro copperplate shadow cross-hatch lines for gaunt hollows
  const faceHatches = useMemo(() => {
    const segs: Array<[number, number, number, number]> = [];
    for (let i = 0; i < 36; i += 1) {
      const y = 390 + i * 7.5;
      segs.push([518 + (i % 4) * 4, y, 588 + (i % 3) * 5, y + 18]);
      segs.push([922 - (i % 4) * 4, y, 852 - (i % 3) * 5, y + 18]);
    }
    return segs;
  }, []);

  // 28 procedural radial & concentric spiderweb glass fractures centered around eye impact (720, 388)
  const glassCracks = useMemo(() => {
    const rays: Array<{ d: string; w: number }> = [];
    for (let i = 0; i < 18; i += 1) {
      const a = (i * 20 + (i % 3) * 6) * DEG;
      const rMid = 180 + (i % 4) * 45;
      const rEnd = 680 + (i % 3) * 140;
      const x1 = 720 + Math.cos(a) * rMid;
      const y1 = 388 + Math.sin(a) * rMid;
      const x2 = 720 + Math.cos(a + 0.06) * rEnd;
      const y2 = 388 + Math.sin(a + 0.06) * rEnd;
      rays.push({
        d: `M 720 388 L ${x1.toFixed(0)} ${y1.toFixed(0)} L ${x2.toFixed(0)} ${y2.toFixed(0)}`,
        w: i % 3 === 0 ? 2.4 : 1.1,
      });
    }
    return rays;
  }, []);

  // Fine asymmetrical dripping hair wisps plastered across lens
  const hairStrands = useMemo(() => {
    return Array.from({ length: 34 }, (_, i) => {
      const startX = 485 + i * 14.2;
      const startY = 80 + Math.abs(i - 17) * 5.2;
      const ctrlX = startX + Math.sin(i * 1.4) * 42;
      const endX = startX + (i < 17 ? -38 : 38) + Math.cos(i * 2.1) * 26;
      const endY = startY + 260 + (i % 5) * 75;
      return `M ${startX.toFixed(0)} ${startY.toFixed(0)} Q ${ctrlX.toFixed(0)} ${((startY + endY) * 0.5).toFixed(0)} ${endX.toFixed(0)} ${endY.toFixed(0)}`;
    });
  }, []);

  // 16 perimeter flange studs on shattered airlock porthole
  const breachStuds = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const rad = i * 22.5 * DEG;
      return { cx: 720 + Math.cos(rad) * 355, cy: 450 + Math.sin(rad) * 355 };
    });
  }, []);

  if (!kind) return null;

  if (reducedIntensity) {
    return (
      <div className="reduced-scare-banner" role="alert">
        <strong>警报触发</strong>
        <span>
          {kind === 'glass-face'
            ? 'B3-0412 观测镜面发生直视冲击（已按缓和模式屏蔽强闪影像）。'
            : kind === 'airlock-breach'
              ? '北侧压力气闸突破告警（已按缓和模式屏蔽强闪影像）。'
              : '40.4317 MHz 声学回授过载（已按缓和模式屏蔽强闪影像）。'}
        </span>
      </div>
    );
  }

  return (
    <div className="jumpscare-backdrop" role="alert" aria-live="assertive">
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="jumpscare-svg"
      >
        <defs>
          <radialGradient id={`${uid}-vig`} cx="50%" cy="48%" r="58%">
            <stop offset="32%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.96" />
          </radialGradient>
          <radialGradient id={`${uid}-ir-flash`} cx="50%" cy="44%" r="52%">
            <stop offset="0%" stopColor="#e2edf7" />
            <stop offset="46%" stopColor="#8597a8" />
            <stop offset="82%" stopColor="#26323e" />
            <stop offset="100%" stopColor="#06090d" />
          </radialGradient>
          <radialGradient id={`${uid}-breach-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#dc2626" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#450a0a" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#020305" stopOpacity="0.95" />
          </radialGradient>
          <filter id={`${uid}-noise`} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="3" result="n" />
            <feColorMatrix type="saturate" values="0" in="n" result="g" />
            <feComponentTransfer in="g" result="a">
              <feFuncA type="linear" slope="0.09" />
            </feComponentTransfer>
            <feBlend in="SourceGraphic" in2="a" mode="screen" />
          </filter>
        </defs>

        <rect width="1440" height="900" fill="#020306" />

        <g filter={`url(#${uid}-noise)`}>
          {kind === 'glass-face' && (
            <g>
              {/* Stark IR backlit shoulder shroud & stretched sternocleidomastoid tendons */}
              <path d="M 300 900 C 330 620 430 530 720 508 C 1010 530 1110 620 1140 900 Z" fill="#05080d" />
              <polygon points="622,550 676,758 656,770 598,580" fill="#18222e" opacity="0.65" />
              <polygon points="818,550 764,758 784,770 842,580" fill="#18222e" opacity="0.65" />

              {/* Gaunt asymmetric skull & zygomatic ridge under harsh cold IR strobe */}
              <path
                d="M 488 358 C 466 196 546 76 720 76 C 894 76 974 196 952 358 C 934 484 892 590 832 674 C 788 738 762 764 720 764 C 678 764 652 738 608 674 C 548 590 506 484 488 358 Z"
                fill={`url(#${uid}-ir-flash)`}
              />

              {/* Deep carved orbital sockets, zygomatic shadows & temple hollows */}
              <path d="M 516 336 Q 596 290 676 350 Q 644 432 562 422 Q 520 406 516 336 Z" fill="#04060a" />
              <path d="M 924 336 Q 844 290 764 350 Q 796 432 878 422 Q 920 406 924 336 Z" fill="#04060a" />
              <polygon points="502,418 596,608 532,576" fill="#0e141c" opacity="0.86" />
              <polygon points="938,418 844,608 908,576" fill="#0e141c" opacity="0.86" />

              {/* Chiaroscuro engraving cross-hatch shadow contour along jaw/cheeks */}
              <g stroke="#080c12" strokeWidth="1.6" strokeOpacity="0.48">
                {faceHatches.map(([x1, y1, x2, y2], idx) => (
                  <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} />
                ))}
              </g>

              {/* Pinched sharp nasal bridge highlight & deep nostril recesses */}
              <polygon points="710,322 730,322 742,478 720,496 698,478" fill="#cbd5e1" opacity="0.34" />
              <ellipse cx="705" cy="484" rx="8.5" ry="13" fill="#020305" />
              <ellipse cx="735" cy="484" rx="8.5" ry="13" fill="#020305" />

              {/* Unblinking wide almond eyes with scleral capillaries & pinpoint IR catchlights */}
              <path d="M 536 356 Q 600 314 664 358 Q 600 404 536 356 Z" fill="#f8fafc" />
              <path d="M 904 356 Q 840 314 776 358 Q 840 404 904 356 Z" fill="#f8fafc" />
              <circle cx="600" cy="358" r="14" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
              <circle cx="840" cy="358" r="14" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
              <circle cx="600" cy="358" r="7.5" fill="#010204" />
              <circle cx="840" cy="358" r="7.5" fill="#010204" />
              {/* Dual IR ring illuminator reflections in each pupil */}
              <circle cx="595" cy="354" r="2.6" fill="#ffffff" />
              <circle cx="605" cy="355" r="1.4" fill="#ffffff" opacity="0.7" />
              <circle cx="835" cy="354" r="2.6" fill="#ffffff" />
              <circle cx="845" cy="355" r="1.4" fill="#ffffff" opacity="0.7" />

              {/* Screaming unhinged jaw cavity & shadowed upper teeth striations */}
              <path
                d="M 640 558 Q 720 518 800 558 C 794 670 762 726 720 726 C 678 726 646 670 640 558 Z"
                fill="#020305"
                stroke="#18212d"
                strokeWidth="5"
              />
              <path d="M 656 558 L 784 558 L 776 584 L 664 584 Z" fill="#a8b6c4" opacity="0.65" />
              {[676, 692, 708, 724, 740, 756].map((tx) => (
                <line key={tx} x1={tx} y1="558" x2={tx} y2="584" stroke="#090d14" strokeWidth="1.8" />
              ))}

              {/* 34 Plastered drenched dark hair strands streaking across cheekbones */}
              <g stroke="#030508" strokeWidth="4.2" fill="none" strokeLinecap="round" opacity="0.88">
                {hairStrands.map((d, idx) => (
                  <path key={idx} d={d} />
                ))}
              </g>

              {/* Shattered observation safety glass spiderweb cracks + specular shards */}
              <g stroke="#ffffff" strokeOpacity="0.82" fill="none">
                {glassCracks.map((c, idx) => (
                  <path key={idx} d={c.d} strokeWidth={c.w} />
                ))}
                <circle cx="720" cy="388" r="135" strokeOpacity="0.34" strokeWidth="1.2" strokeDasharray="18 8" />
                <circle cx="720" cy="388" r="265" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="24 12" />
              </g>
            </g>
          )}

          {kind === 'airlock-breach' && (
            <g>
              <rect width="1440" height="900" fill={`url(#${uid}-breach-glow)`} />
              {/* Violently blown 16-stud heavy marine airlock ring */}
              <circle cx="720" cy="450" r="380" fill="#18222e" stroke="#475d73" strokeWidth="12" />
              <circle cx="720" cy="450" r="332" fill="#030508" stroke="#ef4444" strokeWidth="8" />
              <g fill="#94a3b8" stroke="#0f172a" strokeWidth="2">
                {breachStuds.map((s, idx) => (
                  <circle key={idx} cx={s.cx} cy={s.cy} r="9" />
                ))}
              </g>

              {/* Flying triangular shattered quartz glass shards bursting inward */}
              <g fill="#e0f2fe" fillOpacity="0.26" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.5">
                <polygon points="720,450 510,190 590,150" />
                <polygon points="720,450 930,210 980,290" />
                <polygon points="720,450 430,520 490,640" />
                <polygon points="720,450 990,560 910,670" />
              </g>

              {/* Multi-jointed wet gnarled hands gripping rim & lunging into camera */}
              <g fill="#9cb0c2" stroke="#080c12" strokeWidth="4" strokeLinejoin="round">
                <path d="M 190 900 L 385 520 L 348 330 L 388 308 L 456 468 L 494 268 L 542 276 L 528 470 L 598 308 L 642 330 L 574 548 L 486 900 Z" />
                <path d="M 1250 900 L 1055 520 L 1092 330 L 1052 308 L 984 468 L 946 268 L 898 276 L 912 470 L 842 308 L 798 330 L 866 548 L 954 900 Z" />
              </g>
              {/* Knuckle & fingertip crease hatching */}
              <g stroke="#293847" strokeWidth="2.5" opacity="0.65">
                <line x1="366" y1="362" x2="394" y2="352" />
                <line x1="498" y1="336" x2="532" y2="338" />
                <line x1="942" y1="336" x2="908" y2="338" />
                <line x1="1074" y1="362" x2="1046" y2="352" />
              </g>
            </g>
          )}

          {kind === 'frequency-phantom' && (
            <g>
              {/* 68 Horizontal oscilloscope relief scan traces sculpting a screaming phantom visage */}
              <g fill="none">
                {waveformLines.map((w, idx) => (
                  <path
                    key={idx}
                    d={w.d}
                    stroke={w.crimson ? '#ff3b30' : '#e0f2fe'}
                    strokeOpacity={w.crimson ? 0.92 : 0.72}
                    strokeWidth={w.crimson ? 2.1 : 1.4}
                  />
                ))}
              </g>
              <text
                x="720"
                y="112"
                textAnchor="middle"
                fill="#ff3b30"
                fontSize="34"
                fontWeight="700"
                fontFamily="Geist Mono, monospace"
                letterSpacing="10"
              >
                40.4317 MHz OVERLOAD
              </text>
            </g>
          )}
        </g>

        <rect width="1440" height="900" fill={`url(#${uid}-vig)`} />
      </svg>
    </div>
  );
};
