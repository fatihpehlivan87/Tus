export type GroupId = 'IA' | 'IB' | 'IC' | 'II' | 'III' | 'IV' | 'NON_VW';

export type MasteryDimension = 'group' | 'mechanism' | 'sideEffect';

export interface StemRule {
  stem: string;
  meaning: string;
  examples: string[];
  trapNote: string;
}

export interface DrugGroup {
  id: GroupId;
  name: string;
  shortName: string;
  classificationNote: string;
  stationName: string;
  targetChannel: string;
  apPhase: string;
  apEffect: string;
  ekgEffect: string;
  coreRule: string;
  memoryAnchor: string;
  accent: 'indigo' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose' | 'slate';
  commonMechanisms: string[];
  commonSideEffects: string[];
  contraindications: string[];
}

export interface RealStemInfo {
  stem: string;
  meaning: string;
  isException?: boolean;
  exceptionNote?: string;
}

export interface PhoneticHook {
  cue: string;
  explanation: string;
}

export interface Drug {
  id: string;
  name: string;
  englishName: string;
  groupId: GroupId;
  classificationBadge: string;
  syllables: string[];
  realStem: RealStemInfo | null;
  phoneticHook: PhoneticHook;
  alternativeMemory?: string;
  palaceLocation: string;
  mechanisms: string[];
  derivableFromMechanism: string[];
  mustMemorize: string[];
  keySideEffects: string[];
  indications: string[];
  contraindications: string[];
  ekgSummary: string;
  interactions: string[];
  tusTrap: string;
  referenceIds: string[];
  recallPrompts: {
    groupCue: string;
    mechanismCue: string;
    sideEffectCue: string;
  };
}

export interface ComparisonPair {
  id: string;
  title: string;
  drugIds: string[];
  sharedTraits: string;
  distinctions: {
    drugId: string;
    keyDifference: string;
    memoryTag: string;
  }[];
}

export interface SideEffectChallenge {
  id: string;
  sideEffect: string;
  prompt: string;
  acceptedDrugIds: string[];
  nuanceNote: string;
  isMultiAnswer: boolean;
}

export interface SceneHotspot {
  id: string;
  label: string;
  shortTag: string;
  x: number;
  y: number;
  drugId?: string;
  groupId?: GroupId;
  recallQuestion: string;
  memoryCue: string;
  pharmacologyNote: string;
}

export interface VisualScene {
  id: string;
  sceneKey:
    | 'station-map'
    | 'action-potential'
    | 'class-i-room'
    | 'class-ii-iv-room'
    | 'class-iii-special-room';
  title: string;
  subtitle: string;
  description: string;
  hotspots: SceneHotspot[];
}

export interface ReferenceItem {
  id: string;
  citation: string;
  note: string;
}

export interface TopicPack {
  id: string;
  title: string;
  subtitle: string;
  version: string;
  disclaimer: string;
  memoryFramework: {
    title: string;
    summary: string;
  };
  stems: StemRule[];
  groups: DrugGroup[];
  drugs: Drug[];
  comparisons: ComparisonPair[];
  sideEffectChallenges: SideEffectChallenge[];
  visualScenes: VisualScene[];
  references: ReferenceItem[];
}

export interface DimensionProgress {
  level: number; // 0 (new) to 5 (mastered)
  correctCount: number;
  wrongCount: number;
  nextReviewAt: number; // epoch ms
  lastReviewedAt: number | null;
}

export interface DrugProgress {
  group: DimensionProgress;
  mechanism: DimensionProgress;
  sideEffect: DimensionProgress;
}

export type MemoryRating = 'helpful' | 'confusing' | null;

export interface UserState {
  progress: Record<string, DrugProgress>;
  notes: Record<string, string>;
  ratings: Record<string, MemoryRating>;
  mistakes: {
    drugId: string;
    dimension: MasteryDimension;
    timestamp: number;
  }[];
}
