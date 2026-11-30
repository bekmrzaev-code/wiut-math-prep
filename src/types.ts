export type TopicId =
  | 'algebra'
  | 'rational'
  | 'equations'
  | 'radicals'
  | 'absineq'
  | 'systems'
  | 'lines'
  | 'functions'
  | 'explog'
  | 'sequences'
  | 'trig'
  | 'angles'
  | 'measure'
  | 'word'
  | 'stats'
  | 'calculus';

export type Difficulty = 1 | 2 | 3;

export interface PlotFigure {
  kind: 'plot';
  f: (x: number) => number;
  x: [number, number];
  y: [number, number];
  step?: number;
}

export interface SvgFigure {
  kind: 'svg';
  svg: string;
}

export type Figure = PlotFigure | SvgFigure;

export interface McqQuestion {
  id: string;
  topic: TopicId;
  difficulty: Difficulty;
  type: 'mcq';
  q: string;
  options: string[];
  /** index of the correct option in `options` */
  answer: number;
  hint?: string;
  solution: string;
  figure?: Figure;
}

export interface RubricStep {
  text: string;
  marks: number;
}

export interface OpenQuestion {
  id: string;
  topic: TopicId;
  difficulty: 3;
  type: 'open';
  marks: 6 | 8;
  q: string;
  finalAnswer: string;
  rubric: RubricStep[];
  hint?: string;
  figure?: Figure;
}

export type Question = McqQuestion | OpenQuestion;

export interface Lesson {
  intro: string;
  sections: { title: string; body: string }[];
  formulas: string[];
  example: { q: string; steps: string };
  mistakes: string[];
  examTip: string;
}

export interface Topic {
  id: TopicId;
  name: string;
  en: string;
  /** relative importance in the WIUT exam, 1 (rare) .. 3 (very frequent) */
  weight: 1 | 2 | 3;
  /** how many questions in 2024 + 2025 samples touched this topic */
  sampleCount: number;
}

export type Mode = 'diagnostic' | 'practice' | 'mock' | 'review';

export interface Attempt {
  qid: string;
  topic: TopicId;
  difficulty: Difficulty;
  /** score fraction 0..1 (mcq: 0 or 1, open: marks / max) */
  score: number;
  timeSec: number;
  at: number;
  mode: Mode;
}

export interface MockResult {
  at: number;
  score: number;
  max: number;
  durationSec: number;
  byTopic: Partial<Record<TopicId, { got: number; max: number }>>;
}

export interface AppState {
  attempts: Attempt[];
  mocks: MockResult[];
  diagnosticDoneAt?: number;
  examDate?: string;
  studied: Partial<Record<TopicId, number>>;
  name?: string;
}
