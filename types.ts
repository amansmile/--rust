export enum PetState {
  IDLE = 'IDLE',
  WALKING = 'WALKING',
  SLEEPING = 'SLEEPING',
  DRAGGING = 'DRAGGING',
  EATING = 'EATING',
  TALKING = 'TALKING',
  THINKING = 'THINKING',
  SURPRISED = 'SURPRISED',
  YAWNING = 'YAWNING',
  SNEEZING = 'SNEEZING',
  ANGRY = 'ANGRY',
  HAPPY = 'HAPPY',
  ROLLING = 'ROLLING', // 翻肚皮
  SHAKING = 'SHAKING', // 抖毛
  PECKING = 'PECKING', // 啄键盘
  HUNGRY = 'HUNGRY',   // 饿了
  HIDDEN = 'HIDDEN',   // 隐藏模式
  SPINNING = 'SPINNING', // 转圈 (吃虾)
  DANCING = 'DANCING',  // 跳舞
  TOILET = 'TOILET'     // 上厠所
}

export type ClickPart = 'head' | 'wing' | 'belly' | 'none';

export interface Position {
  x: number;
  y: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type BirdTheme = 'default' | 'shiny';

// Accessory types
export type AccessoryType = 'hat' | 'scarf' | 'glasses' | 'bowtie' | 'none';

export interface Accessories {
  hat: 'none' | 'santa' | 'party' | 'tophat' | 'crown';
  scarf: 'none' | 'red' | 'green' | 'rainbow';
  glasses: 'none' | 'sunglasses' | 'hearts';
}

// Theme types
export type SeasonTheme = 'default' | 'christmas' | 'newyear' | 'halloween' | 'spring';

// Size presets
export type PetSize = 'small' | 'medium' | 'large';