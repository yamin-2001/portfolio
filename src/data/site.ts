/**
 * Personal details and section content.
 *
 * Facts here are taken from the CV and the live profiles.
 */

import { publicPath } from '../lib/paths';

export type SocialLink = {
  label: 'GitHub' | 'LinkedIn' | 'Codeforces' | 'LeetCode';
  href: string;
  handle: string;
};

export const profile = {
  name: 'Md. Ashabul Yamin',
  /** One-line positioning under the name. */
  positioning: 'Backend and distributed systems engineer, and competitive programmer.',
  location: 'Savar, Dhaka, Bangladesh',
  email: 'yamin200185@gmail.com',
  phone: '+8801714-788664',
  resume: publicPath('cv/CV.pdf'),
  resumeLabel: 'Download CV',
  links: [
    { label: 'GitHub', href: 'https://github.com/yamin-2001', handle: 'yamin-2001' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/mdashabulyamin/',
      handle: 'in/mdashabulyamin',
    },
    { label: 'Codeforces', href: 'https://codeforces.com/profile/Yamin_', handle: 'Yamin_' },
    { label: 'LeetCode', href: 'https://leetcode.com/u/yamin200185', handle: 'yamin200185' },
  ] satisfies SocialLink[],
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
    /** Peak rating — the highest rating reached on Codeforces. */
    maxRating: 1626,
    peakRank: 'Expert',
    /**
     * Combined problems-solved total across Codeforces, AtCoder, CodeChef,
     * LightOJ, CSES and Toph.
     */
    problemsSolved: 2675,
    problemsSolvedNote:
      'Total problems solved across Codeforces, AtCoder, CodeChef, LightOJ, CSES and Toph.',
    platforms: ['Codeforces', 'AtCoder', 'CodeChef', 'LightOJ', 'CSES', 'Toph'],
  },
  contests: [
    { name: 'NSUCEC Cybernauts IUPC 2026', result: 'Ranked 8th', detail: 'of 150+ teams' },
    { name: 'ICPC Dhaka Regional 2026', result: 'Ranked 21st', detail: 'of 276 teams' },
    { name: 'IUT IUPC 2026', result: 'Ranked 28th', detail: 'of 112 teams' },
    {
      name: 'ICPC Asia West Continent Championship 2025–26',
      result: 'Qualified Participant',
      detail: '',
    },
    { name: 'ICPC Dhaka Regional 2025', result: 'Ranked 19th', detail: 'of 300+ teams' },
    { name: 'Uttara University IUPC 2025', result: 'Ranked 16th', detail: 'of 130+ teams' },
    { name: 'DUET IUPC 2025', result: 'Ranked 15th', detail: 'of 130+ teams' },
    { name: 'Metropolitan University IUPC 2025', result: 'Ranked 21st', detail: 'of 98 teams' },
    { name: 'AUST IUPC 2025', result: 'Ranked 23rd', detail: 'of 130 teams' },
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

/** The sections shown in the header navigation, in order. */
export const nav = [
  { href: '#about', label: 'About' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#competitive', label: 'Competitive Programming', short: 'Competitive' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

/**
 * What people who have worked with him say.
 *
 * Empty on purpose. A quote on a portfolio is a claim about a real person, so
 * nothing is written here until the words and the attribution are supplied —
 * the section renders nothing at all while the array is empty, rather than
 * showing a placeholder that could be mistaken for a real endorsement.
 *
 * To add one, append an entry with the words exactly as they were said:
 *
 *   {
 *     quote: '...',
 *     name: 'Md. Jahid Hasan',
 *     role: 'Software Engineer',
 *     org: '...',
 *   }
 */
export const endorsements: {
  quote: string;
  name: string;
  role: string;
  org?: string;
}[] = [];
