/**
 * Personal details and section content.
 * Facts here are taken from the CV (../cv/CV.tex) and the live profiles.
 */

import { publicPath } from '../lib/paths';

export const profile = {
  name: 'Md. Ashabul Yamin',
  /** One-line positioning under the name. */
  positioning:
    'Backend and distributed systems engineer, and competitive programmer.',
  location: 'Savar, Dhaka, Bangladesh',
  email: 'yamin200185@gmail.com',
  phone: '+8801714-788664',
  resume: publicPath('cv/CV.pdf'),
  resumeLabel: 'Download CV',
  links: [
    { label: 'GitHub', href: 'https://github.com/yamin-2001', handle: 'yamin-2001' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/ashabulyamin', handle: 'in/ashabulyamin' },
    { label: 'Codeforces', href: 'https://codeforces.com/profile/Yamin_', handle: 'Yamin_' },
    { label: 'LeetCode', href: 'https://leetcode.com/u/yamin200185', handle: 'yamin200185' },
  ],
};

export const about = [
  'I build backend systems that hold up under failure. My main project is an event-driven banking platform where a transfer either completes or gets compensated, never left in limbo.',
  'Most of my work is in Java and Spring Boot, with Kafka, PostgreSQL and Redis underneath. I care about the parts that are hard to get right: idempotency, retries, distributed tracing and the security boundaries between services.',
  'I also spend a lot of time on competitive programming. I am a Codeforces Expert at my peak rating, and most of what I know about data structures I learned trying to solve problems under time pressure.',
  'I am currently a software engineering trainee at Brain Station 23 PLC, working through structured backend and distributed-systems training.',
];

export const experience = [
  {
    role: 'Software Engineering Trainee',
    org: 'Brain Station 23 PLC',
    location: 'Dhaka, Bangladesh',
    period: 'Oct 2026 – Present',
    points: [
      'Completed structured backend training covering OOP, design principles and patterns, REST APIs, SQL/PostgreSQL, Docker, Git/GitHub, and Redis.',
      'Trained in distributed-systems topics: microservices, Kafka event-driven design, Saga, idempotency, dead-letter queues, distributed tracing, Grafana/Prometheus monitoring, and global exception handling.',
    ],
  },
];

export const education = [
  {
    degree: 'B.Sc. in Information & Communication Technology',
    org: 'Institute of Information Technology, Jahangirnagar University',
    period: 'Expected April 2027',
    detail: 'CGPA: 3.59 / 4.00',
  },
  {
    degree: 'Higher Secondary Certificate (Science)',
    org: 'Notre Dame College, Dhaka',
    period: '2021',
    detail: 'GPA: 5.00 / 5.00',
  },
];

export const competitive = {
  codeforces: {
    handle: 'Yamin_',
    href: 'https://codeforces.com/profile/Yamin_',
    maxRating: 1626,
    currentRating: 1224,
    peakRank: 'Expert',
    currentRank: 'pupil',
    /**
     * Combined problems-solved total across Codeforces, AtCoder, CodeChef,
     * LightOJ, CSES, Toph and LeetCode. `null` until the figure is verified
     * — the site then omits the number instead of publishing a guess.
     */
    problemsSolved: null,
    problemsSolvedNote:
      'Total problems solved across Codeforces, AtCoder, CodeChef, LightOJ, CSES, Toph and LeetCode.',
    platforms: [
      'Codeforces',
      'AtCoder',
      'CodeChef',
      'LightOJ',
      'CSES',
      'Toph',
      'LeetCode',
    ],
  },
  leetcode: {
    handle: 'yamin200185',
    href: 'https://leetcode.com/u/yamin200185',
    solved: 58,
    breakdown: '43 C++ · 14 MySQL',
  },
  contests: [
    { name: 'NSUCEC Cybernauts IUPC 2026', result: 'Ranked 8th', detail: 'out of 150+ teams' },
    { name: 'ICPC Asia West Continent Championship 2025–26', result: 'Qualified Participant', detail: '' },
    { name: 'ICPC Dhaka Regional 2025', result: 'Ranked 19th', detail: 'of 300+ teams' },
    { name: 'Uttara University IUPC 2025', result: 'Ranked 16th', detail: 'of 130+ teams' },
    { name: 'DUET IUPC 2025', result: 'Ranked 15th', detail: 'of 130+ teams' },
  ],
};

export const skillGroups = [
  {
    group: 'Languages',
    items: ['Java (17 & 21)', 'C++', 'C', 'Python', 'JavaScript (ES6+)', 'TypeScript', 'SQL'],
  },
  {
    group: 'Backend',
    items: [
      'Spring Boot',
      'Spring Cloud Gateway',
      'Spring Security',
      'Spring Data JPA',
      'Node.js',
      'Express.js',
      'REST APIs',
    ],
  },
  {
    group: 'Frontend',
    items: ['React.js', 'Next.js', 'Tailwind CSS', 'HTML5', 'CSS3', 'Vite'],
  },
  {
    group: 'Data & Infra',
    items: [
      'PostgreSQL',
      'MySQL',
      'MongoDB',
      'Redis',
      'Apache Kafka',
      'Docker',
      'Flyway',
      'Eureka',
    ],
  },
  {
    group: 'Architecture',
    items: [
      'Microservices',
      'Saga',
      'Transactional Outbox',
      'Idempotency',
      'Double-Entry Ledger',
      'Event-Driven Design',
    ],
  },
  {
    group: 'Testing & Tools',
    items: ['Automated Testing', 'Integration & E2E Testing', 'Git'],
  },
  {
    group: 'Core CS',
    items: ['Data Structures & Algorithms', 'OOP', 'DBMS'],
  },
];

export const leadership = [
  {
    role: 'Competitive Programming Trainer',
    org: 'University of Frontier Technology; UAP Bootcamp',
    period: 'Nov 2025 – Aug 2026',
  },
];
