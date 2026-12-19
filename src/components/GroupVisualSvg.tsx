import React from 'react';
import { GroupId } from '../types/pharmacology';

interface GroupVisualSvgProps {
  groupId: GroupId;
  recallMode?: boolean;
}

/**
 * Crisp, standalone symbolic SVG memory scenes for groups without raster artwork (IB, IC, II, IV)
 * and fallback schematics. When recallMode is true, all drug/mechanism text labels disappear,
 * leaving pure concrete mnemonic symbols for active self-testing.
 */
export const GroupVisualSvg: React.FC<GroupVisualSvgProps> = ({
  groupId,
  recallMode = false,
}) => {
  if (groupId === 'IB') {
    return (
      <svg viewBox="0 0 800 420" className="w-full h-full" role="img" aria-label="Sınıf IB bütünsel görsel hafıza sahnesi">
        <defs>
          <linearGradient id="bgIB" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#082f49" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill="url(#bgIB)" />
        {/* Left bay: Lider Doktor IV Syringe + Ischemic Heart + Dizzy Brain Stars */}
        <rect x="28" y="28" width="356" height="364" rx="18" fill="#0f172a" stroke="#0284c7" strokeWidth="2" />
        {/* Shortened AP visual cue bar (no text!) */}
        <line x1="120" y1="68" x2="290" y2="68" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
        <line x1="120" y1="68" x2="212" y2="68" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
        {/* IV Syringe */}
        <g transform="translate(76, 130)">
          <rect x="26" y="42" width="128" height="36" rx="6" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="3" />
          <rect x="52" y="47" width="66" height="26" fill="#38bdf8" />
          <line x1="4" y1="60" x2="26" y2="60" stroke="#94a3b8" strokeWidth="7" />
          <line x1="4" y1="42" x2="4" y2="78" stroke="#94a3b8" strokeWidth="5" />
          <line x1="154" y1="60" x2="196" y2="60" stroke="#e2e8f0" strokeWidth="4" />
          {/* Darkened ischemic ventricle heart */}
          <path d="M 222 44 C 206 24, 178 44, 198 74 L 222 98 L 246 74 C 266 44, 238 24, 222 44 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="3" />
          <path d="M 218 58 L 234 72 L 220 88" fill="none" stroke="#f43f5e" strokeWidth="3" />
          {/* Dizzy stars (CNS) */}
          <circle cx="96" cy="18" r="5" fill="#fbbf24" />
          <circle cx="122" cy="10" r="4" fill="#fde68a" />
          <circle cx="146" cy="22" r="5" fill="#fbbf24" />
        </g>

        {/* Right bay: Oral Mexican Chili Capsule + Stomach Swirl + Shortened QT */}
        <rect x="416" y="28" width="356" height="364" rx="18" fill="#0f172a" stroke="#0284c7" strokeWidth="2" />
        <g transform="translate(490, 118)">
          {/* Two-tone Oral Capsule */}
          <rect x="10" y="54" width="110" height="46" rx="23" fill="#0284c7" stroke="#bae6fd" strokeWidth="3" />
          <path d="M 65 54 H 97 A 23 23 0 0 1 97 100 H 65 Z" fill="#f97316" />
          {/* Mexican Chili Pepper */}
          <path d="M 150 96 C 178 90, 200 66, 202 36 C 186 42, 174 58, 150 96 Z" fill="#ef4444" stroke="#fca5a5" strokeWidth="2.5" />
          <path d="M 200 36 Q 210 22, 220 26" fill="none" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />
          {/* Swirl (GIS / CNS) */}
          <path d="M 55 24 Q 72 10, 88 24 T 122 24" fill="none" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
        </g>

        {!recallMode && (
          <>
            <text x="206" y="106" textAnchor="middle" fill="#7dd3fc" fontSize="14" fontWeight="800">
              1B • LİDER DOKTOR (-kain İğne)
            </text>
            <text x="206" y="294" textAnchor="middle" fill="#f8fafc" fontSize="22" fontWeight="900">
              LİDOKAİN
            </text>
            <text x="206" y="322" textAnchor="middle" fill="#94a3b8" fontSize="13" fontWeight="600">
              Yalnızca IV • Post-MI Ventrikül • SSS Toksisitesi
            </text>
            <text x="206" y="352" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">
              APD KISALIR • Atriyumda Etkisiz!
            </text>

            <text x="594" y="106" textAnchor="middle" fill="#fdba74" fontSize="14" fontWeight="800">
              1B • "MEKSİKA'YA İLETİN" Kapsülü
            </text>
            <text x="594" y="294" textAnchor="middle" fill="#f8fafc" fontSize="22" fontWeight="900">
              MEKSİLETİN
            </text>
            <text x="594" y="322" textAnchor="middle" fill="#94a3b8" fontSize="13" fontWeight="600">
              Oral Analog • GİS Bulantı + SSS Tremor
            </text>
            <text x="594" y="352" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">
              LQT3 (Geç Na⁺) Tedavisinde QT Kısaltır!
            </text>
          </>
        )}
      </svg>
    );
  }

  if (groupId === 'IC') {
    return (
      <svg viewBox="0 0 800 420" className="w-full h-full" role="img" aria-label="Sınıf IC bütünsel görsel hafıza sahnesi">
        <defs>
          <linearGradient id="bgIC" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2e1065" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill="url(#bgIC)" />
        {/* Top Wide QRS Wave Symbol */}
        <path d="M 270 58 L 330 58 L 360 22 L 420 76 L 450 58 L 530 58" fill="none" stroke="#c084fc" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Left: Flekainid — Heavy Steel Brake Plate + Crossed Cracked Heart (CAST/Brugada) */}
        <rect x="28" y="92" width="356" height="300" rx="18" fill="#0f172a" stroke="#7c3aed" strokeWidth="2" />
        <g transform="translate(86, 134)">
          <rect x="8" y="24" width="112" height="72" rx="10" fill="#475569" stroke="#e2e8f0" strokeWidth="3" />
          <circle cx="24" cy="40" r="4" fill="#94a3b8" />
          <circle cx="104" cy="40" r="4" fill="#94a3b8" />
          <circle cx="24" cy="80" r="4" fill="#94a3b8" />
          <circle cx="104" cy="80" r="4" fill="#94a3b8" />
          {/* Cracked Heart with Prohibited Circle */}
          <path d="M 192 40 C 176 20, 148 40, 168 70 L 192 94 L 216 70 C 236 40, 208 20, 192 40 Z" fill="#7f1d1d" stroke="#f43f5e" strokeWidth="3" />
          <path d="M 192 42 L 184 62 L 198 72 L 188 88" fill="none" stroke="#fef08a" strokeWidth="3" />
          <circle cx="192" cy="60" r="42" fill="none" stroke="#ef4444" strokeWidth="4" />
          <line x1="162" y1="30" x2="222" y2="90" stroke="#ef4444" strokeWidth="4" />
        </g>

        {/* Right: Propafenon — Metallic Microphone/Sparks + Constricted Bronchi */}
        <rect x="416" y="92" width="356" height="300" rx="18" fill="#0f172a" stroke="#7c3aed" strokeWidth="2" />
        <g transform="translate(476, 132)">
          {/* Metallic Handbrake / Megaphone Sparks */}
          <rect x="18" y="54" width="76" height="20" rx="6" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="2.5" />
          <polygon points="94,40 132,26 132,102 94,88" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="144" cy="42" r="5" fill="#fbbf24" />
          <circle cx="152" cy="64" r="4" fill="#fde68a" />
          <circle cx="144" cy="86" r="5" fill="#fbbf24" />
          {/* Tight Bronchi (Beta-blockade asthma risk) */}
          <path d="M 198 22 V 58 L 172 90 M 198 58 L 224 90" fill="none" stroke="#fb7185" strokeWidth="7" strokeLinecap="round" />
          <circle cx="198" cy="62" r="28" fill="none" stroke="#f43f5e" strokeWidth="3" strokeDasharray="5 4" />
        </g>

        {!recallMode && (
          <>
            <text x="400" y="84" textAnchor="middle" fill="#d8b4fe" fontSize="13" fontWeight="800">
              SINIF IC • EN AĞIR Na⁺ FRENİ (QRS↑↑↑ • APD Sabit • CAST &amp; MI YASAK!)
            </text>
            <text x="206" y="294" textAnchor="middle" fill="#f8fafc" fontSize="22" fontWeight="900">
              FLEKAİNİD (-cain-)
            </text>
            <text x="206" y="322" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="600">
              "Feleği Şaşırtan -cain- Pilotu" • Saf IC (β-blokaj yok)
            </text>
            <text x="206" y="352" textAnchor="middle" fill="#f43f5e" fontSize="12" fontWeight="700">
              MI / Yapısal Kalp (CAST) &amp; Brugada YASAK!
            </text>

            <text x="594" y="294" textAnchor="middle" fill="#f8fafc" fontSize="22" fontWeight="900">
              PROPAFENON
            </text>
            <text x="594" y="322" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="600">
              "Propa-ganda Fenomeni" • IC + Hafif β-Blokaj
            </text>
            <text x="594" y="352" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">
              CAST + Astımda Bronkospazm + METALİK TAT!
            </text>
          </>
        )}
      </svg>
    );
  }

  if (groupId === 'II') {
    return (
      <svg viewBox="0 0 800 420" className="w-full h-full" role="img" aria-label="Sınıf II bütünsel görsel hafıza sahnesi">
        <defs>
          <linearGradient id="bgII" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#064e3b" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill="url(#bgII)" />

        {/* 3 Pedals side by side */}
        {/* 1: Propranolol — Dual Shackle/Pedal (Heart + Lungs) */}
        <rect x="24" y="42" width="236" height="346" rx="16" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
        <g transform="translate(62, 92)">
          <rect x="8" y="24" width="60" height="84" rx="10" fill="#10b981" stroke="#a7f3d0" strokeWidth="2.5" />
          <rect x="92" y="24" width="60" height="84" rx="10" fill="#f43f5e" stroke="#fecdd3" strokeWidth="2.5" />
          {/* Chain link between two pedals (Pranga!) */}
          <line x1="68" y1="66" x2="92" y2="66" stroke="#fbbf24" strokeWidth="6" strokeDasharray="6 3" />
          {/* Mini heart & lung icons */}
          <path d="M 38 56 C 32 48, 22 56, 28 68 L 38 78 L 48 68 C 54 56, 44 48, 38 56 Z" fill="#022c22" />
          <path d="M 122 48 V 74 M 122 60 L 108 78 M 122 60 L 136 78" stroke="#4c0519" strokeWidth="4.5" strokeLinecap="round" />
        </g>

        {/* 2: Metoprolol — Single Metro Track to Heart */}
        <rect x="282" y="42" width="236" height="346" rx="16" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
        <g transform="translate(322, 92)">
          <rect x="24" y="18" width="112" height="58" rx="12" fill="#059669" stroke="#a7f3d0" strokeWidth="2.5" />
          <rect x="38" y="30" width="36" height="22" rx="4" fill="#d1fae5" />
          <rect x="86" y="30" width="36" height="22" rx="4" fill="#d1fae5" />
          {/* Single rail track */}
          <line x1="12" y1="96" x2="148" y2="96" stroke="#34d399" strokeWidth="6" strokeLinecap="round" />
          <line x1="36" y1="88" x2="36" y2="104" stroke="#6ee7b7" strokeWidth="4" />
          <line x1="80" y1="88" x2="80" y2="104" stroke="#6ee7b7" strokeWidth="4" />
          <line x1="124" y1="88" x2="124" y2="104" stroke="#6ee7b7" strokeWidth="4" />
        </g>

        {/* 3: Esmolol — 9-min Hourglass + Wind + RBC */}
        <rect x="540" y="42" width="236" height="346" rx="16" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
        <g transform="translate(580, 92)">
          {/* Hourglass */}
          <polygon points="22,18 78,18 50,62" fill="#fbbf24" opacity="0.85" stroke="#fef08a" strokeWidth="2.5" />
          <polygon points="50,62 22,106 78,106" fill="#f59e0b" opacity="0.45" stroke="#fef08a" strokeWidth="2.5" />
          {/* Red blood cell (RBC esterase) */}
          <ellipse cx="126" cy="48" rx="24" ry="16" fill="#dc2626" stroke="#fca5a5" strokeWidth="2.5" />
          <ellipse cx="126" cy="48" rx="10" ry="6" fill="#7f1d1d" />
          {/* Breeze lines */}
          <path d="M 96 86 Q 116 78, 136 86 T 156 86" fill="none" stroke="#6ee7b7" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 104 98 Q 124 90, 144 98" fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
        </g>

        {!recallMode && (
          <>
            <text x="400" y="28" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="800">
              SINIF II • GAZ ODASINDA 3 "-olol" PEDALI (SA Faz 4↓, PR↑ • Sotalol Sınıf III'te!)
            </text>

            <text x="142" y="256" textAnchor="middle" fill="#f8fafc" fontSize="19" fontWeight="900">PROPRANOLOL</text>
            <text x="142" y="284" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">"Pro Prangalı (-olol)"</text>
            <text x="142" y="312" textAnchor="middle" fill="#cbd5e1" fontSize="11.5">Çift Pranga (β₁+β₂) • Astım YASAK</text>
            <text x="142" y="334" textAnchor="middle" fill="#94a3b8" fontSize="11">Lipofilik (kâbus) • T4→T3↓</text>

            <text x="400" y="256" textAnchor="middle" fill="#f8fafc" fontSize="19" fontWeight="900">METOPROLOL</text>
            <text x="400" y="284" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">"Metro'daki Pro (-olol)"</text>
            <text x="400" y="312" textAnchor="middle" fill="#cbd5e1" fontSize="11.5">Tek Hat (β₁) • Yüksek Dozda β₂!</text>
            <text x="400" y="334" textAnchor="middle" fill="#94a3b8" fontSize="11">Stabil HFrEF✓ • Akut KKY YASAK</text>

            <text x="658" y="256" textAnchor="middle" fill="#f8fafc" fontSize="19" fontWeight="900">ESMOLOL</text>
            <text x="658" y="284" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">"9 dk Esen Mola (-olol)"</text>
            <text x="658" y="312" textAnchor="middle" fill="#cbd5e1" fontSize="11.5">RBC Esterazı • t½ ~9 dk • IV</text>
            <text x="658" y="334" textAnchor="middle" fill="#94a3b8" fontSize="11">KC / Böbrekten Bağımsız</text>
          </>
        )}
      </svg>
    );
  }

  // Default / Class IV: Heavy Iron Padlock + Knotted Bowel (Verapamil) & Precision Balance Scale (Diltiazem)
  return (
    <svg viewBox="0 0 800 420" className="w-full h-full" role="img" aria-label="Sınıf IV bütünsel görsel hafıza sahnesi">
      <defs>
        <linearGradient id="bgIV" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4c0519" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
      </defs>
      <rect width="800" height="420" fill="url(#bgIV)" />

      {/* Left: Verapamil — Heavy Iron Padlock + Knotted Bowel */}
      <rect x="28" y="54" width="356" height="334" rx="18" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
      <g transform="translate(92, 100)">
        {/* Heavy Padlock */}
        <path d="M 30 48 V 28 A 28 28 0 0 1 86 28 V 48" fill="none" stroke="#fda4af" strokeWidth="8" />
        <rect x="16" y="48" width="84" height="72" rx="12" fill="#e11d48" stroke="#fecdd3" strokeWidth="3" />
        <circle cx="58" cy="80" r="9" fill="#4c0519" />
        <rect x="54" y="84" width="8" height="18" rx="3" fill="#4c0519" />
        {/* Knotted intestine loop (Constipation!) */}
        <path d="M 140 34 C 188 34, 188 64, 144 64 C 194 64, 194 98, 144 98 C 184 98, 184 122, 140 122" fill="none" stroke="#fbbf24" strokeWidth="11" strokeLinecap="round" />
        <line x1="138" y1="78" x2="196" y2="78" stroke="#ef4444" strokeWidth="5" />
      </g>

      {/* Right: Diltiazem — Precision Balance Scale (Heart vs Vessel) */}
      <rect x="416" y="54" width="356" height="334" rx="18" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
      <g transform="translate(486, 102)">
        {/* Pillar + Pointer Needle ("Terazi Dili") */}
        <line x1="108" y1="16" x2="108" y2="118" stroke="#fda4af" strokeWidth="5" />
        <rect x="74" y="114" width="68" height="12" rx="5" fill="#9f1239" />
        <polygon points="108,24 100,44 116,44" fill="#fbbf24" />
        {/* Beam */}
        <line x1="28" y1="36" x2="188" y2="36" stroke="#fecdd3" strokeWidth="5" strokeLinecap="round" />
        {/* Left Pan: Heart */}
        <line x1="36" y1="36" x2="36" y2="78" stroke="#94a3b8" strokeWidth="2.5" />
        <path d="M 12 78 Q 36 100, 60 78 Z" fill="#fb7185" />
        <path d="M 36 58 C 30 50, 20 58, 26 68 L 36 76 L 46 68 C 52 58, 42 50, 36 58 Z" fill="#f43f5e" />
        {/* Right Pan: Blood Vessel Tube */}
        <line x1="180" y1="36" x2="180" y2="78" stroke="#94a3b8" strokeWidth="2.5" />
        <path d="M 156 78 Q 180 100, 204 78 Z" fill="#fb7185" />
        <rect x="162" y="58" width="36" height="14" rx="7" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
      </g>

      {!recallMode && (
        <>
          <text x="400" y="34" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="800">
            SINIF IV • KALSİYUM AV KAPISI ("-dipin"ler Dışarıda • WPW &amp; HFrEF YASAK!)
          </text>

          <text x="206" y="274" textAnchor="middle" fill="#f8fafc" fontSize="22" fontWeight="900">VERAPAMİL (-pamil)</text>
          <text x="206" y="302" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="700">"VERMEM!" diyen -pamil Kilidi</text>
          <text x="206" y="330" textAnchor="middle" fill="#cbd5e1" fontSize="12">En Sert AV/İnotropi Freni + Şiddetli KABIZLIK</text>
          <text x="206" y="356" textAnchor="middle" fill="#fbbf24" fontSize="11.5">Hiperprolaktinemi • Digoksin↑ • Dofetilid YASAK!</text>

          <text x="594" y="274" textAnchor="middle" fill="#f8fafc" fontSize="22" fontWeight="900">DİLTİAZEM</text>
          <text x="594" y="302" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="700">"Dili Titiz Zemin Terazisi"</text>
          <text x="594" y="330" textAnchor="middle" fill="#cbd5e1" fontSize="12">Kalp–Damar Dengesi • Acil IV AF Hız Kontrolü</text>
          <text x="594" y="356" textAnchor="middle" fill="#fbbf24" fontSize="11.5">Daha hafif kabızlık ama WPW &amp; HFrEF yine YASAK!</text>
        </>
      )}
    </svg>
  );
};
