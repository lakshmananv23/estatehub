import { Property, Agent, Review } from '../types';
import rawData from './properties.json';

export const initialProperties: Property[] = rawData.properties as Property[];
export const initialAgents: Agent[] = rawData.agents as Agent[];
export const initialTestimonials: Review[] = rawData.testimonials as Review[];
