import React from 'react';
import { PROJECTS } from '../data/portfolio';
import { HorizontalGalleryWall, HorizontalPlateItem } from './HorizontalGalleryWall';

const WORK_ITEMS: HorizontalPlateItem[] = PROJECTS.map((project) => ({
  id: project.id,
  eyebrow: project.catalogueNumber,
  eyebrowSuffix: project.year,
  title: project.title,
  description: project.statement,
  stack: project.stack,
  highlights: project.highlights,
  artwork: project.artwork,
  reason: project.reason,
  href: project.githubUrl,
  ariaLabel: `${project.title}: view repository on GitHub`,
}));

export const WorkSection: React.FC = () => {
  return (
    <HorizontalGalleryWall
      id="work"
      introLabel="Exhibition"
      introHeading="Selected works"
      items={WORK_ITEMS}
      hidePlacardTitle
    />
  );
};
