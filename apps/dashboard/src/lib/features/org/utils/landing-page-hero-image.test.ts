import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import CorporateHero from '@cio/ui/custom/org-landing-page/corporate/hero.svelte';
import VibrantHero from '@cio/ui/custom/org-landing-page/vibrant/hero.svelte';
import EditorialHero from '@cio/ui/custom/org-landing-page/editorial/hero.svelte';
import type { OrgLandingPageProps } from '@cio/ui/custom/org-landing-page/types';

const HERO_IMAGE_URL = 'https://assets.example.test/landing/hero-image.png';

const navigation = createRawSnippet(() => ({
  render: () => '<nav data-testid="navigation"></nav>'
}));

const courses: OrgLandingPageProps['courses'] = [
  {
    id: 'course-1',
    title: 'Introduction to Testing',
    description: 'A short course about testing.'
  }
];

function buildHero(image?: string): OrgLandingPageProps['hero'] {
  return {
    heading: 'Learn with us',
    subheading: 'Courses for every learner',
    primaryAction: { label: 'Browse courses', href: '/courses' },
    stats: [
      { label: 'Courses', value: '12' },
      { label: 'Learners', value: '340' }
    ],
    image
  };
}

function getImageSources(html: string): string[] {
  return Array.from(html.matchAll(/<img\b[^>]*\bsrc="([^"]*)"/g)).map((match) => match[1]);
}

function renderCorporate(image?: string) {
  return render(CorporateHero, {
    props: { orgName: 'Example Academy', hero: buildHero(image), navigation }
  }).body;
}

function renderVibrant(image?: string) {
  return render(VibrantHero, {
    props: { hero: buildHero(image), navigation }
  }).body;
}

function renderEditorial(image?: string, options: { showFeaturedCourse?: boolean; withCourses?: boolean } = {}) {
  const { showFeaturedCourse = true, withCourses = true } = options;

  return render(EditorialHero, {
    props: {
      hero: buildHero(image),
      courses: withCourses ? courses : [],
      showFeaturedCourse,
      navigation
    }
  }).body;
}

describe('landing page hero image', () => {
  describe('with hero.image set', () => {
    it('renders the image in the corporate hero', () => {
      const html = renderCorporate(HERO_IMAGE_URL);

      expect(getImageSources(html)).toContain(HERO_IMAGE_URL);
      expect(html).toContain('alt=""');
      expect(html).toContain('Learn with us');
      expect(html).toContain('Courses for every learner');
      expect(html).toContain('At a glance');
    });

    it('renders the image in the vibrant hero', () => {
      const html = renderVibrant(HERO_IMAGE_URL);

      expect(getImageSources(html)).toContain(HERO_IMAGE_URL);
      expect(html).toContain('alt=""');
      expect(html).toContain('Learn with us');
    });

    it('renders the image in the editorial hero with a featured course', () => {
      const html = renderEditorial(HERO_IMAGE_URL);

      expect(getImageSources(html)).toContain(HERO_IMAGE_URL);
      expect(html).toContain('alt=""');
      expect(html).toContain('Introduction to Testing');
    });

    it('renders the image in the editorial hero without a featured course', () => {
      const hiddenFeaturedHtml = renderEditorial(HERO_IMAGE_URL, { showFeaturedCourse: false });
      const noCoursesHtml = renderEditorial(HERO_IMAGE_URL, { withCourses: false });

      expect(getImageSources(hiddenFeaturedHtml)).toContain(HERO_IMAGE_URL);
      expect(getImageSources(noCoursesHtml)).toContain(HERO_IMAGE_URL);
    });
  });

  describe('without hero.image', () => {
    it('renders no image in the corporate hero', () => {
      const html = renderCorporate();

      expect(html).not.toContain('<img');
      expect(html).toContain('At a glance');
    });

    it('renders no image and keeps the gradient band in the vibrant hero', () => {
      const html = renderVibrant();

      expect(html).not.toContain('<img');
      expect(html).toContain('linear-gradient');
      expect(html).toContain('color-mix');
    });

    it('treats an empty image as missing in the vibrant hero', () => {
      const html = renderVibrant('');

      expect(html).not.toContain('<img');
      expect(html).toContain('linear-gradient');
    });

    it('renders no image and keeps the gradients in the editorial hero', () => {
      const html = renderEditorial();

      expect(html).not.toContain('<img');
      expect(html).toContain('radial-gradient');
      expect(html).toContain('repeating-linear-gradient');
      expect(html).toContain('Introduction to Testing');
    });

    it('renders no image in the editorial hero without a featured course', () => {
      const html = renderEditorial(undefined, { showFeaturedCourse: false });

      expect(html).not.toContain('<img');
    });
  });
});
