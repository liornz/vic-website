import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { artworkMetaData, categoryMetaData } from './types';

// Every path is written as path.join(process.cwd(), 'data', …) inline so Turbopack can
// see the reads stay inside data/; otherwise it traces (and deploys) the whole project.

const lang = (locale: string) => (locale === 'es' ? 'es' : 'en');
const stripMd = (fileName: string) => fileName.replace(/\.md$/, '');

export function getCategoryFileNames(locale: string) {
  return fs.readdirSync(path.join(process.cwd(), 'data', lang(locale), 'categories'));
}

export function getCategoryFileData(fileIdentifier: string, locale: string) {
  const categorySlug = stripMd(fileIdentifier);
  const fileContent = fs.readFileSync(
    path.join(process.cwd(), 'data', lang(locale), 'categories', `${categorySlug}.md`),
    'utf-8'
  );
  const { data, content } = matter(fileContent);
  return { slug: categorySlug, ...(data as categoryMetaData), content };
}

export function getAllCategoriesData(locale: string) {
  return getCategoryFileNames(locale).map((fileName) => getCategoryFileData(fileName, locale));
}

export function getFileData(category: string, locale: string, fileIdentifier: string) {
  const fileSlug = stripMd(fileIdentifier);
  const fileContent = fs.readFileSync(
    path.join(process.cwd(), 'data', lang(locale), 'works', category, `${fileSlug}.md`),
    'utf-8'
  );
  const { data, content } = matter(fileContent);
  return { slug: fileSlug, categorySlug: category, ...(data as artworkMetaData), content };
}

export function getFileNamesPerCategory(category: string, locale: string) {
  return fs.readdirSync(path.join(process.cwd(), 'data', lang(locale), 'works', category));
}

export function getArtworksPerCategory(category: string, locale: string) {
  return getFileNamesPerCategory(category, locale).map((file) => getFileData(category, locale, file));
}

// URL params are user input: only accept slugs that exist on disk (unknown → 404, not a crash).
export function categoryExists(category: string, locale: string) {
  return getCategoryFileNames(locale).some((fileName) => stripMd(fileName) === category);
}

export function artworkExists(category: string, locale: string, artwork: string) {
  return (
    categoryExists(category, locale) &&
    getFileNamesPerCategory(category, locale).some((fileName) => stripMd(fileName) === artwork)
  );
}

export interface CvEntry {
  year: number | string;
  text: string;
}

export interface CvSection {
  title: string;
  entries: CvEntry[];
}

// Bio = markdown body, CV = frontmatter `cv` list.
export function getAboutData(locale: string) {
  const fileContent = fs.readFileSync(path.join(process.cwd(), 'data', lang(locale), 'about.md'), 'utf-8');
  const { data, content } = matter(fileContent);
  return { cv: (data.cv ?? []) as CvSection[], bio: content };
}
