import path from 'path';
import { fileURLToPath } from 'url';

import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';

import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import partytown from '@astrojs/partytown';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';
import compress from 'astro-compress';
import type { AstroIntegration } from 'astro';

import astrowind from './vendor/integration';

import { readingTimeRemarkPlugin, responsiveTablesRehypePlugin, lazyImagesRehypePlugin } from './src/utils/frontmatter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const hasExternalScripts = false;
const whenExternalScripts = (items: (() => AstroIntegration) | (() => AstroIntegration)[] = []) =>
  hasExternalScripts ? (Array.isArray(items) ? items.map((item) => item()) : [items()]) : [];

export default defineConfig({
  output: 'static',
  build: {
    format: 'directory',
  },

  // Old URLs that crawlers, search engines and other sites still request.
  // GitHub Pages can't send 301s, so Astro builds a page at each one that forwards to the new URL.
  redirects: {
    // Previous website: people
    '/lab-members': '/people/',
    '/directory': '/people/',
    '/directory/[slug]': '/people/[slug]',
    '/directory/joshua-mangelson': '/people/josh-mangelson/',
    '/directory/kalliyan-lay': '/people/kalliyan-velasco/',
    '/directory/kiley-atkinson': '/people/kiley-lewis/',
    '/directory/maddie-hayes': '/people/madelinde-hayes/',
    '/directory/sarahi-ortega': '/people/sarahí-ortega/',
    // Previous website: research
    '/active-data-collection': '/research/Active-Data-Collection/',
    '/automatic-device-verification': '/research/Automatic-Fault-Diagnosis-Repair/',
    '/cross-modality': '/research/Cross-Modality/',
    '/hls': '/research/Efficient-Hardware-Implementations-or-Robotics-Algorithms-via-HLS/',
    '/holoocean-underwater-simulator': 'https://byu-holoocean.github.io/holoocean-docs',
    '/long-term-coastal-semantic-localization': '/research/Long-Term-Coastal-Semantic-Localization/',
    '/navy-engineering-education-consortium-neec': '/research/Navy-Engineering-Education-Consortium-NEEC/',
    '/reef-mapping': '/research/Reef-Mapping-Characterization/',
    '/research/multi-agent-communication': '/research/Multi-Agent-Communication-Constrained-Underwater-Mapping/',
    '/research/underwater-inspection': '/research/Autonomous-Civil-Infrastructure-Inspection/',
    '/Research/underwater-inspection': '/research/Autonomous-Civil-Infrastructure-Inspection/',
    '/research/wheelchair-navigation': '/research/Autonomous-Wheelchair-Navigation/',
    '/Research/wheelchair-navigation': '/research/Autonomous-Wheelchair-Navigation/',
    // Previous website: robots and facilities
    '/facilities-robots': '/robots/',
    '/drew-uuv': '/robots/Coug-UV/',
    '/hovering-auv': '/robots/Hovering-AUV/',
    '/ivers': '/robots/Iver3-AUVs/',
    '/samoan-reef-boat': '/robots/Heron-ASV/',
    '/wam-v-8': '/robots/WAM-V-8/',
    '/wheelchair': '/robots/autonomous-wheelchair/',
    '/facility': '/facilities/',
    '/tank': '/facilities/',
    // Robot pages renamed in #116
    '/robots/Heron ASV': '/robots/Heron-ASV/',
    '/robots/Hovering AUV': '/robots/Hovering-AUV/',
    '/robots/Iver3 AUVs': '/robots/Iver3-AUVs/',
    '/robots/WAM-V 8': '/robots/WAM-V-8/',
  },

  // Astro 7 defaults to 'jsx', which drops the whitespace between inline elements on separate lines.
  compressHTML: true,

  integrations: [
    sitemap(),
    mdx(),
    icon({
      include: {
        tabler: ['*'],
        lucide: ['waves', 'mountain'],
        'flat-color-icons': [
          'template',
          'gallery',
          'approval',
          'document',
          'advertising',
          'currency-exchange',
          'voice-presentation',
          'business-contact',
          'database',
        ],
        academicons: ['doi', 'arxiv'],
      },
    }),

    ...whenExternalScripts(() =>
      partytown({
        config: { forward: ['dataLayer.push'] },
      })
    ),

    compress({
      CSS: true,
      HTML: {
        'html-minifier-terser': {
          removeAttributeQuotes: false,
        },
      },
      Image: false,
      JavaScript: true,
      SVG: false,
      Logger: 1,
    }),

    astrowind({
      config: './src/config.yaml',
    }),
  ],

  markdown: {
    processor: unified({
      remarkPlugins: [readingTimeRemarkPlugin],
      rehypePlugins: [responsiveTablesRehypePlugin, lazyImagesRehypePlugin],
    }),
  },

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
    build: {
      // Astro builds with target 'esnext', which leaves Vite 8's Lightning CSS minifier with no browser targets,
      // so it strips prefixes that Safari < 18 still needs (e.g. -webkit-backdrop-filter on the sticky header).
      // These are Vite 8's own 'baseline-widely-available' browsers.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
  },
});
