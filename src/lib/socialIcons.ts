import type { SocialLink } from '../data/site';
import type { IconName } from '../components/Icon';

/**
 * Which icon represents each social link.
 *
 * The mapping lives here rather than in each component, so the hero, the
 * contact section and the header all draw the same mark for the same link.
 */
export const socialIcon: Record<SocialLink['label'], IconName> = {
  GitHub: 'github',
  LinkedIn: 'linkedin',
  Codeforces: 'codeforces',
  LeetCode: 'leetcode',
};
