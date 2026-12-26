import { describe, expect, it } from 'vitest';
import { about, competitive, education, experience, nav, profile, skillGroups } from '../data/site';
import { projects } from '../data/projects';

describe('profile', () => {
  it('has the details the hero and footer render', () => {
    expect(profile.name).toBe('Md. Ashabul Yamin');
    expect(profile.email).toMatch(/@/);
    expect(profile.resume).toMatch(/cv\/CV\.pdf$/);
  });

  it('links out to every profile', () => {
    const labels = profile.links.map((l) => l.label);
    expect(labels).toEqual(['GitHub', 'LinkedIn', 'Codeforces', 'LeetCode']);
    for (const link of profile.links) {
      expect(link.href).toMatch(/^https:\/\//);
    }
  });
});

describe('competitive programming', () => {
  it('publishes the confirmed problems-solved total', () => {
    expect(competitive.codeforces.problemsSolved).toBe(2675);
  });

  it('shows the peak Codeforces rating, not the current one', () => {
    expect(competitive.codeforces.maxRating).toBe(1626);
    expect(competitive.codeforces.peakRank).toBe('Expert');
    expect(competitive.codeforces).not.toHaveProperty('currentRating');
  });

  it('does not claim a LeetCode problem count', () => {
    expect(competitive).not.toHaveProperty('leetcode');
  });

  it('lists the contest results', () => {
    expect(competitive.contests.length).toBeGreaterThan(0);
    for (const c of competitive.contests) {
      expect(c.name).toBeTruthy();
      expect(c.result).toBeTruthy();
    }
  });
});

describe('sections', () => {
  it('has copy for every section', () => {
    expect(about.length).toBeGreaterThan(0);
    expect(experience.length).toBeGreaterThan(0);
    expect(education.length).toBeGreaterThan(0);
    expect(skillGroups.length).toBeGreaterThan(0);
  });

  it('points the navigation at sections that exist', () => {
    for (const item of nav) {
      expect(item.href).toMatch(/^#/);
    }
    expect(nav.map((n) => n.href)).toEqual([
      '#about',
      '#experience',
      '#projects',
      '#competitive',
      '#skills',
      '#contact',
    ]);
  });
});

describe('projects', () => {
  it('gives every project the fields the card renders', () => {
    for (const p of projects) {
      expect(p.slug).toMatch(/^[a-z0-9-]+$/);
      expect(p.title).toBeTruthy();
      expect(p.summary).toBeTruthy();
      expect(p.highlights.length).toBeGreaterThan(0);
      expect(p.tech.length).toBeGreaterThan(0);
      expect(p.github).toMatch(/^https:\/\/github\.com\//);
      expect(p.kind).toBeTruthy();
    }
  });

  it('gives a well-described diagram only where a diagram is rendered', () => {
    for (const p of projects) {
      if (!p.diagram) continue;
      expect(p.diagram.alt.length).toBeGreaterThan(20);
      expect(p.diagram.caption).toBeTruthy();
      expect(p.diagram.spec).toBeTruthy();
    }
  });

  it('has exactly three diagram projects, with banking first', () => {
    expect(projects.filter((p) => p.diagram).map((p) => p.slug)).toEqual([
      'banking-microservices',
      'testimonial-platform',
      'ekyc-platform',
    ]);
    expect(projects[0]!.slug).toBe('banking-microservices');
  });

  it('uses a unique slug for each project', () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('uses one of the known accents', () => {
    for (const p of projects) {
      expect(['cyan', 'violet', 'amber']).toContain(p.accent);
    }
  });
});
