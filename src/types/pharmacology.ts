export type GroupId = 'IA' | 'IB' | 'IC' | 'II' | 'III' | 'IV' | 'NON_VW';
export type GroupFilterId = GroupId | 'ALL' | 'CLASS_I';

export type MasteryDimension = 'group' | 'mechanism' | 'sideEffect';

export interface StemRule {
  stem: string;
  meaning: string;
  examples: string[];
  trapNote: string;
  sourceNote?: string;
}

export interface GroupWordMapping {
  storyPhrase: string;
  phoneticBridge: string;
  drugId: string;
  drugName: string;
  uniqueMechanismCue: string;
  signatureSideEffect: string;
}

export interface GroupMechanismMemory {
  physiologyTemplate: 'fast-response' | 'slow-response' | 'mixed';
  templateLabel: string;
  metaphorTitle: string;
  metaphorStory: string;
  channelOrReceptor: string;
  ionFlux: string;
  cellType: string;
  apPhaseDetail: string;
  conductionAndRefractoriness: string;
  ecgRelationship: string;
  nonEcgDisclaimer: string;
}

export interface GroupHolisticMemory {
  groupAnchor: string;
  shortStory: string;
  alternativeStory?: string;
  wordMappings: GroupWordMapping[];
  confusionGuard: string;
  illustrationPath?: string;
  illustrationAlt?: string;
  illustrationSymbols?: { symbol: string; meaning: string }[];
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
  groupMemoryScene: {
    title: string;
    story: string;
    memberCues: string[];
  };
  holisticMemory: GroupHolisticMemory;
  mechanismMemory: GroupMechanismMemory;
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
    | 'class-iii-room'
    | 'non-vw-room';
  title: string;
  subtitle: string;
  description: string;
  hotspots: SceneHotspot[];
}

export interface ReferenceItem {
  id: string;
  citation: string;
  note: string;
  url?: string;
}

export interface GroupComparisonItem {
  id: string;
  title: string;
  groupOrDrugTags: string[];
  whyTheyDiffer: string;
  memoryContrast: string;
  rows: {
    label: string;
    mechanism: string;
    apAndEcg: string;
    clinicalTakeaway: string;
  }[];
}

export interface MechanismRecallChallenge {
  id: string;
  category: 'group-mechanism' | 'drug-unique' | 'mechanism-to-drug' | 'comparison';
  prompt: string;
  cueMinimal: string;
  cueFull: string;
  acceptedDrugIds?: string[];
  acceptedGroupIds?: GroupId[];
  modelAnswer: string;
  whyExplanation: string;
}

export interface ClassISuperMap {
  title: string;
  umbrellaStory: string;
  sharedMechanism: string;
  kineticsSpectrum: string;
  subGroupOrderNote: string;
}

export interface MasterSystemMapData {
  title: string;
  subtitle: string;
  oneLineSystemStory: string;
  fastWingTitle: string;
  fastWingSummary: string;
  slowWingTitle: string;
  slowWingSummary: string;
  nonVwSeparationNote: string;
}

export interface TopicPack {
  id: string;
  title: string;
  subtitle: string;
  version: string;
  scopeNote: string;
  disclaimer: string;
  memoryFramework: {
    title: string;
    summary: string;
  };
  masterSystemMap: MasterSystemMapData;
  classISuperMap: ClassISuperMap;
  stems: StemRule[];
  groups: DrugGroup[];
  drugs: Drug[];
  comparisons: ComparisonPair[];
  groupComparisons: GroupComparisonItem[];
  sideEffectChallenges: SideEffectChallenge[];
  mechanismChallenges: MechanismRecallChallenge[];
  visualScenes: VisualScene[];
  references: ReferenceItem[];
}

export interface DimensionProgress {
  level: number; // 0 (new) to 5 (mastered)
  correctCount: number;
  wrongCount: number;
  nextReviewAt: number; // epoch ms
  lastReviewedAt: number | null;
  lastLevelUpDay?: string | null; // YYYY-MM-DD local date when level last increased
  uncuedSuccessDays?: string[]; // distinct local YYYY-MM-DD dates recalled with cueLevel === 'none'
  uncuedMasteryVerified?: boolean; // true only when level >= 3 earned uncued across spaced days
  legacyLevel?: number | null; // preserved V1.0 level before uncued verification
}

export interface DrugProgress {
  group: DimensionProgress;
  mechanism: DimensionProgress;
  sideEffect: DimensionProgress;
}

export type MemoryRating = 'helpful' | 'confusing' | null;
export type MemoryChoice = 'primary' | 'alternative' | 'custom';

export interface GroupRecallRecord {
  attempts: number;
  perfectCount: number;
  lastScorePct: number;
  lastAttemptAt: number;
}

export interface MechanismRecallRecord {
  attempts: number;
  correctCount: number;
  lastAttemptAt: number;
}

export interface UserState {
  schemaVersion?: number;
  progress: Record<string, DrugProgress>;
  notes: Record<string, string>;
  ratings: Record<string, MemoryRating>;
  customMnemonics?: Record<string, string>;
  memoryPreference?: Record<string, MemoryChoice>;
  groupMemoryPreference?: Record<string, 'primary' | 'alternative'>;
  groupRecall?: Record<string, GroupRecallRecord>;
  mechanismRecall?: Record<string, MechanismRecallRecord>;
  mistakes: {
    drugId: string;
    dimension: MasteryDimension;
    timestamp: number;
  }[];
}
