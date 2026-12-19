import antiarrhythmicsRaw from './packs/antiarrhythmics.json';
import { TopicPack } from '../types/pharmacology';

const antiarrhythmicsPack = antiarrhythmicsRaw as unknown as TopicPack;

export const TOPIC_PACKS: TopicPack[] = [antiarrhythmicsPack];

export function getActivePack(packId?: string): TopicPack {
  if (!packId) return TOPIC_PACKS[0];
  return TOPIC_PACKS.find((pack) => pack.id === packId) ?? TOPIC_PACKS[0];
}
