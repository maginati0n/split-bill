import { ParticipantTemplate, ItemTemplate } from '@/types';

const PARTICIPANT_TEMPLATES_KEY = 'bill-splitter-participant-templates';
const ITEM_TEMPLATES_KEY = 'bill-splitter-item-templates';

// Participant Templates
export function saveParticipantTemplate(name: string): ParticipantTemplate {
  const templates = getParticipantTemplates();
  
  // Check if already exists
  const existing = templates.find(t => t.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing;
  
  const newTemplate: ParticipantTemplate = {
    id: Date.now().toString(),
    name,
    createdAt: Date.now(),
  };
  
  templates.push(newTemplate);
  localStorage.setItem(PARTICIPANT_TEMPLATES_KEY, JSON.stringify(templates));
  return newTemplate;
}

export function getParticipantTemplates(): ParticipantTemplate[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(PARTICIPANT_TEMPLATES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function deleteParticipantTemplate(id: string): void {
  const templates = getParticipantTemplates().filter(t => t.id !== id);
  localStorage.setItem(PARTICIPANT_TEMPLATES_KEY, JSON.stringify(templates));
}

// Item Templates
export function saveItemTemplate(name: string, price: number): ItemTemplate {
  const templates = getItemTemplates();
  
  // Check if already exists
  const existing = templates.find(t => 
    t.name.toLowerCase() === name.toLowerCase() && t.price === price
  );
  if (existing) return existing;
  
  const newTemplate: ItemTemplate = {
    id: Date.now().toString(),
    name,
    price,
    createdAt: Date.now(),
  };
  
  templates.push(newTemplate);
  localStorage.setItem(ITEM_TEMPLATES_KEY, JSON.stringify(templates));
  return newTemplate;
}

export function getItemTemplates(): ItemTemplate[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(ITEM_TEMPLATES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function deleteItemTemplate(id: string): void {
  const templates = getItemTemplates().filter(t => t.id !== id);
  localStorage.setItem(ITEM_TEMPLATES_KEY, JSON.stringify(templates));
}
