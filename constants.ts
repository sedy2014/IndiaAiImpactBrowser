
import { Session, Speaker, LearningPath } from './types';
import { SPEAKER_DB } from './speakerData';

const TOPICS = [
  'Generative AI', 'AI Ethics', 'Public Policy', 'Health AI', 'Climate Change',
  'Robotics', 'NLP', 'Computer Vision', 'Edge Computing', 'Digital Sovereignty',
  'AGI', 'Startup Ecosystem', 'AI Education', 'Infrastructure'
];

const VENUES = ['Main Hall (Bharat)', 'Vigyan Auditorium', 'G20 Hall', 'Seminar Hall A', 'Innovation Zone', 'Strategy Lounge'];
const PARTNERS = ['Google AI', 'NVIDIA', 'Microsoft', 'AWS', 'Meta', 'Hugging Face', 'IndiaAI', 'MeitY'];
const SPEAKER_LIST = Object.keys(SPEAKER_DB);

const generateSessions = (): Session[] => {
  const sessions: Session[] = [];
  const dates = ['2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19', '2026-02-20'];
  const types: Session['type'][] = ['Keynote', 'Workshop', 'Panel', 'Fireside Chat', 'Product Launch'];

  let idCounter = 1;

  dates.forEach(date => {
    for (let i = 0; i < 24; i++) {
      const startHour = 9 + Math.floor(i / 3);
      const startMin = (i % 3) * 20;
      const endHour = startHour + 1;

      const shuffledNames = [...SPEAKER_LIST].sort(() => 0.5 - Math.random());
      const speakerCount = 1 + Math.floor(Math.random() * 3);
      
      const speakers: Speaker[] = Array.from({ length: speakerCount }, (_, idx) => {
        const name = shuffledNames[idx % shuffledNames.length];
        const record = SPEAKER_DB[name];
        return {
          name: record.name,
          org: record.organization,
          role: record.role,
          country: record.country,
          sector: record.sector
        };
      });

      sessions.push({
        id: `sess-${idCounter++}`,
        title: `${TOPICS[Math.floor(Math.random() * TOPICS.length)]}: ${['Future of', 'Innovation in', 'Scaling', 'Democratizing', 'Regulating'][Math.floor(Math.random() * 5)]} India`,
        date,
        startTime: `${startHour.toString().padStart(2, '0')}:${startMin.toString().padStart(2, '0')}`,
        endTime: `${endHour.toString().padStart(2, '0')}:${startMin.toString().padStart(2, '0')}`,
        venue: VENUES[Math.floor(Math.random() * VENUES.length)],
        speakers,
        description: `Impact session exploring AI's role in the Indian ecosystem.`,
        type: types[Math.floor(Math.random() * types.length)],
        knowledgePartners: [PARTNERS[Math.floor(Math.random() * PARTNERS.length)]],
        topics: [TOPICS[Math.floor(Math.random() * TOPICS.length)], TOPICS[Math.floor(Math.random() * TOPICS.length)]]
      });
    }
  });

  return sessions;
};

export const MOCK_SESSIONS = generateSessions();

export const DATE_LABELS: Record<string, string> = {
  '2026-02-16': 'Feb 16',
  '2026-02-17': 'Feb 17',
  '2026-02-18': 'Feb 18',
  '2026-02-19': 'Feb 19',
  '2026-02-20': 'Feb 20',
};

export const RECOMMENDED_PATHS: LearningPath[] = [
  {
    id: 'path-health',
    name: 'AI for Healthcare Track',
    description: 'Transforming patient care with predictive analytics.',
    sessionIds: [MOCK_SESSIONS[0].id, MOCK_SESSIONS[5].id, MOCK_SESSIONS[12].id, MOCK_SESSIONS[20].id],
    icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
  },
  {
    id: 'path-policy',
    name: 'Policy Maker\'s Guide',
    description: 'Frameworks for responsible AI regulation.',
    sessionIds: [MOCK_SESSIONS[1].id, MOCK_SESSIONS[8].id, MOCK_SESSIONS[15].id, MOCK_SESSIONS[22].id],
    icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
  },
  {
    id: 'path-tech',
    name: 'Technical Deep Dive',
    description: 'Scaling transformer models and AGI research.',
    sessionIds: [MOCK_SESSIONS[3].id, MOCK_SESSIONS[10].id, MOCK_SESSIONS[18].id, MOCK_SESSIONS[25].id],
    icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4'
  }
];
