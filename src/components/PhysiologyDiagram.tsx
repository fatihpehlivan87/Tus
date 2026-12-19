import React from 'react';
import { GroupId } from '../types/pharmacology';

interface PhysiologyDiagramProps {
  /** Which group to highlight; 'DUAL_COMPARE' renders both Fast + Slow templates side-by-side + Separate Surface ECG */
  mode: GroupId | 'DUAL_COMPARE';
  recallMode?: boolean;
}

/**
 * Scientifically accurate cardiac electrophysiology schematic with TWO STRICTLY SEPARATE templates:
 * 1) Fast-response non-pacemaker cell (Ventricular myocardium / Purkinje): Phase 0 = Fast Na+, Phase 3 = K+
 * 2) Slow-response pacemaker/nodal cell (SA / AV node): Phase 4 = If/spontaneous, Phase 0 = L-type Ca2+
 * Plus a clearly separated Surface ECG band emphasizing that ECG != single-cell action potential.
 * All curves are explicitly labeled as illustrative / non-to-scale educational diagrams.
 */
export const PhysiologyDiagram: React.FC<PhysiologyDiagramProps> = ({
  mode,
  recallMode = false,
}) => {
  // Full dual-template comparison for Scene 2 in VisualScenesView
  if (mode === 'DUAL_COMPARE') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full" role="img" aria-label="İki ayrı kardiyak aksiyon potansiyeli şablonu ve yüzey EKG ilişkisi">
        <rect width="800" height="500" fill="#020617" />

        {/* TOP-LEFT PANEL: FAST-RESPONSE (VENTRICULAR / PURKINJE) */}
        <rect x="16" y="14" width="376" height="318" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
        {/* Grid */}
        {[95, 165, 235, 295].map((y) => (
          <line key={`fl-${y}`} x1="56" y1={y} x2="376" y2={y} stroke="#1e293b" strokeWidth="1" />
        ))}
        <line x1="56" y1="62" x2="56" y2="305" stroke="#475569" strokeWidth="1.8" />
        <line x1="56" y1="305" x2="376" y2="305" stroke="#475569" strokeWidth="1.8" />

        {/* Baseline Fast-Response Ventricular AP (-90 mV -> +20 mV -> plateau -> -90 mV) */}
        <path
          d="M 64 282 L 106 282 L 118 88 L 142 118 C 175 110, 215 114, 244 134 C 268 164, 282 232, 300 282 L 368 282"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Class IC: Markedly slowed Phase 0, APD unchanged */}
        <path
          d="M 106 282 L 146 104"
          fill="none"
          stroke="#a78bfa"
          strokeWidth="3.2"
          strokeDasharray="6 4"
        />
        {/* Class IB: Shortened Phase 3 (APD↓) */}
        <path
          d="M 224 124 C 246 164, 260 232, 274 282"
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="2.8"
          strokeDasharray="4 4"
        />
        {/* Class III & IA: Prolonged Phase 3 (APD↑, ERP↑) */}
        <path
          d="M 244 134 C 292 164, 316 232, 344 282"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="3.5"
          strokeDasharray="7 4"
        />

        {/* TOP-RIGHT PANEL: SLOW-RESPONSE (SA / AV NODAL PACEMAKER) */}
        <rect x="408" y="14" width="376" height="318" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
        {[95, 165, 235, 295].map((y) => (
          <line key={`sl-${y}`} x1="448" y1={y} x2="768" y2={y} stroke="#1e293b" strokeWidth="1" />
        ))}
        <line x1="448" y1="62" x2="448" y2="305" stroke="#475569" strokeWidth="1.8" />
        <line x1="448" y1="305" x2="768" y2="305" stroke="#475569" strokeWidth="1.8" />
        {/* Threshold line (~ -40 mV) */}
        <line x1="448" y1="215" x2="768" y2="215" stroke="#475569" strokeWidth="1" strokeDasharray="4 4" />

        {/* Baseline Slow-Response Nodal AP (-60 mV spontaneous Phase 4 -> Ca2+ Phase 0 -> K+ Phase 3; NO plateau!) */}
        <path
          d="M 456 268 L 542 215 Q 572 118, 594 118 Q 618 118, 650 268 L 736 215"
          fill="none"
          stroke="#34d399"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Class II (Beta-blocker): Flattened Phase 4 spontaneous slope (delayed threshold) */}
        <path
          d="M 456 268 L 598 215"
          fill="none"
          stroke="#10b981"
          strokeWidth="3.2"
          strokeDasharray="6 4"
        />
        {/* Class IV (Non-DHP Ca2+): Reduced Nodal Phase 0 slope & amplitude */}
        <path
          d="M 542 215 Q 584 148, 616 148 Q 644 148, 676 268"
          fill="none"
          stroke="#fb7185"
          strokeWidth="3.4"
          strokeDasharray="7 4"
        />

        {/* BOTTOM BAND: SEPARATE SURFACE ECG (EXPLICITLY NOT AN ACTION POTENTIAL!) */}
        <rect x="16" y="346" width="768" height="140" rx="14" fill="#091124" stroke="#1e3a5f" strokeWidth="1.5" />
        {/* Surface ECG strip */}
        <path
          d="M 44 434 L 116 434 Q 134 410, 152 434 L 222 434 L 232 446 L 246 392 L 260 452 L 272 434 L 392 434 Q 442 396, 492 434 L 560 434 Q 578 410, 596 434 L 666 434 L 676 446 L 690 392 L 704 452 L 716 434 L 764 434"
          fill="none"
          stroke="#22c55e"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Interval highlight brackets (visible even in Recall Mode!) */}
        <line x1="118" y1="464" x2="224" y2="464" stroke="#fb7185" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="230" y1="464" x2="274" y2="464" stroke="#a78bfa" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="230" y1="476" x2="496" y2="476" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />

        {!recallMode && (
          <>
            {/* Fast Panel Labels */}
            <text x="204" y="36" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="800">
              ŞABLON A: HIZLI YANITLI (Ventrikül / Purkinje)
            </text>
            <text x="204" y="52" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
              Faz 0 = Hızlı Na⁺ Girişi • Faz 3 = K⁺ Çıkışı (Temsili, ölçeksiz)
            </text>
            <text x="50" y="94" textAnchor="end" fill="#94a3b8" fontSize="10">+20</text>
            <text x="50" y="286" textAnchor="end" fill="#94a3b8" fontSize="10">-90</text>
            <text x="150" y="88" fill="#c4b5fd" fontSize="11" fontWeight="700">Faz 0 (Na⁺: IC↑↑↑)</text>
            <text x="192" y="106" textAnchor="middle" fill="#94a3b8" fontSize="10">Faz 2 Plato</text>
            <text x="315" y="192" textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="700">Faz 3 (III &amp; IA↑)</text>
            <text x="234" y="254" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">IB↓</text>

            {/* Slow Panel Labels */}
            <text x="596" y="36" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="800">
              ŞABLON B: YAVAŞ YANITLI (SA / AV Düğüm)
            </text>
            <text x="596" y="52" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
              Faz 4 = Spontan (If) • Faz 0 = L-tipi Ca²⁺ (Hızlı Na⁺ YOK!)
            </text>
            <text x="442" y="122" textAnchor="end" fill="#94a3b8" fontSize="10">+10</text>
            <text x="442" y="218" textAnchor="end" fill="#94a3b8" fontSize="9.5">-40</text>
            <text x="442" y="272" textAnchor="end" fill="#94a3b8" fontSize="10">-60</text>
            <text x="510" y="294" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="700">Faz 4 (II: Eğim↓)</text>
            <text x="646" y="106" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700">Nodal Faz 0 (Ca²⁺: IV↓)</text>

            {/* Bottom ECG Labels */}
            <text x="400" y="368" textAnchor="middle" fill="#86efac" fontSize="12.5" fontWeight="800">
              YÜZEY EKG ≠ TEK HÜCRE AKSİYON POTANSİYELİ (Toplam Kardiyak Elektriksel Vektör)
            </text>
            <text x="171" y="458" textAnchor="middle" fill="#fda4af" fontSize="10.5" fontWeight="700">
              PR (AV: II↑, IV↑)
            </text>
            <text x="252" y="458" textAnchor="middle" fill="#c4b5fd" fontSize="10.5" fontWeight="700">
              QRS (IC↑↑↑, IA↑)
            </text>
            <text x="372" y="484" textAnchor="middle" fill="#fcd34d" fontSize="10.5" fontWeight="700">
              QT = Depolarizasyon + Repolarizasyon (III↑↑, IA↑)
            </text>
            <text x="650" y="392" textAnchor="middle" fill="#94a3b8" fontSize="10">
              Kalp Hızı (RR): SA Faz 4 (II↓, IV↓, Atropin↑)
            </text>
          </>
        )}
      </svg>
    );
  }

  // Single-group focused physiological schematic for holistic group cards
  const isSlow = mode === 'II' || mode === 'IV';
  const isMixed = mode === 'NON_VW';

  if (isMixed) {
    return (
      <svg viewBox="0 0 640 220" className="w-full h-full" role="img" aria-label="Sınıflandırma dışı 4 ajanın ayrı fizyolojik hedefleri">
        <rect width="640" height="220" fill="#020617" rx="12" />
        {/* 4 distinct physiology mini-tiles (NO single fake AP curve!) */}
        {[
          { x: 14, color: '#ef4444', bg: '#450a0a', title: 'Adenozin (Nodal)', line1: 'A₁ (Gi) → K⁺ Çıkışı↑', line2: 'AV Hiperpolarizasyon (<10 sn)' },
          { x: 170, color: '#eab308', bg: '#422006', title: 'Digoksin (Pompa+AV)', line1: 'Na⁺/K⁺-ATPaz Blokajı', line2: 'Ca²⁺ᵢ↑ + Vagus↑ (PR↑)' },
          { x: 326, color: '#38bdf8', bg: '#082f49', title: 'MgSO₄ (Ventrikül)', line1: 'Membran / Ca²⁺ Modülasyonu', line2: 'EAD Baskılar (TdP Sonlanır)' },
          { x: 482, color: '#10b981', bg: '#064e3b', title: 'Atropin (SA/AV Nodal)', line1: 'M₂ Antagonisti', line2: 'Vagal Fren Kalkar (Hız↑)' },
        ].map((tile, idx) => (
          <g key={idx}>
            <rect x={tile.x} y="16" width="144" height="152" rx="10" fill={tile.bg} stroke={tile.color} strokeWidth="1.6" />
            {/* Distinct mini physiological curve icon per tile */}
            {idx === 0 && (
              <path d={`M ${tile.x + 18} 96 L ${tile.x + 56} 96 L ${tile.x + 76} 122 L ${tile.x + 126} 122`} fill="none" stroke="#fca5a5" strokeWidth="3.5" strokeLinecap="round" />
            )}
            {idx === 1 && (
              <g transform={`translate(${tile.x + 42}, 62)`}>
                <circle cx="30" cy="30" r="24" fill="none" stroke="#fde047" strokeWidth="3" />
                <line x1="14" y1="14" x2="46" y2="46" stroke="#ef4444" strokeWidth="3" />
              </g>
            )}
            {idx === 2 && (
              <g>
                <path d={`M ${tile.x + 18} 92 Q ${tile.x + 32} 62, ${tile.x + 46} 92 T ${tile.x + 74} 92`} fill="none" stroke="#fb7185" strokeWidth="2.8" />
                <line x1={tile.x + 78} y1="92" x2={tile.x + 128} y2="92" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            )}
            {idx === 3 && (
              <path d={`M ${tile.x + 18} 118 L ${tile.x + 62} 66 L ${tile.x + 84} 118 L ${tile.x + 126} 66`} fill="none" stroke="#6ee7b7" strokeWidth="3.2" strokeLinecap="round" />
            )}
            {!recallMode && (
              <>
                <text x={tile.x + 72} y="38" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="800">
                  {tile.title}
                </text>
                <text x={tile.x + 72} y="142" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontWeight="700">
                  {tile.line1}
                </text>
                <text x={tile.x + 72} y="157" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  {tile.line2}
                </text>
              </>
            )}
          </g>
        ))}
        {!recallMode && (
          <text x="320" y="198" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
            Temsili şema: Bu 4 ajan tek bir iyon kanalı veya tek bir AP eğrisi paylaşmaz; her biri farklı hedefe etki eder.
          </text>
        )}
      </svg>
    );
  }

  if (isSlow) {
    const isClassII = mode === 'II';
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full" role="img" aria-label={`Sınıf ${mode} yavaş yanıtlı SA/AV nodal aksiyon potansiyeli şablonu`}>
        <rect width="640" height="240" fill="#020617" rx="12" />
        {/* Left: Slow-response Nodal AP */}
        <rect x="12" y="12" width="380" height="216" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
        <line x1="48" y1="48" x2="48" y2="202" stroke="#475569" strokeWidth="1.5" />
        <line x1="48" y1="202" x2="376" y2="202" stroke="#475569" strokeWidth="1.5" />
        <line x1="48" y1="146" x2="376" y2="146" stroke="#475569" strokeWidth="1" strokeDasharray="4 4" />

        {/* Baseline Nodal AP */}
        <path
          d="M 56 184 L 140 146 Q 170 68, 194 68 Q 218 68, 250 184 L 334 146"
          fill="none"
          stroke="#64748b"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {isClassII ? (
          /* Class II: Flattened Phase 4 slope -> delayed beat */
          <path
            d="M 56 184 L 194 146 Q 224 72, 248 72 Q 272 72, 304 184 L 370 164"
            fill="none"
            stroke="#10b981"
            strokeWidth="4"
            strokeDasharray="7 4"
            strokeLinecap="round"
          />
        ) : (
          /* Class IV: Direct L-type Ca2+ blockade -> markedly slower, lower Nodal Phase 0 */
          <path
            d="M 56 184 L 154 146 Q 198 96, 232 96 Q 264 96, 298 184 L 368 152"
            fill="none"
            stroke="#fb7185"
            strokeWidth="4"
            strokeDasharray="7 4"
            strokeLinecap="round"
          />
        )}

        {/* Right: Separate Surface ECG Box */}
        <rect x="404" y="12" width="224" height="216" rx="10" fill="#091124" stroke="#1e3a5f" strokeWidth="1.2" />
        {/* Baseline vs Prolonged PR ECG */}
        <path
          d="M 420 132 L 438 132 Q 448 116, 458 132 L 502 132 L 508 140 L 516 98 L 524 144 L 531 132 L 566 132 Q 584 112, 602 132 L 616 132"
          fill="none"
          stroke="#22c55e"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <line x1="438" y1="160" x2="504" y2="160" stroke={isClassII ? '#10b981' : '#fb7185'} strokeWidth="4" strokeLinecap="round" />

        {!recallMode && (
          <>
            <text x="202" y="32" textAnchor="middle" fill={isClassII ? '#6ee7b7' : '#fda4af'} fontSize="11.5" fontWeight="800">
              YAVAŞ YANITLI ŞABLON (SA / AV Düğüm — Hızlı Na⁺ YOK!)
            </text>
            <text x="42" y="74" textAnchor="end" fill="#94a3b8" fontSize="9.5">+10</text>
            <text x="42" y="149" textAnchor="end" fill="#94a3b8" fontSize="9">-40</text>
            <text x="42" y="188" textAnchor="end" fill="#94a3b8" fontSize="9.5">-60</text>
            <text x="140" y="218" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">
              {isClassII ? 'Sınıf II: ↓cAMP → Faz 4 Eğimi Yatıklaşır' : 'Sınıf IV: L-tipi Ca²⁺↓ → Nodal Faz 0 Yavaşlar'}
            </text>
            <text x="516" y="34" textAnchor="middle" fill="#86efac" fontSize="11" fontWeight="800">
              Yüzey EKG (AP ≠ EKG)
            </text>
            <text x="516" y="50" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              Temsili / ölçeksiz özet
            </text>
            <text x="472" y="178" textAnchor="middle" fill={isClassII ? '#6ee7b7' : '#fda4af'} fontSize="11" fontWeight="800">
              PR↑ • Hız↓
            </text>
            <text x="516" y="206" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              QRS ve QT belirgin değişmez
            </text>
          </>
        )}
      </svg>
    );
  }

  // Fast-Response Ventricular/Purkinje Template for IA, IB, IC, III
  const accentColor =
    mode === 'IA'
      ? '#818cf8'
      : mode === 'IB'
      ? '#38bdf8'
      : mode === 'IC'
      ? '#c084fc'
      : '#f59e0b';

  const overlayPath =
    mode === 'IA'
      ? 'M 64 188 L 96 188 L 116 68 L 146 94 C 194 88, 240 94, 276 116 C 304 140, 322 164, 344 188 L 372 188'
      : mode === 'IB'
      ? 'M 64 188 L 96 188 L 106 64 L 132 90 C 164 86, 190 92, 212 110 C 232 134, 246 164, 260 188 L 372 188'
      : mode === 'IC'
      ? 'M 64 188 L 96 188 L 136 74 L 160 94 C 192 88, 224 94, 250 112 C 272 136, 286 164, 300 188 L 372 188'
      : 'M 64 188 L 96 188 L 106 64 L 132 90 C 184 86, 246 92, 286 116 C 316 142, 336 164, 356 188 L 372 188';

  const bottomCaption =
    mode === 'IA'
      ? 'Sınıf IA: Faz 0 Orta↓ + Faz 3 Uzar (APD↑, ERP↑)'
      : mode === 'IB'
      ? 'Sınıf IB: Faz 0 Normalde Sabit + Faz 3 Kısalır (APD↓)'
      : mode === 'IC'
      ? 'Sınıf IC: Faz 0 En Sert↓ + Faz 3 / APD Değişmez'
      : 'Sınıf III: Faz 0 Sabit (saf) + Faz 3 Belirgin Uzar (APD↑↑)';

  const ecgSummaryTag =
    mode === 'IA'
      ? 'QRS↑ • QT↑ (TdP!)'
      : mode === 'IB'
      ? 'QRS Sabit • QT Sabit/↓'
      : mode === 'IC'
      ? 'QRS↑↑↑ • QT Sabit'
      : 'QT↑↑ (TdP; Amio nadir)';

  return (
    <svg viewBox="0 0 640 240" className="w-full h-full" role="img" aria-label={`Sınıf ${mode} hızlı yanıtlı ventriküler aksiyon potansiyeli şablonu`}>
      <rect width="640" height="240" fill="#020617" rx="12" />
      {/* Left: Fast-response Ventricular/Purkinje AP */}
      <rect x="12" y="12" width="380" height="216" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
      <line x1="48" y1="48" x2="48" y2="202" stroke="#475569" strokeWidth="1.5" />
      <line x1="48" y1="202" x2="376" y2="202" stroke="#475569" strokeWidth="1.5" />

      {/* Baseline Ventricular AP */}
      <path
        d="M 64 188 L 96 188 L 106 64 L 132 90 C 170 86, 214 92, 246 112 C 270 136, 284 164, 300 188 L 372 188"
        fill="none"
        stroke="#64748b"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Group Effect Dashed Curve */}
      <path
        d={overlayPath}
        fill="none"
        stroke={accentColor}
        strokeWidth="4"
        strokeDasharray="7 4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right: Separate Surface ECG Box */}
      <rect x="404" y="12" width="224" height="216" rx="10" fill="#091124" stroke="#1e3a5f" strokeWidth="1.2" />
      <path
        d={
          mode === 'IC'
            ? 'M 420 132 L 438 132 Q 446 118, 454 132 L 470 132 L 480 144 L 494 94 L 510 148 L 524 132 L 558 132 Q 578 112, 598 132 L 616 132'
            : mode === 'III' || mode === 'IA'
            ? 'M 420 132 L 436 132 Q 444 118, 452 132 L 468 132 L 474 140 L 482 96 L 490 144 L 498 132 L 566 132 Q 588 108, 610 132 L 618 132'
            : 'M 420 132 L 438 132 Q 446 118, 454 132 L 472 132 L 477 140 L 485 96 L 493 144 L 500 132 L 534 132 Q 552 114, 570 132 L 616 132'
        }
        fill="none"
        stroke="#22c55e"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Highlighted ECG bracket */}
      {mode === 'IC' ? (
        <line x1="472" y1="160" x2="526" y2="160" stroke={accentColor} strokeWidth="4" strokeLinecap="round" />
      ) : mode === 'III' || mode === 'IA' ? (
        <line x1="472" y1="160" x2="610" y2="160" stroke={accentColor} strokeWidth="4" strokeLinecap="round" />
      ) : (
        <line x1="472" y1="160" x2="570" y2="160" stroke={accentColor} strokeWidth="4" strokeLinecap="round" />
      )}

      {!recallMode && (
        <>
          <text x="202" y="32" textAnchor="middle" fill={accentColor} fontSize="11.5" fontWeight="800">
            HIZLI YANITLI ŞABLON (Ventrikül / Purkinje — Faz 0: Na⁺)
          </text>
          <text x="42" y="68" textAnchor="end" fill="#94a3b8" fontSize="9.5">+20</text>
          <text x="42" y="192" textAnchor="end" fill="#94a3b8" fontSize="9.5">-90</text>
          <text x="202" y="218" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">
            {bottomCaption}
          </text>
          <text x="516" y="34" textAnchor="middle" fill="#86efac" fontSize="11" fontWeight="800">
            Yüzey EKG (AP ≠ EKG)
          </text>
          <text x="516" y="50" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
            Temsili / ölçeksiz özet
          </text>
          <text x="516" y="182" textAnchor="middle" fill={accentColor} fontSize="11" fontWeight="800">
            {ecgSummaryTag}
          </text>
          <text x="516" y="206" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
            Gri çizgi: Bazal • Kesikli: İlaç etkisi
          </text>
        </>
      )}
    </svg>
  );
};
