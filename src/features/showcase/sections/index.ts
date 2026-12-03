import { buttons } from './buttons';
import { cards } from './cards';
import { feedback } from './feedback';
import { foundations } from './foundations';
import { illustrations } from './illustrations';
import { inputs } from './inputs';
import { lists } from './lists';
import { motion } from './motion';
import { overlays } from './overlays';
import { progress } from './progress';
import { island, scaffolds } from './scaffolds';
import { selection } from './selection';
import { soundsSection } from './sounds';
import type { ShowcaseSection } from '../types';

export const showcaseSections: readonly ShowcaseSection[] = [foundations, buttons, inputs, selection, feedback, overlays, lists, cards, progress, illustrations, motion, soundsSection, scaffolds, island];
