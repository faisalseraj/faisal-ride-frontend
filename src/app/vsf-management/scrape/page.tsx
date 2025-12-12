'use client';

import { PageSEO } from '@/app/_components/SEO/PageSEO';
import { VSFScrapingPage } from '@/app/_components/Shared/VSFScrapingPage';

export default function VSFScraping() {
  return (
    <>
      <PageSEO page="vsf-scraping" />
      <VSFScrapingPage />
    </>
  );
}
