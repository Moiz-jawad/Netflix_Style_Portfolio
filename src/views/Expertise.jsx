import Timeline from '@/components/ui/timeline';
import { bottomJourneyData, journeyCover, topJourneyData } from '@/models/journey';

/**
 * Experience section — Hyperiux/21st horizontal Timeline,
 * Netflix-dark theme (#050505 / #E50914) with Moiz career milestones.
 */
const Expertise = () => (
  <Timeline
    id="expertise"
    title="Career Storyline"
    periodLabel="2025 — 2026"
    textColor="#ffffff"
    mutedTextColor="rgba(255,255,255,0.55)"
    activeColor="#E50914"
    backgroundColor="#050505"
    imageUrl={journeyCover.image}
    imageAlt={journeyCover.alt}
    topJourneyData={topJourneyData}
    bottomJourneyData={bottomJourneyData}
    duration={1.4}
  />
);

export default Expertise;
