import { useEffect, useLayoutEffect, useMemo, useState, useRef } from 'react'
import gsap from 'gsap'
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist'
import Pagination from '../components/Pagination'
import {
  ArrowUpRight,
  Bell,
  BookmarkCheck,
  Bookmark,
  ChevronDown,
  Code2,
  Download,
  Edit2,
  FileText,
  FolderKanban,
  Heart,
  Inbox,
  Link2,
  LayoutGrid,
  Layers,
  List,
  Menu,
  Palette,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
  LogOut,
  Zap,
  Bot,
  Scissors,
  Video,
  Filter,
  Check,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  Home,
} from 'lucide-react'
import LottieAnimation from '../components/LottieAnimation'
import GlobalSearchModal from '../components/GlobalSearchModal'
import EditLinkModal from '../components/EditLinkModal'
import emptyAnimation from '../assets/svg/Man and robot with computers sitting together in workplace.json'
import { API_BASE_URL, API_URL, authHeaders } from '../config/api'
import NexioLogo, { NexioMark } from '../components/NexioLogo'
import { FEATURED_QUICK_ASSETS } from '../config/featuredQuickAssets'
import './DashboardPage.css'
if (typeof window !== 'undefined') {
  GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
}

const navGroups = [
  {
    title: 'Workspace',
    items: [
      { label: 'All Links', icon: Link2 },
      { label: 'Dashboard', icon: FolderKanban },
    ],
  },
  {
    title: 'Library',
    items: [
      { label: 'Quick Assets', icon: Zap },
      { label: 'AI Tools', icon: Bot },
      { label: 'AI Image & Video', icon: Video },
      { label: 'UI Components', icon: Layers },
      { label: 'Editing', icon: Scissors },
    ],
  },
  {
    title: 'Personal',
    items: [
      { label: 'Saved', icon: Bookmark },
      { label: 'Favorites', icon: Heart },
    ],
  },
]

const navItems = navGroups.flatMap((g) => g.items)

const stats = [
  { label: 'Total Links', value: '128', delta: '+ 12%', accent: '#3b82f6', icon: Link2 },
  { label: 'Saved', value: '24', delta: '+ 8%', accent: '#f4c849', icon: Bookmark },
  { label: 'Categories', value: '0', delta: '+ 15%', accent: '#57c89d', icon: LayoutGrid },
  { label: 'Favorites', value: '0', delta: '+ 6%', accent: '#f43f5e', icon: Heart },
]

const PREDEFINED_CATEGORIES = [
  'Saved', 'Quick Assets', 'UI/UX', 'UI Components', 'AI Image & Video', 'AI', 'Inspiration', 'Other',
  'Wallpaper', 'Stock', 'Host', 'Article', 'Editing', 'Research', 'Tools', 'Featured Quick Asset'
]

const recentLinks = [
  {
    id: 1,
    title: 'Figma â€” The Collaborative Interface Design Tool',
    url: 'https://www.figma.com/',
    description: 'Build better products as a team. Design, prototype, and gather feedback in one place.',
    meta: ['Design', 'UI/UX', 'Tool'],
    date: 'Today',
    accent: '#f26c5c',
    label: 'F',
    icon: Palette,
    category: 'UI/UX',
    favorite: true,
    readLater: true,
    collection: 'Inbox',
  },
  {
    id: 2,
    title: 'Behance â€” Creative portfolio inspiration',
    url: 'https://www.behance.net/',
    description: 'Explore digital art direction, branding systems, and modern visual storytelling.',
    meta: ['Portfolio', 'Branding', 'Inspiration'],
    date: 'Yesterday',
    accent: '#6d5df6',
    label: 'B',
    icon: Palette,
    category: 'Inspiration',
    favorite: true,
    readLater: false,
    collection: 'Favorites',
  },
  {
    id: 3,
    title: 'Dribbble â€” UI shots and product design',
    url: 'https://dribbble.com/',
    description: 'A curated source of product concepts, landing page ideas, and web design inspiration.',
    meta: ['UI', 'Product Design', 'Shots'],
    date: '2 days ago',
    accent: '#ff6b6b',
    label: 'D',
    icon: Palette,
    category: 'UI/UX',
    favorite: false,
    readLater: true,
    collection: 'Inbox',
  },
  {
    id: 4,
    title: 'Notion â€” The all-in-one workspace',
    url: 'https://www.notion.so/',
    description: 'Write, plan, collaborate, and get organized â€” all in one place.',
    meta: ['Productivity', 'Tool', 'Research'],
    date: '3 days ago',
    accent: '#efefef',
    label: 'N',
    icon: FileText,
    category: 'Resources',
    favorite: false,
    readLater: true,
    collection: 'Read Later',
  },
  {
    id: 5,
    title: 'Awwwards â€” Best digital design trends',
    url: 'https://www.awwwards.com/',
    description: 'Discover inspiration from award-winning interfaces, interactions, and product experiences.',
    meta: ['Trends', 'Interaction', 'Web'],
    date: '4 days ago',
    accent: '#f7b267',
    label: 'A',
    icon: Code2,
    category: 'Inspiration',
    favorite: true,
    readLater: false,
    collection: 'Favorites',
  },
]

// Category Gradient Palette matching Home page
const categoryColors = {
  'UI/UX': ['#667eea', '#764ba2'],
  'UI Components': ['#3b82f6', '#6366f1'],
  'AI Image & Video': ['#f093fb', '#f5576c'],
  'AI': ['#a855f7', '#6366f1'],
  'Other': ['#64748b', '#475569'],
  'Inspiration': ['#fa709a', '#fee140'],
  'Wallpaper': ['#38ef7d', '#11998e'],
  'Stock': ['#ff9a9e', '#fecfef'],
  'Host': ['#2af598', '#009efd'],
  'Article': ['#f6d365', '#fda085'],
  'Editing': ['#96fbc4', '#f9f586'],
  'Research': ['#96fbc4', '#f9f586'],
  'Tools': ['#c471ed', '#f64f59'],
  'default': ['#a18cd1', '#fbc2eb'],
};

// Curated specific banners matching official design tools
const BRAND_PRESETS = {
  readymag: {
    title: 'Readymag',
    desc: 'Create all kinds of websites with flexibility and complete creative freedom.',
    bannerUrl: 'https://cdn.prod.website-files.com/5ce10a4d0b5f0b560c22e756/6a85732e62373e8fdd649f78_readymag-website-builder.gif',
    logoUrl: 'https://cdn.prod.website-files.com/5ce10a4d0b5f0b560c22e756/6a857854796820f3bb34f62e_logo-readymag.svg',
    isPreset: true,
  },
  lovable: {
    title: 'Lovable',
    desc: 'Generate full-stack software, apps and tools with autonomous AI engineer.',
    bannerUrl: 'https://cdn.prod.website-files.com/5ce10a4d0b5f0b560c22e756/673dc05e197d0263be45cb97_lovable-ai-thumb.webp',
    logoUrl: 'https://cdn.prod.website-files.com/5ce10a4d0b5f0b560c22e756/673dc05e197d0263be45cb98_lovable-logo.png',
    isPreset: true,
  },
  framer: {
    title: 'Framer',
    desc: 'Design and publish web sites at lightning speed with AI and no-code tools.',
    bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop',
    logoSvg: 'framer',
    isPreset: true,
  },
  figma: {
    title: 'Figma',
    desc: 'The leading collaborative interface design tool for modern product teams.',
    bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop',
    logoSvg: 'figma',
    isPreset: true,
  },
  webflow: {
    title: 'Webflow',
    desc: 'Build production-ready responsive websites visually with total code power.',
    bannerUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=600&auto=format&fit=crop',
    logoSvg: 'webflow',
    isPreset: true,
  }
};

function getSmartTag(item) {
  if (item.tag && !['saved', 'other', 'all', 'all links', 'inbox'].includes(item.tag.toLowerCase().trim())) {
    return item.tag;
  }

  const title = (item.title || '').toLowerCase();
  const desc = (item.desc || item.description || '').toLowerCase();
  const url = (item.url || '').toLowerCase();
  const cat = (item.category || '').toLowerCase();

  if (url.includes('runway') || title.includes('runway')) return 'Video AI';
  if (url.includes('toools') || title.includes('toools')) return 'Design Vault';
  if (url.includes('readymag') || title.includes('readymag')) return 'Web Builder';
  if (url.includes('lovable') || title.includes('lovable')) return 'AI Engineer';
  if (url.includes('figma') || title.includes('figma')) return 'UI Design';
  if (url.includes('framer') || title.includes('framer')) return 'Site Builder';
  if (url.includes('webflow') || title.includes('webflow')) return 'Visual Dev';
  if (url.includes('midjourney') || title.includes('midjourney')) return 'Image AI';
  if (url.includes('cursor') || title.includes('cursor')) return 'Code Editor';
  if (url.includes('v0.dev') || title.includes('v0')) return 'Frontend AI';
  if (url.includes('spline') || title.includes('spline')) return '3D & Motion';
  if (url.includes('krea') || title.includes('krea')) return 'Realtime AI';
  if (url.includes('claude') || url.includes('anthropic')) return 'LLM Model';
  if (url.includes('chatgpt') || url.includes('openai')) return 'AI Chatbot';
  if (url.includes('gemini') || title.includes('gemini')) return 'Multimodal AI';
  if (url.includes('relume') || title.includes('relume')) return 'Wireframe AI';
  if (url.includes('recraft') || title.includes('recraft')) return 'Vector AI';
  if (url.includes('mobbin') || title.includes('mobbin')) return 'Mobile UX';
  if (url.includes('dribbble') || url.includes('behance')) return 'Inspiration';
  if (url.includes('luma') || url.includes('dream-machine')) return '3D Video AI';
  if (url.includes('flux') || url.includes('black-forest')) return 'Image AI';
  if (url.includes('pika') || title.includes('pika')) return 'Video AI';
  if (url.includes('suno') || url.includes('udio')) return 'Audio AI';
  if (url.includes('elevenlabs') || title.includes('elevenlabs')) return 'Voice AI';
  if (url.includes('bolt.new') || title.includes('bolt')) return 'Fullstack AI';
  if (url.includes('notion') || title.includes('notion')) return 'Productivity';
  if (url.includes('linear') || title.includes('linear')) return 'Issue Tracker';
  if (url.includes('github') || url.includes('gitlab')) return 'Code Repo';
  if (url.includes('unsplash') || url.includes('pexels')) return 'Stock Photos';
  if (url.includes('font') || url.includes('type')) return 'Typography';
  if (url.includes('icon') || url.includes('lucide')) return 'Icons';
  if (url.includes('shadcn') || url.includes('tailwind')) return 'UI Component';
  if (url.includes('vercel') || url.includes('netlify') || url.includes('supabase')) return 'Cloud Host';

  if (title.includes('video') || desc.includes('video') || desc.includes('motion')) return 'Video AI';
  if (title.includes('image') || desc.includes('image') || desc.includes('generat') || desc.includes('art')) return 'Graphic AI';
  if (title.includes('chat') || desc.includes('chat') || desc.includes('assistant') || desc.includes('llm')) return 'AI Chatbot';
  if (title.includes('code') || desc.includes('coding') || desc.includes('developer') || desc.includes('programming')) return 'Dev Tool';
  if (title.includes('icon') || desc.includes('icon') || desc.includes('vector')) return 'Icons';
  if (title.includes('font') || desc.includes('font') || desc.includes('type')) return 'Typography';
  if (title.includes('3d') || desc.includes('3d') || desc.includes('render')) return '3D Assets';
  if (title.includes('color') || desc.includes('color') || desc.includes('palette')) return 'Color Tool';
  if (title.includes('builder') || desc.includes('builder') || desc.includes('website') || desc.includes('no-code')) return 'Web Builder';
  if (title.includes('mockup') || desc.includes('mockup') || desc.includes('ui kit')) return 'UI Kit';
  if (title.includes('ux') || desc.includes('ux') || desc.includes('usability')) return 'UX Tool';
  if (title.includes('inspir') || desc.includes('inspiration')) return 'Inspiration';
  if (title.includes('learn') || desc.includes('course') || desc.includes('tutorial')) return 'Learning';
  if (title.includes('stock') || desc.includes('photo') || desc.includes('footage')) return 'Stock Media';
  if (title.includes('article') || desc.includes('article') || desc.includes('essay')) return 'Article';

  if (cat && !['saved', 'other', 'all', 'all links', 'inbox'].includes(cat)) {
    return cat.charAt(0).toUpperCase() + cat.slice(1);
  }

  return 'Design Tool';
}

function getSmartPricing(item) {
  if (item.pricing) return item.pricing;
  const url = (item.url || '').toLowerCase();
  const desc = (item.desc || item.description || '').toLowerCase();

  if (url.includes('midjourney') || desc.includes('subscription only') || desc.includes('paid only')) return 'PAID';
  if (url.includes('runway') || url.includes('lovable') || url.includes('cursor')) return 'FREE TRIAL';
  if (url.includes('lucide') || url.includes('github') || url.includes('react') || desc.includes('open source') || desc.includes('free to use')) return 'FREE';
  if (url.includes('figma') || desc.includes('free plan')) return 'FREE + PAID';

  return 'FREEMIUM';
}

function getPricingClass(pricing = '') {
  const p = pricing.toUpperCase().trim();
  if (p.includes('TRIAL')) return 'pricing-free-trial';
  if (p.includes('FREE + PAID')) return 'pricing-free-paid';
  if (p.includes('FREEMIUM')) return 'pricing-freemium';
  if (p.includes('PAID')) return 'pricing-paid';
  if (p.includes('FREE')) return 'pricing-free';
  return 'pricing-freemium';
}

function getHostname(url) {
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./i, '')
  } catch {
    return ''
  }
}

// Dashboard Link Card Matching Home Page LinkCard design with Admin controls
function DashboardLinkCard({ item, isDashboardView, onOpen, onEdit, onDelete, onToggleFavorite, favoritePulseId }) {
  const [screenshotError, setScreenshotError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const cleanUrl = (() => {
    try {
      const u = item.url.startsWith('http') ? item.url : `https://${item.url}`;
      return new URL(u).href;
    } catch {
      return item.url;
    }
  })();

  const hostname = (() => {
    try {
      return new URL(cleanUrl).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  })();

  const domainSlug = hostname.split('.')[0]?.toLowerCase();
  const preset = BRAND_PRESETS[domainSlug] || (item.title?.toLowerCase().includes('readymag') ? BRAND_PRESETS.readymag : null);

  const primaryScreenshot = item.bannerUrl || (preset ? preset.bannerUrl : `https://image.thum.io/get/width/600/crop/400/${cleanUrl}`);
  const secondaryScreenshot = `https://api.microlink.io?url=${encodeURIComponent(cleanUrl)}&screenshot=true&meta=false&embed=screenshot.url`;
  const tertiaryScreenshot = `https://s0.wp.com/mshots/v1/${encodeURIComponent(cleanUrl)}?w=600&h=380`;
  const [currentScreenshot, setCurrentScreenshot] = useState(primaryScreenshot);

  const clearbitLogo = `https://logo.clearbit.com/${hostname}`;
  const googleFavicon = `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`;
  const logoSrc = item.logoUrl || preset?.logoUrl || (!logoError ? clearbitLogo : googleFavicon);

  const colors = categoryColors[item.category] || categoryColors['default'];
  const isReadymag = domainSlug === 'readymag' || item.title?.toLowerCase().includes('readymag');

  return (
    <article className="dash-link-card">
      {/* Top Banner Wrapper */}
      <div className="dash-card-banner-wrap">
        <div
          className="dash-card-banner"
          style={{
            background: isReadymag
              ? '#ff69b4'
              : `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
          }}
        >
          {!screenshotError ? (
            <img
              src={currentScreenshot}
              alt={`${item.title} live banner`}
              className="dash-card-screenshot"
              loading="lazy"
              onError={() => {
                if (currentScreenshot === primaryScreenshot) {
                  setCurrentScreenshot(secondaryScreenshot);
                } else if (currentScreenshot === secondaryScreenshot) {
                  setCurrentScreenshot(tertiaryScreenshot);
                } else {
                  setScreenshotError(true);
                }
              }}
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
              <span style={{ fontSize: '36px', fontWeight: 800, color: 'rgba(255,255,255,0.9)' }}>
                {item.title?.charAt(0) || 'âœ¦'}
              </span>
            </div>
          )}

          {/* Category Pill Tag */}
          <span className="dash-category-pill">{getSmartTag(item)}</span>

          {/* Favorite / Feature Button on top right */}
          <button
            type="button"
            className={`dash-fav-btn ${item.favorite ? 'active' : ''} ${favoritePulseId === item.id ? 'vibrate' : ''}`}
            aria-label={(() => {
              const isQuick = item.collection === 'Quick Assets' || item.category === 'Quick Assets' || item.category === 'Featured Quick Asset' || item.kind === 'quick-asset' || (item.category && item.category.toLowerCase().includes('quick'))
              if (isQuick) return item.favorite ? `Remove ${item.title} from Home Quick Assets` : `Feature ${item.title} in Home Quick Assets`
              return item.favorite ? `Remove ${item.title} from Favorites` : `Add ${item.title} to Favorites`
            })()}
            title={(() => {
              const isQuick = item.collection === 'Quick Assets' || item.category === 'Quick Assets' || item.category === 'Featured Quick Asset' || item.kind === 'quick-asset' || (item.category && item.category.toLowerCase().includes('quick'))
              if (isQuick) return item.favorite ? 'Featured in Home Quick Assets' : 'Feature in Home Quick Assets'
              return item.favorite ? 'Favorited' : 'Add to Favorites'
            })()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(item.id);
            }}
          >
            <Heart size={15} fill={item.favorite ? 'currentColor' : 'none'} strokeWidth={item.favorite ? 0 : 2.5} />
          </button>
        </div>

        {/* Circular Live Logo Badge Overlapping Bottom Right */}
        <div className="dash-card-logo-badge">
          {preset?.logoSvg === 'framer' ? (
            <div style={{ width: '100%', height: '100%', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 24 24" style={{ width: '18px', height: '18px', fill: '#fff' }}>
                <path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z" />
              </svg>
            </div>
          ) : preset?.logoSvg === 'figma' ? (
            <div style={{ width: '100%', height: '100%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 38 57" style={{ width: '16px', height: '24px' }}>
                <path fill="#1abcfe" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
                <path fill="#0acf83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
                <path fill="#ff7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
                <path fill="#f24e1e" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
                <path fill="#a259ff" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
              </svg>
            </div>
          ) : (
            <img
              src={logoSrc}
              alt={`${item.title} logo`}
              className="dash-badge-img"
              onError={() => setLogoError(true)}
            />
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="dash-card-body">
        <h3 className="dash-card-title">{item.title}</h3>
        <p className="dash-card-desc">
          {item.desc || item.description || `Curated ${item.category || 'design'} tool and resource.`}
        </p>

        {/* Smart Tag & Pricing Row */}
        <div className="dash-card-footer">
          <span className="dash-tag-pill">{getSmartTag(item)}</span>
          <span className={`dash-pricing-pill ${getPricingClass(getSmartPricing(item))}`}>
            {getSmartPricing(item)}
          </span>
        </div>

        {/* Admin Action Row */}
        <div className="dash-admin-actions">
          <button type="button" className="dash-open-btn" onClick={() => onOpen(item.url)}>
            Open service <ArrowUpRight size={13} />
          </button>
          {isDashboardView && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button type="button" className="dash-edit-btn" onClick={() => onEdit(item)}>
                <Edit2 size={12} /> Edit
              </button>
              <button type="button" className="dash-delete-btn" onClick={() => onDelete(item)}>
                <Trash2 size={12} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function getFaviconUrl(url) {
  const hostname = getHostname(url)
  return hostname ? `https://www.google.com/s2/favicons?domain=${hostname}&sz=128` : ''
}

function getScreenshotUrl(url) {
  try {
    const clean = url.startsWith('http') ? url : `https://${url}`;
    return `https://s0.wp.com/mshots/v1/${encodeURIComponent(clean)}?w=800&h=500`;
  } catch {
    return `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=800&h=500`;
  }
}

function getLiveDescription(item, title, category) {
  const source = `${item.url || ''} ${title} ${category}`.toLowerCase()

  if (source.includes('lightswind') || source.includes('animated') || source.includes('block')) {
    return 'Animated UI component blocks and integration sections for modern web interfaces.'
  }
  if (source.includes('figma')) {
    return 'Collaborative interface design, prototyping, and product feedback tools for teams.'
  }
  if (source.includes('behance')) {
    return 'Creative portfolio inspiration, visual projects, and design work from the community.'
  }
  if (source.includes('dribbble')) {
    return 'Product design shots, interface ideas, and creative inspiration for digital teams.'
  }
  if (source.includes('notion')) {
    return 'Workspace for notes, documents, planning, collaboration, and organized projects.'
  }
  if (source.includes('design') || source.includes('ui/ux')) {
    return 'Design resources and interface inspiration for creating modern digital experiences.'
  }
  if (source.includes('develop') || source.includes('code')) {
    return 'Developer resources, tools, and references for building web applications faster.'
  }

  return `${category} resources and useful content from ${getHostname(item.url) || 'this website'}.`
}

function downloadFile(content, fileName, type) {
  const blob = content instanceof Blob ? content : new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function escapePdfText(value) {
  return String(value ?? '')
    .replace(/[^\x20-\x7E]/g, '?')
    .replace(/([\\()])/g, '\\$1')
}

function createPdf(links) {
  const safeLinks = Array.isArray(links) ? links : []
  const totalPages = Math.max(1, Math.ceil(safeLinks.length / 10))

  const columns = [
    { label: 'TITLE', x: 68, width: 140, key: 'title' },
    { label: 'CATEGORY', x: 215, width: 110, key: 'category' },
    { label: 'LINK', x: 330, width: 310, key: 'url' },
    { label: 'DESCRIPTION', x: 645, width: 135, key: 'description' },
  ]

  const wrapText = (value, length) => {
    const text = String(value || '-')
    const words = text.split(/\s+/)
    const lines = []
    let current = ''
    words.forEach((word) => {
      if ((current + ' ' + word).trim().length > length && current) {
        lines.push(current)
        current = word
      } else {
        current = `${current} ${word}`.trim()
      }
    })
    if (current) lines.push(current)
    return lines.slice(0, 2)
  }

  // Generate stream commands for each page
  const pageStreams = []
  for (let p = 0; p < totalPages; p++) {
    const pageLinks = safeLinks.slice(p * 10, (p + 1) * 10)
    const pageNumber = p + 1

    const commands = [
      'BT',
      '/F1 20 Tf',
      '68 550 Td',
      `(${escapePdfText('Nexio Links Export')}${totalPages > 1 ? ` - Page ${pageNumber} of ${totalPages}` : ''}) Tj`,
      '/F1 10 Tf',
      '0.42 0.46 0.54 rg',
      '0 -18 Td',
      '(Your saved links, organized by title and category.) Tj',
      'ET',
      'q',
      '0.94 0.95 0.97 rg',
      '56 475 730 30 re f',
      'Q',
      'BT',
      '/F1 9 Tf',
      '0.38 0.42 0.49 rg',
      ...columns.map((column) => `1 0 0 1 ${column.x} 486 Tm (${column.label}) Tj`),
      'ET',
    ]

    pageLinks.forEach((item, rowIndex) => {
      const y = 450 - rowIndex * 40
      commands.push('q', '0.88 0.89 0.92 RG', '0.6 w', `56 ${y - 26} 730 40 re S`, 'Q')
      commands.push('BT', '/F1 9 Tf')
      columns.forEach((column) => {
        commands.push(column.key === 'url' ? '0.25 0.25 0.85 rg' : '0.12 0.16 0.22 rg')
        wrapText(item[column.key], Math.floor(column.width / 6)).forEach((line, lineIndex) => {
          commands.push(`1 0 0 1 ${column.x} ${y - lineIndex * 12} Tm (${escapePdfText(line)}) Tj`)
        })
      })
      commands.push('ET')
    })

    commands.push(
      'BT',
      '/F1 9 Tf',
      '0.55 0.58 0.64 rg',
      `1 0 0 1 68 25 Tm (Page ${pageNumber} of ${totalPages}  |  Total: ${safeLinks.length} saved link${safeLinks.length === 1 ? '' : 's'}) Tj`,
      'ET'
    )

    pageStreams.push(commands.join('\n'))
  }

  // Multi-page PDF Object hierarchy
  const kids = []
  for (let p = 0; p < totalPages; p++) {
    kids.push(`${4 + p * 2} 0 R`)
  }

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${totalPages} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]

  for (let p = 0; p < totalPages; p++) {
    const stream = pageStreams[p]
    const pageObj = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + p * 2} 0 R >>`
    const streamObj = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    objects.push(pageObj)
    objects.push(streamObj)
  }

  let pdf = '%PDF-1.4\n'
  const offsets = [0]
  objects.forEach((object, index) => {
    offsets.push(pdf.length)
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`
  })
  const xrefOffset = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`
  })
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  return pdf
}

async function parseImportFile(file) {
  const fileName = file.name.toLowerCase()

  if (fileName.endsWith('.pdf')) {
    const pdf = await getDocument({ data: await file.arrayBuffer() }).promise
    const textItems = []
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber)
      const content = await page.getTextContent()
      textItems.push(...content.items
        .filter((item) => item.str?.trim())
        .map((item) => ({
          text: item.str.trim(),
          x: item.transform[4],
          y: item.transform[5],
        })))
    }

    return textItems
      .filter((item) => /^https?:\/\//i.test(item.text))
      .map((urlItem) => {
        const nearby = textItems.filter((item) => Math.abs(item.y - urlItem.y) < 35)
        const nearest = (items, fallback) => items
          .sort((first, second) => Math.abs(first.y - urlItem.y) - Math.abs(second.y - urlItem.y))[0]?.text || fallback

        return {
          title: nearest(nearby.filter((item) => item.x >= 55 && item.x < 200), getHostname(urlItem.text)),
          category: nearest(nearby.filter((item) => item.x >= 195 && item.x < 325), 'Imported'),
          url: urlItem.text,
          description: nearest(nearby.filter((item) => item.x >= 645), ''),
        }
      })
  }

  const text = await file.text()
  if (!fileName.endsWith('.csv')) {
    const data = JSON.parse(text)
    return Array.isArray(data) ? data : Array.isArray(data.links) ? data.links : []
  }

  const rows = text.trim().split(/\r?\n/).filter(Boolean).map((row) => row.split(',').map((value) => value.trim().replace(/^"|"$/g, '')))
  if (rows.length < 2) return []

  const headers = rows[0].map((header) => header.toLowerCase())
  return rows.slice(1).map((values) => headers.reduce((item, header, index) => ({
    ...item,
    [header]: values[index] || '',
  }), {}))
}

function mapLiveLink(item, index) {
  const category = item.category || item.type || 'Resources'
  const hostname = getHostname(item.url)
  const genericTitles = ['Imported', 'General', 'AI Agents', 'UI/UX', 'Development', 'Resources', 'Inspiration']
  const title = item.title && !genericTitles.includes(item.title.trim())
    ? item.title
    : hostname
      ? hostname.split('.')[0].charAt(0).toUpperCase() + hostname.split('.')[0].slice(1)
      : 'Saved link'
  const icon = category.toLowerCase().includes('design') || category.toLowerCase().includes('ui')
    ? Palette
    : category.toLowerCase().includes('develop')
      ? Code2
      : FileText

  return {
    id: item.id || item._id || `live-${index}`,
    title,
    url: item.url,
    description: item.description || getLiveDescription(item, title, category),
    meta: [category],
    date: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recently',
    accent: category.toLowerCase().includes('design') ? '#f26c5c' : '#6d5df6',
    label: title.charAt(0).toUpperCase(),
    icon,
    category,
    favorite: Boolean(item.favorite),
    readLater: Boolean(item.readLater),
    collection: item.collection || 'All Links',
    badge: item.badge || '',
    logoUrl: item.logoUrl || '',
    bannerUrl: item.bannerUrl || '',
    kind: (item.collection === 'Quick Assets' || item.category === 'Featured Quick Asset') ? 'quick-asset' : (item.kind || 'regular'),
  }
}

function LinkIcon({ className }) {
  return <div className={className}><Link2 size={18} /></div>
}

function StarIcon({ className }) {
  return <div className={className}><Heart size={18} fill="none" strokeWidth={2.5} /></div>
}

function TagIcon({ className }) {
  return <div className={className}><BookmarkCheck size={18} /></div>
}

function InboxIcon({ className }) {
  return <div className={className}><Inbox size={18} /></div>
}

function AIToolCard({ tool, onOpen, onEdit, onDelete, onToggleEssential }) {
  const [screenshotError, setScreenshotError] = useState(false)
  const [logoError, setLogoError] = useState(false)

  const cleanUrl = useMemo(() => {
    try {
      const u = tool.url.startsWith('http') ? tool.url : `https://${tool.url}`
      return new URL(u).href
    } catch {
      return tool.url || ''
    }
  }, [tool.url])

  const hostname = useMemo(() => {
    try {
      return new URL(cleanUrl).hostname.replace(/^www\./, '')
    } catch {
      return ''
    }
  }, [cleanUrl])

  const domainSlug = hostname.split('.')[0]?.toLowerCase()
  const preset = BRAND_PRESETS[domainSlug] || (tool.name?.toLowerCase().includes('readymag') ? BRAND_PRESETS.readymag : null)

  const primaryScreenshot = tool.bannerUrl || (preset ? preset.bannerUrl : `https://image.thum.io/get/width/600/crop/400/${cleanUrl}`)
  const secondaryScreenshot = `https://api.microlink.io?url=${encodeURIComponent(cleanUrl)}&screenshot=true&meta=false&embed=screenshot.url`
  const tertiaryScreenshot = `https://s0.wp.com/mshots/v1/${encodeURIComponent(cleanUrl)}?w=600&h=380`

  const [currentScreenshot, setCurrentScreenshot] = useState(primaryScreenshot)

  useEffect(() => {
    setCurrentScreenshot(primaryScreenshot)
    setScreenshotError(false)
  }, [primaryScreenshot])

  const clearbitLogo = `https://logo.clearbit.com/${hostname}`
  const googleFavicon = `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`
  const logoSrc = tool.logoUrl || preset?.logoUrl || (!logoError ? clearbitLogo : googleFavicon)

  const isReadymag = domainSlug === 'readymag' || tool.name?.toLowerCase().includes('readymag')
  const tagLabel = tool.tag || (tool.category && tool.category !== 'ui-web' ? tool.category : 'AI Tool')
  const pricingLabel = tool.pricing || 'FREEMIUM'

  return (
    <article className="dash-link-card">
      {/* Top Banner Wrapper */}
      <div className="dash-card-banner-wrap">
        <div
          className="dash-card-banner"
          style={{
            background: isReadymag
              ? '#ff69b4'
              : 'linear-gradient(135deg, #1e1b4b, #312e81)',
          }}
        >
          {!screenshotError ? (
            <img
              src={currentScreenshot}
              alt={`${tool.name} live banner`}
              className="dash-card-screenshot"
              loading="lazy"
              onError={() => {
                if (currentScreenshot === primaryScreenshot) {
                  setCurrentScreenshot(secondaryScreenshot)
                } else if (currentScreenshot === secondaryScreenshot) {
                  setCurrentScreenshot(tertiaryScreenshot)
                } else {
                  setScreenshotError(true)
                }
              }}
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
              <span style={{ fontSize: '36px', fontWeight: 800, color: 'rgba(255,255,255,0.9)' }}>
                {tool.name?.charAt(0) || 'âš¡'}
              </span>
            </div>
          )}

          {/* Category Pill Tag */}
          <span className="dash-category-pill">{tagLabel}</span>

          {/* Essential / Favorite Heart Button on top right */}
          <button
            type="button"
            className={`dash-fav-btn ${tool.showInEssential ? 'active' : ''}`}
            aria-label={tool.showInEssential ? `Remove ${tool.name} from Home Essentials` : `Feature ${tool.name} on Home Essentials`}
            title={tool.showInEssential ? 'Featured on Home Essentials' : 'Add to Home Essentials'}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onToggleEssential(tool)
            }}
          >
            <Heart size={15} fill={tool.showInEssential ? 'currentColor' : 'none'} strokeWidth={tool.showInEssential ? 0 : 2.5} />
          </button>
        </div>

        {/* Circular Live Logo Badge Overlapping Bottom Right */}
        <div className="dash-card-logo-badge">
          {preset?.logoSvg === 'framer' ? (
            <div style={{ width: '100%', height: '100%', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 24 24" style={{ width: '18px', height: '18px', fill: '#fff' }}>
                <path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z" />
              </svg>
            </div>
          ) : preset?.logoSvg === 'figma' ? (
            <div style={{ width: '100%', height: '100%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 38 57" style={{ width: '16px', height: '24px' }}>
                <path fill="#1abcfe" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
                <path fill="#0acf83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
                <path fill="#ff7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
                <path fill="#f24e1e" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
                <path fill="#a259ff" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
              </svg>
            </div>
          ) : (
            <img
              src={logoSrc}
              alt={`${tool.name} logo`}
              className="dash-badge-img"
              onError={() => setLogoError(true)}
            />
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="dash-card-body">
        <h3 className="dash-card-title">{tool.name}</h3>
        <p className="dash-card-desc">
          {tool.desc || `Curated artificial intelligence tool for modern designers & developers.`}
        </p>

        {/* Smart Tag & Pricing Row */}
        <div className="dash-card-footer">
          <span className="dash-tag-pill">{tagLabel}</span>
          <span className={`dash-pricing-pill ${getPricingClass(pricingLabel)}`}>
            {pricingLabel}
          </span>
        </div>

        {/* Admin Action Row */}
        <div className="dash-admin-actions">
          <button type="button" className="dash-open-btn" onClick={() => onOpen(tool.url)}>
            Open service <ArrowUpRight size={13} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button type="button" className="dash-edit-btn" onClick={() => onEdit(tool)}>
              <Edit2 size={12} /> Edit
            </button>
            <button type="button" className="dash-delete-btn" onClick={() => onDelete(tool)}>
              <Trash2 size={12} /> Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

function AIToolsManager() {
  const emptyForm = {
    toolId: '',
    name: '',
    desc: '',
    tag: '',
    category: 'ui-web',
    pricing: 'FREEMIUM',
    url: '',
    bannerType: 'dynamic-db',
    bannerUrl: '',
    isPartner: false,
    showInEssential: false,
  }

  const [tools, setTools] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false)
  const [categorySearchQuery, setCategorySearchQuery] = useState('')
  const categoryDropdownRef = useRef(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [form, setForm] = useState(emptyForm)
  const [itemToEdit, setItemToEdit] = useState(null)
  const [itemToDelete, setItemToDelete] = useState(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')
  const cardsPerPage = 9

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setCategoryDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const categories = useMemo(() => [
    { id: 'all', label: 'All AI Tools' },
    { id: 'essential', label: 'Home Essentials' },
    { id: 'ui-web', label: 'UI & Web' },
    { id: 'art-images', label: 'Image & Art' },
    { id: 'copy-llm', label: 'Chat & LLMs' },
    { id: '3d-motion', label: '3D & Motion' },
    { id: 'code-dev', label: 'Dev & Code' },
    { id: 'color-brand', label: 'Color & Brand' },
    { id: 'workflow', label: 'Workflow' },
  ], [])

  const categoryCounts = useMemo(() => {
    const counts = { all: tools.length, essential: 0 }
    categories.forEach(cat => { counts[cat.id] = 0 })
    counts['all'] = tools.length

    tools.forEach((tool) => {
      if (tool.showInEssential) counts['essential'] = (counts['essential'] || 0) + 1
      const toolCat = (tool.category || '').toLowerCase()
      const toolTag = (tool.tag || '').toLowerCase()

      if (toolCat === 'art-images' || toolCat.includes('image') || toolCat.includes('video') || toolTag.includes('image') || toolTag.includes('video')) {
        counts['art-images'] = (counts['art-images'] || 0) + 1
      }
      if (toolCat === 'copy-llm' || toolCat.includes('chat') || toolCat.includes('llm') || toolTag.includes('chat') || toolTag.includes('llm')) {
        counts['copy-llm'] = (counts['copy-llm'] || 0) + 1
      }
      if (toolCat === 'ui-web' || toolTag.includes('ui') || toolTag.includes('web')) {
        counts['ui-web'] = (counts['ui-web'] || 0) + 1
      }
      if (toolCat === '3d-motion' || toolTag.includes('3d') || toolTag.includes('motion')) {
        counts['3d-motion'] = (counts['3d-motion'] || 0) + 1
      }
      if (toolCat === 'code-dev' || toolTag.includes('code') || toolTag.includes('dev')) {
        counts['code-dev'] = (counts['code-dev'] || 0) + 1
      }
      if (toolCat === 'color-brand' || toolTag.includes('color') || toolTag.includes('brand')) {
        counts['color-brand'] = (counts['color-brand'] || 0) + 1
      }
      if (toolCat === 'workflow' || toolTag.includes('workflow')) {
        counts['workflow'] = (counts['workflow'] || 0) + 1
      }
    })
    return counts
  }, [tools, categories])

  const filteredDropdownCategories = useMemo(() => {
    if (!categorySearchQuery.trim()) return categories
    const q = categorySearchQuery.toLowerCase().trim()
    return categories.filter((cat) => cat.label.toLowerCase().includes(q))
  }, [categories, categorySearchQuery])

  const activeCategoryObj = useMemo(() => {
    return categories.find((c) => c.id === activeCategory) || categories[0]
  }, [categories, activeCategory])

  const fetchTools = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/ai-tools`)
      const data = await response.json().catch(() => [])
      if (!response.ok) throw new Error(data.message || data.error || 'Could not load AI tools.')
      let loadedTools = Array.isArray(data) ? data : Array.isArray(data?.tools) ? data.tools : []

      // Also pull AI tools saved in the Hub links collection
      try {
        const hubRes = await fetch(API_URL)
        if (hubRes.ok) {
          const hubData = await hubRes.json().catch(() => [])
          if (Array.isArray(hubData)) {
            const existingUrls = new Set(loadedTools.map(t => (t.url || '').toLowerCase().replace(/^https?:\/\//i, '').replace(/\/$/, '')))
            const aiHubLinks = hubData.filter(item => {
              const cat = (item.category || '').toLowerCase()
              const col = (item.collection || '').toLowerCase()
              const cleanU = (item.url || '').toLowerCase().replace(/^https?:\/\//i, '').replace(/\/$/, '')
              return (cat.includes('ai') || col.includes('ai')) && !existingUrls.has(cleanU)
            }).map(item => ({
              _id: item.id || item._id,
              toolId: item.id || item._id,
              name: item.title,
              url: item.url,
              desc: item.description,
              category: (item.category || '').toLowerCase().includes('image') || (item.category || '').toLowerCase().includes('video') ? 'art-images' : 'ui-web',
              tag: item.category || 'AI Tool',
              pricing: 'FREEMIUM',
              bannerUrl: item.bannerUrl || '',
              bannerType: 'image',
              showInEssential: Boolean(item.favorite),
              isPartner: false
            }))
            loadedTools = [...loadedTools, ...aiHubLinks]
          }
        }
      } catch {
        // silent fallback
      }

      setTools(loadedTools)
    } catch (loadError) {
      setError(loadError.message || 'Could not load AI tools.')
      setTools([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTools()

    const handleUpdate = () => {
      fetchTools()
    }

    window.addEventListener('nexio_ai_tools_updated', handleUpdate)
    window.addEventListener('nexio_links_updated', handleUpdate)
    window.addEventListener('nexio_link_saved', handleUpdate)
    return () => {
      window.removeEventListener('nexio_ai_tools_updated', handleUpdate)
      window.removeEventListener('nexio_links_updated', handleUpdate)
      window.removeEventListener('nexio_link_saved', handleUpdate)
    }
  }, [])

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const toolCat = (tool.category || '').toLowerCase()
      const toolTag = (tool.tag || '').toLowerCase()
      const matchesCategory =
        activeCategory === 'all'
          ? true
          : activeCategory === 'essential'
            ? Boolean(tool.showInEssential)
            : activeCategory === 'art-images'
              ? (toolCat === 'art-images' || toolCat.includes('image') || toolCat.includes('video') || toolTag.includes('image') || toolTag.includes('video'))
              : activeCategory === 'copy-llm'
                ? (toolCat === 'copy-llm' || toolCat.includes('chat') || toolCat.includes('llm') || toolTag.includes('chat') || toolTag.includes('llm'))
                : (toolCat === activeCategory.toLowerCase() || toolTag.includes(activeCategory.toLowerCase()))

      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        (tool.name && tool.name.toLowerCase().includes(q)) ||
        (tool.desc && tool.desc.toLowerCase().includes(q)) ||
        (tool.tag && tool.tag.toLowerCase().includes(q)) ||
        (tool.url && tool.url.toLowerCase().includes(q)) ||
        (tool.pricing && tool.pricing.toLowerCase().includes(q))

      return matchesCategory && matchesSearch
    })
  }, [tools, activeCategory, searchQuery])

  useEffect(() => {
    setCurrentPage(1)
  }, [activeCategory, searchQuery])

  const totalPages = Math.ceil(filteredTools.length / cardsPerPage)
  const paginatedTools = useMemo(() => {
    const startIndex = (currentPage - 1) * cardsPerPage
    return filteredTools.slice(startIndex, startIndex + cardsPerPage)
  }, [filteredTools, currentPage])

  const updateForm = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const openAddModal = () => {
    setItemToEdit(null)
    setForm(emptyForm)
    setError('')
    setIsAddModalOpen(true)
  }

  const openEditModal = (tool) => {
    setItemToEdit(tool)
    setForm({
      toolId: tool.toolId || '',
      name: tool.name || '',
      desc: tool.desc || '',
      tag: tool.tag || '',
      category: tool.category || 'ui-web',
      pricing: tool.pricing || 'FREEMIUM',
      url: tool.url || '',
      bannerType: tool.bannerType || 'dynamic-db',
      bannerUrl: tool.bannerUrl || '',
      isPartner: Boolean(tool.isPartner),
      showInEssential: Boolean(tool.showInEssential),
    })
    setError('')
    setIsAddModalOpen(false)
  }

  const closeFormModal = () => {
    setIsAddModalOpen(false)
    setItemToEdit(null)
    setForm(emptyForm)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const payload = {
      ...form,
      toolId: form.toolId.trim() || form.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      bannerType: form.bannerType || 'dynamic-db',
    }

    const editId = itemToEdit ? itemToEdit._id || itemToEdit.id : null

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/ai-tools${editId ? `/${editId}` : ''}`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: authHeaders(),
          body: JSON.stringify(payload),
        }
      )
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || data.error || 'Could not save AI tool.')

      closeFormModal()
      await fetchTools()
      window.dispatchEvent(new Event('nexio_ai_tools_updated'))
      if (!editId) {
        window.dispatchEvent(new CustomEvent('nexio_link_saved', {
          detail: {
            title: payload.name || 'AI Tool',
            category: 'AI Tools',
            url: payload.url,
          }
        }))
      }
    } catch (saveError) {
      setError(saveError.message || 'Could not save AI tool.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteClick = (tool) => {
    setItemToDelete(tool)
  }

  const confirmDelete = async () => {
    if (!itemToDelete) return
    setIsDeleting(true)
    const id = itemToDelete._id || itemToDelete.id
    try {
      const response = await fetch(`${API_BASE_URL}/api/ai-tools/${id}`, {
        method: 'DELETE',
        headers: authHeaders()
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || data.error || 'Could not delete AI tool.')

      const deletedTitle = itemToDelete.name || 'AI Tool'
      setItemToDelete(null)
      await fetchTools()
      window.dispatchEvent(new Event('nexio_ai_tools_updated'))
      window.dispatchEvent(new CustomEvent('nexio_link_deleted', {
        detail: {
          title: deletedTitle,
          category: 'AI Tools',
        }
      }))
    } catch (deleteError) {
      alert(deleteError.message || 'Could not delete AI tool.')
    } finally {
      setIsDeleting(false)
    }
  }

  const toggleEssential = async (tool) => {
    const nextValue = !tool.showInEssential
    setTools((current) =>
      current.map((item) =>
        (item._id === tool._id || item.id === tool.id) ? { ...item, showInEssential: nextValue } : item
      )
    )
    try {
      const id = tool._id || tool.id
      const response = await fetch(`${API_BASE_URL}/api/ai-tools/${id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ ...tool, showInEssential: nextValue }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || data.error || 'Could not update home visibility.')
      window.dispatchEvent(new Event('nexio_ai_tools_updated'))
    } catch (toggleError) {
      setTools((current) =>
        current.map((item) =>
          (item._id === tool._id || item.id === tool.id) ? { ...item, showInEssential: !nextValue } : item
        )
      )
    }
  }

  const handleOpenTool = (url) => {
    if (!url) return
    const targetUrl = url.startsWith('http') ? url : `https://${url}`
    window.open(targetUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <>
      {/* Category Filter and Search Bar Container */}
      <div className="chip-row-container">
        <div className="filter-group">
          <button
            type="button"
            className={`chip ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => {
              setActiveCategory('all')
              setCategoryDropdownOpen(false)
            }}
          >
            All AI Tools
            <span className="category-count-badge" style={{ marginLeft: '6px' }}>
              {tools.length}
            </span>
          </button>

          <div className="filter-dropdown-wrap" ref={categoryDropdownRef}>
            <button
              type="button"
              className={`category-dropdown-btn ${activeCategory !== 'all' ? 'active-filter' : ''}`}
              onClick={() => setCategoryDropdownOpen((prev) => !prev)}
              aria-expanded={categoryDropdownOpen}
            >
              <Filter size={15} className="category-btn-icon" />
              <span>
                {activeCategory === 'all' ? 'Select Category' : activeCategoryObj.label}
              </span>
              {activeCategory !== 'all' && (
                <>
                  <span className="category-count-badge">
                    {categoryCounts[activeCategory] || 0}
                  </span>
                  <span
                    className="category-clear-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      setActiveCategory('all')
                      setCategoryDropdownOpen(false)
                    }}
                    title="Reset to All"
                    role="button"
                    tabIndex={0}
                  >
                    <X size={11} />
                  </span>
                </>
              )}
              <ChevronDown
                size={14}
                className="category-chevron"
                style={{
                  transform: categoryDropdownOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s ease',
                  marginLeft: '2px',
                }}
              />
            </button>

            {categoryDropdownOpen && (
              <div className="category-dropdown-menu">
                {categories.length > 5 && (
                  <div className="category-dropdown-search">
                    <Search size={14} color="#94a3b8" />
                    <input
                      type="text"
                      placeholder="Search categories..."
                      value={categorySearchQuery}
                      onChange={(e) => setCategorySearchQuery(e.target.value)}
                      autoFocus
                    />
                    {categorySearchQuery && (
                      <button
                        type="button"
                        className="chip-search-clear"
                        onClick={() => setCategorySearchQuery('')}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                )}
                <div className="category-dropdown-list">
                  {filteredDropdownCategories.map((cat) => {
                    const isSelected = activeCategory === cat.id
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        className={`category-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setActiveCategory(cat.id)
                          setCategoryDropdownOpen(false)
                          setCategorySearchQuery('')
                        }}
                      >
                        <span>{cat.label}</span>
                        <div className="category-item-right">
                          <span className="category-count-badge">
                            {categoryCounts[cat.id] || 0}
                          </span>
                          {isSelected && <Check size={14} color="#2563eb" />}
                        </div>
                      </button>
                    )
                  })}
                  {filteredDropdownCategories.length === 0 && (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '0.82rem' }}>
                      No categories found
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="chip-search-bar">
          <Search size={16} className="chip-search-icon" />
          <input
            type="text"
            placeholder="Search AI tools by name, tag, or desc..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="chip-search-clear"
              onClick={() => setSearchQuery('')}
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <section className="panel" aria-label="AI Tools management">
        <div className="panel-header" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>AI Tools Directory</h2>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
              Manage, edit, and feature curated AI tools on the Home page.
            </p>
          </div>
          <button
            type="button"
            className="dashboard-empty-add-btn"
            style={{ padding: '8px 18px', fontSize: '0.85rem' }}
            onClick={openAddModal}
          >
            <Plus size={16} />
            <span>Add AI Tool</span>
          </button>
        </div>

        {error && <p className="ai-tools-error" role="alert" style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '12px' }}>{error}</p>}

        <div className="list-view">
          {loading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <article key={idx} className="service-card skeleton-service-card">
                <div className="skeleton-preview" />
                <div className="service-card-top" style={{ padding: '14px 16px 0' }}>
                  <div className="skeleton-avatar" />
                  <div className="skeleton-badge" />
                </div>
                <div className="skeleton-body">
                  <div className="skeleton-line skeleton-card-title" />
                  <div className="skeleton-line skeleton-card-desc" />
                  <div className="skeleton-line skeleton-card-desc-short" />
                </div>
                <div className="skeleton-footer">
                  <div className="skeleton-line skeleton-url" />
                </div>
              </article>
            ))
          ) : filteredTools.length === 0 ? (
            <div className="dashboard-empty-container">
              <div className="dashboard-empty-animation">
                <img
                  src="/assets/empty/no-results.svg"
                  alt="No AI tools found"
                  style={{ width: '180px', height: '140px', objectFit: 'contain' }}
                />
              </div>
              <h3 className="dashboard-empty-title">
                {searchQuery || activeCategory !== 'all' ? 'No matching AI tools found' : 'No AI tools found in database'}
              </h3>
              <p className="dashboard-empty-subtitle">
                {searchQuery || activeCategory !== 'all'
                  ? 'Try clearing your search filters or browse other categories.'
                  : 'Add AI tools to organize your workflows, generative AI models, and design tools.'}
              </p>
              <button
                type="button"
                className="dashboard-empty-add-btn"
                onClick={openAddModal}
              >
                <Plus size={16} />
                <span>Add AI Tool</span>
              </button>
            </div>
          ) : (
            paginatedTools.map((tool) => (
              <AIToolCard
                key={tool._id || tool.id || tool.toolId}
                tool={tool}
                onOpen={handleOpenTool}
                onEdit={openEditModal}
                onDelete={handleDeleteClick}
                onToggleEssential={toggleEssential}
              />
            ))
          )}
        </div>

        {filteredTools.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            scrollToTop={false}
          />
        )}
      </section>

      {/* Edit / Add Modal */}
      {(isAddModalOpen || itemToEdit) && (
        <div className="ai-modal-overlay" onClick={() => !isSubmitting && closeFormModal()}>
          <div className="ai-modal-dialog" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="ai-modal-header">
              <div className="ai-modal-header-left">
                <div className="ai-modal-badge">
                  {itemToEdit ? <Edit2 size={20} /> : <Sparkles size={20} />}
                </div>
                <div>
                  <h3 className="ai-modal-title">{itemToEdit ? 'Edit AI Tool' : 'Add New AI Tool'}</h3>
                  <p className="ai-modal-subtitle">
                    {itemToEdit ? 'Update details, tags, and homepage visibility.' : 'Fill in the details below to add a new tool to your collection.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="ai-modal-close-btn"
                onClick={closeFormModal}
                disabled={isSubmitting}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form & Body */}
            <form className="ai-modal-form" onSubmit={handleSubmit}>
              <div className="ai-modal-body">
                <div className="ai-field-group">
                  <label className="ai-field-label">Tool Name *</label>
                  <input
                    type="text"
                    name="name"
                    className="ai-field-input"
                    value={form.name}
                    onChange={updateForm}
                    required
                    placeholder="e.g. Midjourney, Lovable, Claude"
                  />
                </div>

                <div className="ai-field-group">
                  <label className="ai-field-label">Website URL *</label>
                  <input
                    type="url"
                    name="url"
                    className="ai-field-input"
                    value={form.url}
                    onChange={updateForm}
                    required
                    placeholder="https://example.com"
                  />
                </div>

                <div className="ai-modal-grid-2">
                  <div className="ai-field-group">
                    <label className="ai-field-label">Tag / Role *</label>
                    <input
                      type="text"
                      name="tag"
                      className="ai-field-input"
                      value={form.tag}
                      onChange={updateForm}
                      required
                      placeholder="e.g. Graphic AI, UI Design"
                    />
                  </div>
                  <div className="ai-field-group">
                    <label className="ai-field-label">Pricing *</label>
                    <select
                      name="pricing"
                      className="ai-field-select"
                      value={form.pricing}
                      onChange={updateForm}
                      required
                    >
                      <option value="FREEMIUM">FREEMIUM</option>
                      <option value="FREE">FREE</option>
                      <option value="PAID">PAID</option>
                      <option value="FREE + PAID">FREE + PAID</option>
                      <option value="FREE TRIAL">FREE TRIAL</option>
                    </select>
                  </div>
                </div>

                <div className="ai-modal-grid-2">
                  <div className="ai-field-group">
                    <label className="ai-field-label">Category</label>
                    <select
                      name="category"
                      className="ai-field-select"
                      value={form.category}
                      onChange={updateForm}
                    >
                      <option value="ui-web">UI & Web</option>
                      <option value="art-images">Image & Art</option>
                      <option value="copy-llm">Chat & LLM</option>
                      <option value="3d-motion">3D & Motion</option>
                      <option value="code-dev">Dev & Code</option>
                      <option value="color-brand">Color & Brand</option>
                      <option value="workflow">Workflow</option>
                    </select>
                  </div>
                  <div className="ai-field-group">
                    <label className="ai-field-label">Banner Image URL</label>
                    <input
                      type="url"
                      name="bannerUrl"
                      className="ai-field-input"
                      value={form.bannerUrl}
                      onChange={updateForm}
                      placeholder="Optional banner image URL"
                    />
                  </div>
                </div>

                <div className="ai-field-group">
                  <label className="ai-field-label">Description *</label>
                  <textarea
                    name="desc"
                    className="ai-field-textarea"
                    value={form.desc}
                    onChange={updateForm}
                    required
                    placeholder="Describe what this AI tool does and its key features..."
                    rows={3}
                  />
                </div>

                {/* Interactive Feature Cards */}
                <div className="ai-toggle-cards">
                  <label className={`ai-toggle-card ${form.showInEssential ? 'active' : ''}`}>
                    <input
                      type="checkbox"
                      name="showInEssential"
                      checked={form.showInEssential}
                      onChange={updateForm}
                    />
                    <div className="ai-toggle-info">
                      <div className="ai-toggle-title">Feature in Essential AI Tools</div>
                      <div className="ai-toggle-desc">Showcase on homepage Essential section</div>
                    </div>
                  </label>

                  <label className={`ai-toggle-card ${form.isPartner ? 'active' : ''}`}>
                    <input
                      type="checkbox"
                      name="isPartner"
                      checked={form.isPartner}
                      onChange={updateForm}
                    />
                    <div className="ai-toggle-info">
                      <div className="ai-toggle-title">Mark as Partner Tool</div>
                      <div className="ai-toggle-desc">Display partner badge on card</div>
                    </div>
                  </label>
                </div>

                {error && <p className="ai-tools-error" role="alert">{error}</p>}
              </div>

              {/* Sticky Footer */}
              <div className="ai-modal-footer">
                <button
                  type="button"
                  className="ai-btn-cancel"
                  onClick={closeFormModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ai-btn-submit"
                  disabled={isSubmitting || !form.name.trim() || !form.url.trim()}
                >
                  {isSubmitting ? 'Saving...' : itemToEdit ? 'Save Changes' : 'Add Tool'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="delete-modal-backdrop" onClick={() => !isDeleting && setItemToDelete(null)}>
          <div className="delete-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon">
              <Trash2 size={18} color="#ef4444" />
            </div>
            <h3>Delete AI Tool</h3>
            <p>
              Are you sure you want to delete <strong>{itemToDelete.name}</strong>? This action will remove it from the AI Tools collection and Home page.
            </p>
            <div className="delete-modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="delete-btn"
                onClick={confirmDelete}
                disabled={isDeleting}
                autoFocus
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function getDeletedQuickAssets() {
  try {
    const raw = localStorage.getItem('nexio_deleted_quick_assets')
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function addDeletedQuickAsset(id, url) {
  try {
    const list = getDeletedQuickAssets()
    if (id && !list.includes(String(id))) list.push(String(id))
    if (url && !list.includes(String(url))) list.push(String(url))
    localStorage.setItem('nexio_deleted_quick_assets', JSON.stringify(list))
  } catch {
    // Ignore localStorage write error
  }
}

export default function DashboardPage({ onBack, onAddLink, onLogout, onNavigateToEditing }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [previewItem, setPreviewItem] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const sidebarNavRef = useRef(null)
  const mainContentRef = useRef(null)
  const [pillPos, setPillPos] = useState({ top: 0, height: 40, visible: false })
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('All Links')
  const [currentPage, setCurrentPage] = useState(1)
  const [status, setStatus] = useState('')
  const [liveLinks, setLiveLinks] = useState([])
  const [walletTotalCount, setWalletTotalCount] = useState(null)
  const [isLoadingLinks, setIsLoadingLinks] = useState(true)
  const [linksError, setLinksError] = useState('')
  const [quickAssets, setQuickAssets] = useState([])
  const [savePulseId, setSavePulseId] = useState(null)
  const [favoritePulseId, setFavoritePulseId] = useState(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false)
  const [categorySearchQuery, setCategorySearchQuery] = useState('')
  const categoryDropdownRef = useRef(null)
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)
  const notificationRef = useRef(null)
  const [notifications, setNotifications] = useState(() => {
    try {
      const stored = localStorage.getItem('nexio_notifications_log')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  // Close dropdown on click outside
  useEffect(() => {
    const handleNotifClickOutside = (e) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setIsNotificationOpen(false)
      }
    }
    document.addEventListener('mousedown', handleNotifClickOutside)
    return () => document.removeEventListener('mousedown', handleNotifClickOutside)
  }, [])

  // Listen specifically to link saved & link deleted events ONLY
  useEffect(() => {
    const handleNewLinkSaved = (e) => {
      const title = e?.detail?.title || e?.detail?.name || 'New Resource'
      const category = e?.detail?.category || e?.detail?.collection || 'Saved Links'
      const newNotif = {
        id: `saved-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        action: 'saved',
        title: `Link Stored: ${title}`,
        message: `"${title}" has been saved to ${category}.`,
        category,
        time: 'Just now',
        read: false,
        url: e?.detail?.url,
      }
      setNotifications((prev) => {
        const updated = [newNotif, ...prev].slice(0, 50)
        try {
          localStorage.setItem('nexio_notifications_log', JSON.stringify(updated))
        } catch { }
        return updated
      })
    }

    const handleLinkDeleted = (e) => {
      const title = e?.detail?.title || e?.detail?.name || 'Resource'
      const category = e?.detail?.category || e?.detail?.collection || 'Workspace'
      const newNotif = {
        id: `deleted-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        action: 'deleted',
        title: `Link Deleted: ${title}`,
        message: `"${title}" was deleted from ${category}.`,
        category,
        time: 'Just now',
        read: false,
      }
      setNotifications((prev) => {
        const updated = [newNotif, ...prev].slice(0, 50)
        try {
          localStorage.setItem('nexio_notifications_log', JSON.stringify(updated))
        } catch { }
        return updated
      })
    }

    window.addEventListener('nexio_link_saved', handleNewLinkSaved)
    window.addEventListener('nexio_link_deleted', handleLinkDeleted)
    return () => {
      window.removeEventListener('nexio_link_saved', handleNewLinkSaved)
      window.removeEventListener('nexio_link_deleted', handleLinkDeleted)
    }
  }, [])

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length
  }, [notifications])

  const markAllNotificationsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }))
      try {
        localStorage.setItem('nexio_notifications_log', JSON.stringify(updated))
      } catch { }
      return updated
    })
  }

  const clearAllNotifications = () => {
    setNotifications([])
    try {
      localStorage.removeItem('nexio_notifications_log')
    } catch { }
  }

  const markNotificationRead = (id) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      try {
        localStorage.setItem('nexio_notifications_log', JSON.stringify(updated))
      } catch { }
      return updated
    })
  }
  const [searchQuery, setSearchQuery] = useState('')
  const [itemToDelete, setItemToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [itemToEdit, setItemToEdit] = useState(null)
  const [editForm, setEditForm] = useState({ title: '', description: '', url: '', category: '' })
  const [isEditing, setIsEditing] = useState(false)

  const filteredQuickAssets = useMemo(() => {
    let list = quickAssets
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter((item) =>
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.url && item.url.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q))
      )
    }
    return list
  }, [quickAssets, searchQuery])

  const [viewMode, setViewMode] = useState('grid')
  const cardsPerPage = 9

  const isSavedLink = (item) => {
    if (!item) return false
    const col = (item.collection || '').toLowerCase().trim()
    const catList = (item.category || '').toLowerCase().split(',').map(c => c.trim())
    return item.readLater === true ||
      item.saved === true ||
      col === 'inbox' ||
      col === 'saved' ||
      col === 'read later' ||
      catList.includes('saved') ||
      catList.includes('read later')
  }

  const isFavoriteLink = (item) => {
    if (!item) return false
    const isQuickAsset = item.collection === 'Quick Assets' ||
      item.category === 'Quick Assets' ||
      item.category === 'Featured Quick Asset' ||
      item.kind === 'quick-asset' ||
      (item.category && item.category.toLowerCase().includes('quick'))
    return Boolean(item.favorite) && !isQuickAsset
  }

  const loadLiveLinks = async () => {
    try {
      setIsLoadingLinks(true)
      setLinksError('')
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('Unable to fetch links')
      const data = await response.json()
      const deletedList = getDeletedQuickAssets()

      const [aiToolsResult, editingResult] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/ai-tools`).then((result) => result.ok ? result.json() : []),
        fetch(`${API_BASE_URL}/api/editing`).then((result) => result.ok ? result.json() : []),
      ])
      const aiTools = aiToolsResult.status === 'fulfilled' && Array.isArray(aiToolsResult.value)
        ? aiToolsResult.value
        : []
      const editingItems = editingResult.status === 'fulfilled' && Array.isArray(editingResult.value)
        ? editingResult.value
        : []

      let loadedLinks = Array.isArray(data) ? data.map(mapLiveLink) : []

      if (Array.isArray(aiTools) && aiTools.length > 0) {
        const existingUrls = new Set(loadedLinks.map(l => (l.url || '').toLowerCase().replace(/^https?:\/\//i, '').replace(/\/$/, '')))
        const formattedAi = aiTools
          .filter(t => !existingUrls.has((t.url || '').toLowerCase().replace(/^https?:\/\//i, '').replace(/\/$/, '')))
          .map((item, idx) => ({
            id: item._id || item.toolId || `ai-${idx}`,
            title: item.name,
            url: item.url,
            description: item.desc || item.name,
            category: item.tag || (item.category === 'art-images' ? 'AI Image & Video' : 'AI'),
            collection: 'AI Tools',
            meta: [item.tag || 'AI'],
            date: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recently',
            accent: '#a855f7',
            label: (item.name || 'A').charAt(0).toUpperCase(),
            favorite: Boolean(item.showInEssential),
            readLater: false,
            badge: item.pricing || 'FREEMIUM',
            bannerUrl: item.bannerUrl || '',
            logoUrl: '',
            kind: 'ai-tool'
          }))
        loadedLinks = [...loadedLinks, ...formattedAi]
      }

      if (Array.isArray(editingItems) && editingItems.length > 0) {
        const existingUrls = new Set(loadedLinks.map(l => (l.url || '').toLowerCase().replace(/^https?:\/\//i, '').replace(/\/$/, '')))
        const formattedEditing = editingItems
          .filter(e => !existingUrls.has((e.url || '').toLowerCase().replace(/^https?:\/\//i, '').replace(/\/$/, '')))
          .map((item, idx) => ({
            ...mapLiveLink(item, idx),
            id: item.id || item._id || `editing-${idx}`,
            category: item.category || 'Editing',
            collection: item.collection || 'Editing',
          }))
        loadedLinks = [...loadedLinks, ...formattedEditing]
      }

      // Filter out any locally deleted fallback assets (by id / _id / url) before counting
      loadedLinks = loadedLinks.filter(
        (link) =>
          !deletedList.includes(String(link.id)) &&
          !deletedList.includes(String(link._id)) &&
          !deletedList.includes(String(link.url))
      )

      setWalletTotalCount(loadedLinks.length)
      setLiveLinks(loadedLinks)
    } catch (error) {
      setLinksError('Could not load live links from MongoDB.')
      setLiveLinks([])
    } finally {
      setIsLoadingLinks(false)
    }
  }

  const loadQuickAssets = async () => {
    try {
      const response = await fetch(`${API_URL}/quickassets`)
      if (!response.ok) throw new Error('Unable to fetch quick assets')
      const data = await response.json()
      let assets = Array.isArray(data) ? data : []

      // Older deployments expose quick assets through the combined hub endpoint.
      if (assets.length === 0) {
        const fallbackResponse = await fetch(API_URL)
        const fallbackData = await fallbackResponse.json()
        assets = Array.isArray(fallbackData)
          ? fallbackData.filter((item) => (
            item.collection === 'Quick Assets' ||
            item.category === 'Quick Assets' ||
            item.category === 'Featured Quick Asset' ||
            item.kind === 'quick-asset'
          ))
          : []
      }

      setQuickAssets(assets.map(mapLiveLink))
    } catch {
      try {
        const fallbackResponse = await fetch(API_URL)
        const fallbackData = await fallbackResponse.json()
        const assets = Array.isArray(fallbackData)
          ? fallbackData.filter((item) => item.collection === 'Quick Assets' || item.category === 'Quick Assets' || item.category === 'Featured Quick Asset' || item.kind === 'quick-asset')
          : []
        setQuickAssets(assets.map(mapLiveLink))
      } catch {
        setQuickAssets([])
      }
    }
  }

  useEffect(() => {
    loadLiveLinks()
    loadQuickAssets()

    const handleLinksUpdate = () => {
      loadLiveLinks()
      loadQuickAssets()
    }

    const handleStorageChange = (e) => {
      if (!e.key || e.key === 'nexio_deleted_quick_assets') {
        loadLiveLinks()
        loadQuickAssets()
      }
    }

    window.addEventListener('nexio_links_updated', handleLinksUpdate)
    window.addEventListener('nexio_link_saved', handleLinksUpdate)
    window.addEventListener('nexio_quick_assets_updated', handleLinksUpdate)
    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('nexio_links_updated', handleLinksUpdate)
      window.removeEventListener('nexio_link_saved', handleLinksUpdate)
      window.removeEventListener('nexio_quick_assets_updated', handleLinksUpdate)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setCategoryDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const availableCategories = useMemo(() => {
    const cats = new Set(['UI Components'])
    liveLinks.forEach((l) => {
      if (l.category) {
        l.category.split(',').forEach(c => cats.add(c.trim()))
      }
    })
    return ['All', ...Array.from(cats)]
  }, [liveLinks])

  const categoryCounts = useMemo(() => {
    const counts = { All: liveLinks.length }
    liveLinks.forEach((l) => {
      if (l.category) {
        l.category.split(',').forEach((c) => {
          const trimmed = c.trim()
          counts[trimmed] = (counts[trimmed] || 0) + 1
        })
      }
    })
    return counts
  }, [liveLinks])

  const filteredDropdownCategories = useMemo(() => {
    if (!categorySearchQuery.trim()) return availableCategories
    const q = categorySearchQuery.toLowerCase().trim()
    return availableCategories.filter((cat) => cat.toLowerCase().includes(q))
  }, [availableCategories, categorySearchQuery])

  const filteredLinks = useMemo(() => {
    let base = liveLinks

    if (activeNav === 'Favorites') {
      base = base.filter(isFavoriteLink)
    } else if (activeNav === 'Saved') {
      base = base.filter(isSavedLink)
    } else if (activeNav === 'Editing') {
      base = base.filter((item) => {
        if (!item.category) return false
        const c = item.category.toLowerCase()
        return c.includes('editing') || c.includes('research')
      })
    } else if (activeNav === 'AI Image & Video') {
      base = base.filter((item) => {
        if (!item.category && !item.tag) return false
        const c = (item.category || '').toLowerCase()
        const t = (item.tag || '').toLowerCase()
        return c.includes('image') || c.includes('video') || t.includes('image') || t.includes('video')
      })
    } else if (activeNav === 'UI Components') {
      base = base.filter((item) => {
        const c = (item.category || '').toLowerCase()
        const t = (item.tag || '').toLowerCase()
        return c.includes('ui component') || t.includes('ui component')
      })
    }

    if (activeFilter !== 'All') {
      base = base.filter((item) => {
        if (!item.category) return false
        const itemCats = item.category.split(',').map(c => c.trim().toLowerCase())
        return itemCats.includes(activeFilter.toLowerCase())
      })
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      base = base.filter((item) =>
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.url && item.url.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q))
      )
    }

    return base
  }, [activeNav, activeFilter, searchQuery, liveLinks])

  useEffect(() => {
    setCurrentPage(1)
  }, [activeNav, activeFilter, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredLinks.length / cardsPerPage))
  const visibleLinks = filteredLinks.slice(
    (currentPage - 1) * cardsPerPage,
    currentPage * cardsPerPage,
  )
  const isDashboardView = true
  const isQuickAssetsView = activeNav === 'Quick Assets'

  const liveStats = useMemo(() => {
    const savedCount = liveLinks.filter(isSavedLink).length
    const favoriteCount = liveLinks.filter(isFavoriteLink).length
    const totalCount = walletTotalCount ?? liveLinks.length
    const typeCount = new Set(liveLinks.map((item) => item.category).filter(Boolean)).size
    const savedPct = totalCount ? Math.round((savedCount / totalCount) * 100) : 0
    const favPct = totalCount ? Math.round((favoriteCount / totalCount) * 100) : 0

    const liveMeta = [
      {
        value: String(totalCount),
        delta: 'All resources',
        pill: 'Live',
        gradient: 'linear-gradient(145deg, #8b5cf6, #6d28d9)',
        shadowColor: 'rgba(109, 40, 217, 0.28)',
        pillBg: 'rgba(124, 58, 237, 0.10)',
        pillColor: '#6d28d9',
        sparkColor: '#6d28d9',
      },
      {
        value: String(savedCount),
        delta: `${savedPct}% of library`,
        pill: `${savedPct}%`,
        gradient: 'linear-gradient(145deg, #60a5fa, #2563eb)',
        shadowColor: 'rgba(37, 99, 235, 0.28)',
        pillBg: 'rgba(37, 99, 235, 0.10)',
        pillColor: '#2563eb',
        sparkColor: '#2563eb',
      },
      {
        value: String(typeCount),
        delta: 'Active collections',
        pill: 'Active',
        gradient: 'linear-gradient(145deg, #fbbf24, #b45309)',
        shadowColor: 'rgba(180, 83, 9, 0.28)',
        pillBg: 'rgba(217, 119, 6, 0.12)',
        pillColor: '#b45309',
        sparkColor: '#b45309',
      },
      {
        value: String(favoriteCount),
        delta: `${favPct}% starred`,
        pill: `${favPct}%`,
        gradient: 'linear-gradient(145deg, #34d399, #059669)',
        shadowColor: 'rgba(5, 150, 105, 0.28)',
        pillBg: 'rgba(5, 150, 105, 0.10)',
        pillColor: '#059669',
        sparkColor: '#059669',
      },
    ]

    return stats.map((stat, index) => ({
      ...stat,
      ...liveMeta[index],
    }))
  }, [liveLinks, walletTotalCount])

  useLayoutEffect(() => {
    const updatePill = () => {
      const container = sidebarNavRef.current
      if (!container) return
      const activeBtn = container.querySelector('.nav-item.active')
      if (!activeBtn) {
        setPillPos((prev) => ({ ...prev, visible: false }))
        return
      }
      const cRect = container.getBoundingClientRect()
      const aRect = activeBtn.getBoundingClientRect()
      setPillPos({
        top: aRect.top - cRect.top,
        height: aRect.height || 40,
        visible: true,
      })
    }
    const raf = requestAnimationFrame(updatePill)
    window.addEventListener('resize', updatePill)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', updatePill)
    }
  }, [activeNav, sidebarCollapsed, sidebarOpen])

  const categoryBreakdown = useMemo(() => {
    const palette = ['#2563eb', '#7c3aed', '#0d9488', '#ea580c', '#db2777', '#64748b']
    const counts = new Map()
    liveLinks.forEach((item) => {
      const cat = (item.category || 'Uncategorized').trim()
      counts.set(cat, (counts.get(cat) || 0) + 1)
    })
    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])
    const top = sorted.slice(0, 5)
    const restCount = sorted.slice(5).reduce((sum, [, c]) => sum + c, 0)
    if (restCount > 0) top.push(['Other', restCount])
    const total = liveLinks.length || 1
    let offset = 0
    return top.map(([name, count], idx) => {
      const pct = Math.round((count / total) * 100)
      const dash = (count / total) * 251.2
      const item = {
        name,
        count,
        pct,
        color: palette[idx % palette.length],
        dash,
        offset,
      }
      offset += dash
      return item
    })
  }, [liveLinks])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const root = mainContentRef.current
    if (!root) return
    const targets = root.querySelectorAll('.stat-card, .bento-card, .cards-grid > *, .home-grid > *')
    if (!targets.length) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: { amount: 0.28, from: 'start' },
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      )
    }, mainContentRef)
    return () => ctx.revert()
  }, [activeNav, activeFilter, currentPage, isLoadingLinks])

  const handleToggleSaved = async (linkId) => {
    const selectedLink = liveLinks.find((item) => item.id === linkId)
    if (!selectedLink) return

    const isCurrentlySaved = isSavedLink(selectedLink)
    const nextCollection = isCurrentlySaved ? 'All Links' : 'Inbox'
    const nextReadLater = !isCurrentlySaved
    setSavePulseId(linkId)
    window.setTimeout(() => setSavePulseId(null), 450)
    setLiveLinks((current) => current.map((item) => (
      item.id === linkId
        ? { ...item, collection: nextCollection, readLater: nextReadLater }
        : item
    )))

    try {
      const response = await fetch(`${API_URL}/${linkId}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          title: selectedLink.title,
          url: selectedLink.url,
          category: selectedLink.category,
          description: selectedLink.description,
          collection: nextCollection,
          favorite: selectedLink.favorite,
          readLater: nextReadLater,
        }),
      })

      if (!response.ok) throw new Error('Save update failed')
      window.dispatchEvent(new CustomEvent('nexio_links_updated'))
      setStatus(isCurrentlySaved ? `${selectedLink.title} removed from Saved.` : `${selectedLink.title} added to Saved.`)
    } catch {
      setLiveLinks((current) => current.map((item) => (
        item.id === linkId ? { ...item, collection: selectedLink.collection, readLater: selectedLink.readLater } : item
      )))
      setStatus('Could not update Saved in MongoDB.')
    }
  }

  const handleToggleFavorite = async (linkId) => {
    const selectedLink = liveLinks.find((item) => item.id === linkId) || quickAssets.find((item) => item.id === linkId)
    if (!selectedLink) return

    const isQuickAsset = selectedLink.collection === 'Quick Assets' ||
      selectedLink.category === 'Quick Assets' ||
      selectedLink.category === 'Featured Quick Asset' ||
      selectedLink.kind === 'quick-asset' ||
      (selectedLink.category && selectedLink.category.toLowerCase().includes('quick'))

    const nextFavorite = !selectedLink.favorite
    setFavoritePulseId(linkId)
    window.setTimeout(() => setFavoritePulseId(null), 450)
    setLiveLinks((current) => current.map((item) => (
      item.id === linkId ? { ...item, favorite: nextFavorite } : item
    )))
    setQuickAssets((current) => current.map((item) => (
      item.id === linkId ? { ...item, favorite: nextFavorite } : item
    )))

    try {
      const response = await fetch(`${API_URL}/${linkId}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          title: selectedLink.title,
          url: selectedLink.url,
          category: selectedLink.category,
          description: selectedLink.description,
          collection: selectedLink.collection,
          favorite: nextFavorite,
          readLater: selectedLink.readLater,
        }),
      })

      if (!response.ok) throw new Error('Favorite update failed')
      if (isQuickAsset && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('nexio_quick_assets_updated'))
      }
      setStatus(isQuickAsset
        ? (nextFavorite ? `${selectedLink.title} featured on Home Quick Assets.` : `${selectedLink.title} unfeatured from Home Quick Assets.`)
        : (nextFavorite ? `${selectedLink.title} added to Favorites.` : `${selectedLink.title} removed from Favorites.`)
      )
    } catch {
      setLiveLinks((current) => current.map((item) => (
        item.id === linkId ? { ...item, favorite: selectedLink.favorite } : item
      )))
      setQuickAssets((current) => current.map((item) => (
        item.id === linkId ? { ...item, favorite: selectedLink.favorite } : item
      )))
      setStatus(isQuickAsset ? 'Could not update Home page featured state in MongoDB.' : 'Could not update Favorites in MongoDB.')
    }
  }

  const handleOpenService = (url) => {
    const targetUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`
    window.open(targetUrl, '_blank', 'noopener,noreferrer')
  }

  const handleEditService = (item) => {
    setItemToEdit(item)
  }

  const confirmEdit = async (updatedItem) => {
    const item = updatedItem || itemToEdit
    if (!item || !item.title?.trim()) return
    setIsEditing(true)
    try {
      const isQuick = item.collection === 'Quick Assets' || item.category === 'Featured Quick Asset' || (item.category && item.category.toLowerCase().includes('quick'))

      const payload = {
        title: item.title.trim(),
        url: item.url.trim(),
        category: item.category?.trim() || (isQuick ? 'Featured Quick Asset' : 'General'),
        description: (item.description || '').trim(),
        collection: item.collection || (isQuick ? 'Quick Assets' : 'All Links'),
        favorite: Boolean(item.favorite),
        readLater: Boolean(item.readLater),
        badge: item.badge || '',
        logoUrl: item.logoUrl || '',
        bannerUrl: item.bannerUrl || '',
      }

      let savedData = null
      const editId = item.id || item._id
      const isFallbackId = !editId || String(editId).startsWith('ct') || String(editId).startsWith('preset-') || String(editId).startsWith('live-')

      if (!isFallbackId) {
        const response = await fetch(`${API_URL}/${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify(payload),
        })
        if (response.ok) {
          savedData = await response.json()
        }
      }

      if (!savedData && !isFallbackId) {
        const postRes = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify(payload),
        })
        if (postRes.ok) {
          savedData = await postRes.json()
        }
      }

      if (savedData) {
        const mapped = mapLiveLink(savedData)
        setLiveLinks((current) => {
          const exists = current.some((l) => l.id === editId || l.url === payload.url)
          if (exists) {
            return current.map((l) => (l.id === editId || l.url === payload.url ? mapped : l))
          }
          return [mapped, ...current]
        })
        setQuickAssets((current) => {
          const exists = current.some((l) => l.id === editId || l.url === payload.url)
          if (exists) {
            return current.map((l) => (l.id === editId || l.url === payload.url ? mapped : l))
          }
          return isQuick ? [mapped, ...current] : current.filter(l => l.id !== editId && l.url !== payload.url)
        })
      } else {
        setLiveLinks((current) => current.map((link) => (
          (link.id === editId || link.url === item.url) ? {
            ...link,
            title: payload.title,
            description: payload.description,
            url: payload.url,
            category: payload.category,
            collection: payload.collection,
            badge: payload.badge,
            bannerUrl: payload.bannerUrl
          } : link
        )))
        setQuickAssets((current) => current.map((link) => (
          (link.id === editId || link.url === item.url) ? {
            ...link,
            title: payload.title,
            description: payload.description,
            url: payload.url,
            category: payload.category,
            collection: payload.collection,
            badge: payload.badge,
            bannerUrl: payload.bannerUrl
          } : link
        )))
      }

      window.dispatchEvent(new CustomEvent('nexio_quick_assets_updated'))
      window.dispatchEvent(new CustomEvent('nexio_links_updated'))
      if (!editId) {
        window.dispatchEvent(new CustomEvent('nexio_link_saved', {
          detail: {
            title: payload.title || 'Saved Link',
            category: payload.collection || payload.category || 'Workspace',
            url: payload.url,
          }
        }))
      }
      setStatus(isQuick ? 'Quick asset saved successfully.' : 'Link updated successfully.')
    } catch {
      setStatus('Could not update this link.')
    } finally {
      setIsEditing(false)
      setItemToEdit(null)
    }
  }

  const handleDeleteService = (item) => {
    setItemToDelete(item)
  }

  const confirmDelete = async () => {
    if (!itemToDelete) return
    setIsDeleting(true)
    const deleteId = itemToDelete.id || itemToDelete._id
    const deleteUrl = itemToDelete.url
    const isFallbackId = !deleteId || String(deleteId).startsWith('ct') || String(deleteId).startsWith('preset-') || String(deleteId).startsWith('live-')
    try {
      if (!isFallbackId) {
        // Has a real MongoDB ObjectId â€” delete from DB
        const res = await fetch(`${API_URL}/${deleteId}`, {
          method: 'DELETE',
          headers: authHeaders()
        })
        if (!res.ok && res.status !== 404) throw new Error('Delete failed')
      }

      // Track in localStorage so it stays deleted even across refreshes / fallbacks
      addDeletedQuickAsset(deleteId, deleteUrl)

      // Remove from local state immediately regardless
      setLiveLinks((current) => current.filter((link) => {
        if (deleteId && (link.id === deleteId || link._id === deleteId || String(link.id) === String(deleteId))) return false
        if (deleteUrl && link.url === deleteUrl) return false
        return true
      }))

      const deletedTitle = itemToDelete.title || itemToDelete.name || 'Saved Resource'
      const deletedCategory = itemToDelete.collection || itemToDelete.category || 'Workspace'
      window.dispatchEvent(new CustomEvent('nexio_quick_assets_updated'))
      window.dispatchEvent(new CustomEvent('nexio_links_updated'))
      window.dispatchEvent(new CustomEvent('nexio_link_deleted', {
        detail: {
          title: deletedTitle,
          category: deletedCategory,
        }
      }))
      setStatus('Deleted successfully.')
    } catch {
      setStatus('Could not delete this item from MongoDB.')
    } finally {
      setIsDeleting(false)
      setItemToDelete(null)
    }
  }

  // Keyboard navigation for Delete modal (Enter / Delete key to confirm, Escape to cancel)
  useEffect(() => {
    if (!itemToDelete) return

    const handleKeyDown = (e) => {
      if (isDeleting) return
      if (e.key === 'Enter' || e.key === 'Delete') {
        e.preventDefault()
        confirmDelete()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        setItemToDelete(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [itemToDelete, isDeleting])

  // Keyboard navigation for Edit modal (Escape to cancel)
  useEffect(() => {
    if (!itemToEdit) return

    const handleKeyDown = (e) => {
      if (isEditing) return
      if (e.key === 'Escape') {
        e.preventDefault()
        setItemToEdit(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [itemToEdit, isEditing])

  const handleExport = (format) => {
    const date = new Date().toISOString().slice(0, 10)
    const rows = filteredLinks.map((item) => ({
      title: item.title,
      url: item.url,
      category: item.category,
      description: item.description,
    }))

    if (format === 'json') {
      downloadFile(JSON.stringify(rows, null, 2), `nexio-links-${date}.json`, 'application/json')
    } else if (format === 'pdf') {
      downloadFile(createPdf(filteredLinks), `nexio-links-${date}.pdf`, 'application/pdf')
    } else if (format === 'doc') {
      const body = rows.map((item) => `<h2>${item.title}</h2><p>${item.description}</p><p>${item.url}</p>`).join('')
      downloadFile(`<html><body><h1>Nexio Links Export</h1>${body}</body></html>`, `nexio-links-${date}.doc`, 'application/msword')
    } else if (format === 'excel') {
      const headers = ['Title', 'URL', 'Category', 'Description']
      const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
      const csv = [headers, ...rows.map((item) => [item.title, item.url, item.category, item.description])]
        .map((row) => row.map(escapeCell).join(','))
        .join('\n')
      downloadFile(csv, `nexio-links-${date}.xls`, 'application/vnd.ms-excel')
    }

    setStatus(`Exported ${format.toUpperCase()} file.`)
    setExportOpen(false)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,.csv,.pdf'
    input.onchange = async (event) => {
      const file = event.target.files?.[0]
      if (!file) return

      try {
        const links = await parseImportFile(file)
        if (!links.length) {
          setStatus('No valid links found in the file.')
          return
        }

        const response = await fetch(`${API_URL}/import`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ links }),
        })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(result.error || 'Import failed')

        const refreshed = await fetch(API_URL)
        const refreshedLinks = await refreshed.json()
        setLiveLinks(Array.isArray(refreshedLinks) ? refreshedLinks.map(mapLiveLink) : [])
        setStatus('Links imported successfully.')
      } catch (error) {
        setStatus(error.message || 'Import failed. Please use a valid JSON or CSV file.')
      }
    }
    input.click()
  }

  return (
    <>

      <div className="dashboard-shell">
        <div
          className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
          aria-hidden={!sidebarOpen}
        />

        <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <div className="sidebar-panel">
            <div className="sidebar-mobile-header">
              <div className="brand-row" style={{ padding: 0 }}>
                <NexioLogo size={30} showHub={true} variant="light" />
              </div>
              <button
                type="button"
                className="sidebar-close-btn"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            </div>

            <div className="sidebar-head desktop-only">
              <div className="brand-row">
                {sidebarCollapsed ? (
                  <NexioMark size={32} />
                ) : (
                  <NexioLogo size={30} showHub={true} variant="light" />
                )}
              </div>
              <button
                type="button"
                className="sidebar-collapse-btn"
                onClick={() => setSidebarCollapsed((c) => !c)}
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
              </button>
            </div>

            <button
              className="new-link-btn"
              type="button"
              title="Save new link"
              onClick={() => {
                setSidebarOpen(false)
                if (typeof onAddLink === 'function') onAddLink()
              }}
            >
              <Plus size={17} />
              <span>Save new link</span>
            </button>

            <div className="sidebar-nav-groups" ref={sidebarNavRef}>
              <div
                className="sidebar-sliding-pill"
                aria-hidden="true"
                style={{
                  transform: `translateY(${pillPos.top}px)`,
                  height: `${pillPos.height}px`,
                  opacity: pillPos.visible ? 1 : 0,
                }}
              />
              {navGroups.map((group) => (
                <div key={group.title}>
                  <div className="side-section-label">{group.title}</div>
                  <div className="nav-list">
                    {group.items.map(({ label, icon: Icon }) => (
                      <button
                        key={label}
                        type="button"
                        title={sidebarCollapsed ? label : undefined}
                        className={`nav-item ${activeNav === label ? 'active' : ''}`}
                        onClick={() => {
                          setActiveNav(label)
                          setActiveFilter('All')
                          setCurrentPage(1)
                          setSidebarOpen(false)
                        }}
                      >
                        <Icon size={17} />
                        <span className="nav-label">{label}</span>
                        {label === 'All Links' && <span className="counter">{walletTotalCount ?? liveLinks.length}</span>}
                        {label === 'Favorites' && <span className="counter">{liveStats[3]?.value || 0}</span>}
                        {label === 'Saved' && <span className="counter">{liveStats[1]?.value || 0}</span>}
                        {label === 'Editing' && (
                          <span className="counter">
                            {liveLinks.filter(item => item.category && (item.category.toLowerCase().includes('editing') || item.category.toLowerCase().includes('research'))).length}
                          </span>
                        )}
                        {label === 'AI Image & Video' && (
                          <span className="counter">
                            {liveLinks.filter(item => {
                              const c = (item.category || '').toLowerCase()
                              const t = (item.tag || '').toLowerCase()
                              return c.includes('image') || c.includes('video') || t.includes('image') || t.includes('video')
                            }).length}
                          </span>
                        )}
                        {label === 'UI Components' && (
                          <span className="counter">
                            {liveLinks.filter(item => {
                              const c = (item.category || '').toLowerCase()
                              const t = (item.tag || '').toLowerCase()
                              return c.includes('ui component') || t.includes('ui component')
                            }).length}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {onBack && (
              <div className="sidebar-bottom-action">
                {onLogout && (
                  <button
                    type="button"
                    title="Logout"
                    className="back-home-btn logout-btn"
                    onClick={() => {
                      setSidebarOpen(false)
                      if (typeof onLogout === 'function') onLogout()
                    }}
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                )}
                <button
                  type="button"
                  title="Back to home"
                  className="back-home-btn"
                  onClick={() => {
                    setSidebarOpen(false)
                    if (typeof onBack === 'function') onBack()
                  }}
                >
                  <Home size={16} />
                  <span>Back to home</span>
                </button>
              </div>
            )}
          </div>
        </aside>

        <main className="main-content" ref={mainContentRef}>
          <header className="topbar">
            <div className="topbar-main-row">
              <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar menu"
              >
                <Menu size={20} />
              </button>
              <div className="topbar-crumb" aria-label="Current section">
                <span>Workspace</span>
                <span>/</span>
                <strong>{activeNav}</strong>
              </div>
              <button
                type="button"
                className="search-input-wrap"
                onClick={() => setIsSearchModalOpen(true)}
              >
                <Search size={16} />
                <span className="placeholder">Search links, tags, notes...</span>
                <kbd className="search-kbd">Ctrl K</kbd>
              </button>
            </div>

            <div className="top-actions">
              <div className="action-buttons">
                <button className="ghost-btn" type="button" onClick={handleImport}><Upload size={16} /> Import</button>
                <div className="export-menu-wrap">
                  <button className="ghost-btn" type="button" onClick={() => setExportOpen((open) => !open)} aria-expanded={exportOpen}>
                    <Download size={16} /> Export
                  </button>
                  {exportOpen && (
                    <div className="export-menu" role="menu">
                      {[
                        ['json', 'JSON'],
                        ['pdf', 'PDF'],
                        ['doc', 'DOC'],
                        ['excel', 'Excel'],
                      ].map(([format, label]) => (
                        <button key={format} type="button" className="export-option" onClick={() => handleExport(format)}>
                          <FileText size={16} />
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="topbar-divider" />

              {/* Notification Center */}
              <div className="notification-wrap" ref={notificationRef}>
                <button
                  className={`icon-circle-btn ${isNotificationOpen ? 'active' : ''}`}
                  type="button"
                  onClick={() => setIsNotificationOpen((prev) => !prev)}
                  title="Notifications"
                  aria-expanded={isNotificationOpen}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="notification-badge">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {isNotificationOpen && (
                  <div className="notification-dropdown" role="dialog" aria-label="Notifications">
                    <div className="notification-header">
                      <div className="notification-header-title">
                        <h4>Notifications</h4>
                        {unreadCount > 0 && (
                          <span className="notification-count-pill">{unreadCount} new</span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          className="mark-all-read-btn"
                          onClick={markAllNotificationsRead}
                          title="Mark all as read"
                        >
                          <Check size={13} />
                          <span>Mark all read</span>
                        </button>
                      )}
                    </div>

                    <div className="notification-list">
                      {notifications.length === 0 ? (
                        <div className="notification-empty">
                          <div className="notification-empty-icon">
                            <Bell size={20} color="#94a3b8" />
                          </div>
                          <h5>No notifications yet</h5>
                          <p>Notifications will appear here when links are stored or deleted.</p>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`notification-item ${!notif.read ? 'unread' : ''} ${notif.action || 'saved'}`}
                            onClick={() => {
                              markNotificationRead(notif.id)
                              if (notif.url && notif.action !== 'deleted') {
                                const targetUrl = notif.url.startsWith('http') ? notif.url : `https://${notif.url}`
                                window.open(targetUrl, '_blank', 'noopener,noreferrer')
                              }
                            }}
                          >
                            <div className="notif-dot-wrap">
                              <span className={`notif-status-dot ${notif.action === 'deleted' ? 'deleted' : 'saved'} ${!notif.read ? 'active' : ''}`} />
                            </div>
                            <div className="notif-content">
                              <div className="notif-title-row">
                                <span className="notif-title">{notif.title}</span>
                                <span className="notif-time">{notif.time}</span>
                              </div>
                              <p className="notif-message">{notif.message}</p>
                              {notif.url && notif.action !== 'deleted' && (
                                <div className="notif-meta-row">
                                  <span className="notif-open-link">
                                    Open <ArrowUpRight size={11} />
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {notifications.length > 0 && (
                      <div className="notification-footer">
                        <button
                          type="button"
                          className="clear-all-notif-btn"
                          onClick={clearAllNotifications}
                        >
                          Clear all notifications
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="mini-avatar"
                  title="Nexio Workspace"
                  onClick={() => setIsProfileOpen((prev) => !prev)}
                  style={{ cursor: 'pointer', border: 'none' }}
                >
                  N
                </button>
                {isProfileOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: '200px',
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '14px',
                      boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
                      padding: '8px',
                      zIndex: 60,
                    }}
                  >
                    <div style={{ padding: '8px 10px', borderBottom: '1px solid #f1f5f9', marginBottom: '6px' }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>Nexio Workspace</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Admin Account</div>
                    </div>
                    {onBack && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false)
                          onBack()
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: 'transparent',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          color: '#334155',
                          cursor: 'pointer',
                        }}
                      >
                        Back to Home
                      </button>
                    )}
                    {onLogout && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false)
                          onLogout()
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: 'transparent',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          color: '#dc2626',
                          cursor: 'pointer',
                        }}
                      >
                        Logout
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </header>

          {status && (
            <div style={{ margin: '0 0 16px', fontSize: '0.8rem', color: '#1f8f5f', fontWeight: 700 }}>
              {status}
            </div>
          )}

          {activeNav === 'AI Tools' ? <AIToolsManager /> : <>
            <div className="stats-grid">
              {liveStats.map(({ label, value, delta, pill, gradient, shadowColor, pillBg, pillColor, sparkColor, icon: Icon }) => (
                <div className="stat-card" key={label}>
                  <div className="stat-watermark" aria-hidden="true" />
                  <div className="stat-top">
                    <div className="stat-label">{label}</div>
                    <div
                      className="stat-icon"
                      style={{
                        background: gradient,
                        boxShadow: `0 6px 14px ${shadowColor}, inset 0 2px 3px rgba(255,255,255,0.35)`,
                      }}
                    >
                      <Icon size={17} strokeWidth={2.2} color="#ffffff" />
                    </div>
                  </div>
                  <div className="stat-mid">
                    <div className="stat-value">{value}</div>
                    <span className="stat-pill" style={{ background: pillBg, color: pillColor }}>
                      {pill}
                    </span>
                  </div>
                  <div className="stat-bottom">
                    <div className="stat-delta">{delta}</div>
                    <svg className="stat-spark" width="66" height="22" viewBox="0 0 66 22" fill="none" aria-hidden="true">
                      <path
                        d="M2 18 C12 16, 18 14, 26 12 C34 10, 42 11, 50 7 C56 4, 60 3, 64 2"
                        stroke={sparkColor}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              ))}
            </div>

            {activeNav === 'Dashboard' && categoryBreakdown.length > 0 && (
              <section className="bento-overview" aria-label="Workspace analytics">
                <div className="bento-card">
                  <div className="bento-card-head">
                    <h3 className="bento-card-title">Category Distribution</h3>
                    <span className="bento-card-sub">{liveLinks.length} links</span>
                  </div>
                  <div className="bento-donut-layout">
                    <div className="bento-donut-wrap">
                      <svg viewBox="0 0 100 100" width="136" height="136" style={{ transform: 'rotate(-90deg)' }}>
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#f1f5f9"
                          strokeWidth="12"
                        />
                        {categoryBreakdown.map((seg) => (
                          <circle
                            key={seg.name}
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke={seg.color}
                            strokeWidth="12"
                            strokeDasharray={`${seg.dash} 251.2`}
                            strokeDashoffset={-seg.offset}
                            strokeLinecap="butt"
                          />
                        ))}
                      </svg>
                      <div className="bento-donut-center">
                        <span className="bento-donut-total">{liveLinks.length}</span>
                        <span className="bento-donut-label">Total</span>
                      </div>
                    </div>
                    <div className="bento-legend">
                      {categoryBreakdown.map((seg) => (
                        <div className="bento-legend-item" key={seg.name}>
                          <span className="bento-legend-dot" style={{ background: seg.color }} />
                          <span className="bento-legend-name">{seg.name}</span>
                          <span className="bento-legend-count">{seg.count}</span>
                          <span className="bento-legend-val">{seg.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bento-card">
                  <div className="bento-card-head">
                    <div>
                      <h3 className="bento-card-title">Top Collections</h3>
                      <span style={{ fontSize: '0.73rem', color: '#64748b' }}>Click any collection to filter</span>
                    </div>
                    <span className="bento-card-sub" style={{ background: '#f1f5f9', padding: '3px 9px', borderRadius: '999px', fontWeight: 700, color: '#334155' }}>
                      Live breakdown
                    </span>
                  </div>
                  <div className="bento-bar-list">
                    {categoryBreakdown.map((seg, idx) => (
                      <button
                        type="button"
                        className={`bento-bar-row ${activeFilter === seg.name ? 'active' : ''}`}
                        key={seg.name}
                        onClick={() => setActiveFilter(activeFilter === seg.name ? 'All' : seg.name)}
                      >
                        <div className="bento-bar-meta">
                          <span className="bento-bar-name-wrap">
                            <span className="bento-bar-rank">{String(idx + 1).padStart(2, '0')}</span>
                            <span className="bento-bar-dot" style={{ background: seg.color }} />
                            <span className="bento-bar-name">{seg.name}</span>
                          </span>
                          <span className="bento-bar-stats">
                            <span className="bento-bar-count">{seg.count} links</span>
                            <span
                              className="bento-bar-pct"
                              style={{ background: `${seg.color}18`, color: seg.color }}
                            >
                              {seg.pct}%
                            </span>
                          </span>
                        </div>
                        <div className="bento-bar-track">
                          <div
                            className="bento-bar-fill"
                            style={{
                              width: `${Math.max(seg.pct, 4)}%`,
                              background: `linear-gradient(90deg, ${seg.color}, ${seg.color}cc)`,
                            }}
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                  <div
                    style={{
                      marginTop: '12px',
                      paddingTop: '10px',
                      borderTop: '1px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.75rem',
                      color: '#64748b',
                    }}
                  >
                    <span>Showing top {categoryBreakdown.length} collections ({liveLinks.length} total links)</span>
                    {activeFilter !== 'All' && (
                      <button
                        type="button"
                        onClick={() => setActiveFilter('All')}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#2563eb',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        Reset filter
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}


            <div className="chip-row-container">
              <div className="filter-group">
                <button
                  type="button"
                  className={`chip ${activeFilter === 'All' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveFilter('All')
                    setCategoryDropdownOpen(false)
                  }}
                >
                  All
                  <span className="category-count-badge" style={{ marginLeft: '6px' }}>
                    {categoryCounts['All'] || 0}
                  </span>
                </button>

                <div className="filter-dropdown-wrap" ref={categoryDropdownRef}>
                  <button
                    type="button"
                    className={`category-dropdown-btn ${activeFilter !== 'All' ? 'active-filter' : ''}`}
                    onClick={() => setCategoryDropdownOpen((prev) => !prev)}
                    aria-expanded={categoryDropdownOpen}
                  >
                    <Filter size={15} className="category-btn-icon" />
                    <span>
                      {activeFilter === 'All' ? 'Select Category' : activeFilter}
                    </span>
                    {activeFilter !== 'All' && (
                      <>
                        <span className="category-count-badge">
                          {categoryCounts[activeFilter] || 0}
                        </span>
                        <span
                          className="category-clear-btn"
                          onClick={(e) => {
                            e.stopPropagation()
                            setActiveFilter('All')
                            setCategoryDropdownOpen(false)
                          }}
                          title="Reset to All"
                          role="button"
                          tabIndex={0}
                        >
                          <X size={11} />
                        </span>
                      </>
                    )}
                    <ChevronDown
                      size={14}
                      className="category-chevron"
                      style={{
                        transform: categoryDropdownOpen ? 'rotate(180deg)' : 'none',
                        transition: 'transform 0.2s ease',
                        marginLeft: '2px',
                      }}
                    />
                  </button>

                  {categoryDropdownOpen && (
                    <div className="category-dropdown-menu">
                      {availableCategories.length > 5 && (
                        <div className="category-dropdown-search">
                          <Search size={14} color="#94a3b8" />
                          <input
                            type="text"
                            placeholder="Search categories..."
                            value={categorySearchQuery}
                            onChange={(e) => setCategorySearchQuery(e.target.value)}
                            autoFocus
                          />
                          {categorySearchQuery && (
                            <button
                              type="button"
                              className="chip-search-clear"
                              onClick={() => setCategorySearchQuery('')}
                            >
                              <X size={12} />
                            </button>
                          )}
                        </div>
                      )}
                      <div className="category-dropdown-list">
                        {filteredDropdownCategories.map((cat) => {
                          const isSelected = activeFilter === cat
                          return (
                            <button
                              key={cat}
                              type="button"
                              className={`category-item ${isSelected ? 'selected' : ''}`}
                              onClick={() => {
                                setActiveFilter(cat)
                                setCategoryDropdownOpen(false)
                                setCategorySearchQuery('')
                              }}
                            >
                              <span>{cat === 'All' ? 'All Categories' : cat}</span>
                              <div className="category-item-right">
                                <span className="category-count-badge">
                                  {categoryCounts[cat] || 0}
                                </span>
                                {isSelected && <Check size={14} color="#2563eb" />}
                              </div>
                            </button>
                          )
                        })}
                        {filteredDropdownCategories.length === 0 && (
                          <div style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '0.82rem' }}>
                            No categories found
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div className="chip-search-bar">
                  <Search size={16} className="chip-search-icon" />
                  <input
                    type="text"
                    placeholder="Filter by title, URL or tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="chip-search-clear"
                      onClick={() => setSearchQuery('')}
                      title="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="View mode"
                  style={{
                    display: 'inline-flex',
                    background: '#f1f5f9',
                    padding: '3px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '5px 10px',
                      borderRadius: '7px',
                      border: 'none',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: viewMode === 'grid' ? '#ffffff' : 'transparent',
                      color: viewMode === 'grid' ? '#0f172a' : '#64748b',
                      boxShadow: viewMode === 'grid' ? '0 1px 3px rgba(15,23,42,0.08)' : 'none',
                    }}
                  >
                    <LayoutGrid size={13} />
                    Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '5px 10px',
                      borderRadius: '7px',
                      border: 'none',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: viewMode === 'table' ? '#ffffff' : 'transparent',
                      color: viewMode === 'table' ? '#0f172a' : '#64748b',
                      boxShadow: viewMode === 'table' ? '0 1px 3px rgba(15,23,42,0.08)' : 'none',
                    }}
                  >
                    <FileText size={13} />
                    Table
                  </button>
                </div>
              </div>
            </div>

            <section className="panel">
              <div className="list-view">
                {isQuickAssetsView ? (
                  filteredQuickAssets.length === 0 ? (
                    <div className="dashboard-empty-container" style={{ gridColumn: '1 / -1' }}>
                      <div className="dashboard-empty-animation">
                        <img
                          src="/assets/empty/no-results.svg"
                          alt="No quick assets"
                          style={{ width: '180px', height: '140px', objectFit: 'contain' }}
                        />
                      </div>
                      <h3 className="dashboard-empty-title">No quick assets available</h3>
                      <p className="dashboard-empty-subtitle">
                        Add lightweight utilities, plugins, and vector sets to your Quick Assets workspace.
                      </p>
                      <button
                        type="button"
                        className="dashboard-empty-add-btn"
                        onClick={onAddLink}
                      >
                        <Plus size={16} />
                        <span>Add Quick Asset</span>
                      </button>
                    </div>
                  ) : filteredQuickAssets.map((item) => (
                    <DashboardLinkCard
                      key={item.id}
                      item={item}
                      isDashboardView={isDashboardView}
                      onOpen={handleOpenService}
                      onEdit={handleEditService}
                      onDelete={handleDeleteService}
                      onToggleFavorite={handleToggleFavorite}
                      favoritePulseId={favoritePulseId}
                    />
                  ))
                ) : isLoadingLinks ? (
                  Array.from({ length: 8 }).map((_, idx) => (
                    <article key={idx} className="service-card skeleton-service-card">
                      <div className="skeleton-preview" />
                      <div className="service-card-top" style={{ padding: '14px 16px 0' }}>
                        <div className="skeleton-avatar" />
                        <div className="skeleton-badge" />
                      </div>
                      <div className="skeleton-body">
                        <div className="skeleton-line skeleton-card-title" />
                        <div className="skeleton-line skeleton-card-desc" />
                        <div className="skeleton-line skeleton-card-desc-short" />
                        <div className="skeleton-tags">
                          <div className="skeleton-tag" />
                          <div className="skeleton-tag" />
                        </div>
                      </div>
                      <div className="skeleton-footer">
                        <div className="skeleton-line skeleton-url" />
                        <div className="skeleton-action-icons">
                          <div className="skeleton-circle" />
                          <div className="skeleton-circle" />
                        </div>
                      </div>
                    </article>
                  ))
                ) : linksError ? (
                  <div className="service-card empty-state" style={{ gridColumn: '1 / -1', color: '#b45309' }}>
                    {linksError}
                  </div>
                ) : filteredLinks.length === 0 ? (
                  <div className="dashboard-empty-container">
                    <div className="dashboard-empty-animation">
                      <img
                        src={
                          activeNav === 'Favorites'
                            ? '/assets/empty/no-creators.svg'
                            : activeNav === 'Saved'
                              ? '/assets/empty/checklist.svg'
                              : activeNav === 'Read Later'
                                ? '/assets/empty/announcement.svg'
                                : '/assets/empty/no-results.svg'
                        }
                        alt="Empty state"
                        style={{ width: '180px', height: '140px', objectFit: 'contain' }}
                      />
                    </div>
                    <h3 className="dashboard-empty-title">
                      {activeNav === 'Favorites'
                        ? 'No favorite links saved yet'
                        : activeNav === 'Read Later'
                          ? 'No links marked for read later'
                          : activeNav === 'All Links'
                            ? (searchQuery.trim() ? 'No matching links found' : 'No links found yet')
                            : `No ${activeNav.toLowerCase()} links found`}
                    </h3>
                    <p className="dashboard-empty-subtitle">
                      Keep your favorite websites, tools, and research documents organized in your Nexio workspace.
                    </p>
                    <button
                      type="button"
                      className="dashboard-empty-add-btn"
                      onClick={onAddLink}
                    >
                      <Plus size={16} />
                      <span>Add New Link</span>
                    </button>
                  </div>
                ) : viewMode === 'table' ? (
                  <div style={{ gridColumn: '1 / -1', overflowX: 'auto', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc', color: '#475569' }}>
                          <th style={{ padding: '10px 14px', fontWeight: 700 }}>Link</th>
                          <th style={{ padding: '10px 14px', fontWeight: 700 }}>Category</th>
                          <th style={{ padding: '10px 14px', fontWeight: 700 }}>Badge</th>
                          <th style={{ padding: '10px 14px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleLinks.map((item) => (
                          <tr
                            key={item.id || item._id}
                            onClick={() => setPreviewItem(item)}
                            style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
                          >
                            <td style={{ padding: '10px 14px' }}>
                              <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.title}</div>
                              <div style={{ fontSize: '0.74rem', color: '#64748b', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.url}</div>
                            </td>
                            <td style={{ padding: '10px 14px' }}>
                              <span style={{ padding: '2px 8px', borderRadius: '999px', background: '#f1f5f9', color: '#334155', fontSize: '0.72rem', fontWeight: 600 }}>
                                {item.category || 'General'}
                              </span>
                            </td>
                            <td style={{ padding: '10px 14px', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
                              {item.badge || '—'}
                            </td>
                            <td style={{ padding: '10px 14px', textAlign: 'right', whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                style={{ padding: '4px 8px', marginRight: '6px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#ffffff', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Preview
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenService(item)}
                                style={{ padding: '4px 8px', marginRight: '6px', borderRadius: '6px', border: 'none', background: '#0f172a', color: '#ffffff', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Open
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditService(item)}
                                style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#ffffff', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : visibleLinks.map((item) => (
                  <DashboardLinkCard
                    key={item.id || item._id}
                    item={item}
                    isDashboardView={isDashboardView}
                    onOpen={handleOpenService}
                    onEdit={handleEditService}
                    onDelete={handleDeleteService}
                    onToggleFavorite={handleToggleFavorite}
                    favoritePulseId={favoritePulseId}
                  />
                ))}
              </div>

              {filteredLinks.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  scrollToTop={false}
                />
              )}
            </section>
          </>}
        </main>
      </div>

      {itemToDelete && (
        <div className="delete-modal-backdrop" onClick={() => !isDeleting && setItemToDelete(null)}>
          <div className="delete-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon">
              <Trash2 size={18} color="#ef4444" />
            </div>
            <h3>Delete Link</h3>
            <p>Are you sure you want to delete <strong>{itemToDelete.title}</strong>? This action cannot be undone.</p>
            <div className="delete-modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="delete-btn"
                onClick={confirmDelete}
                disabled={isDeleting}
                autoFocus
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <EditLinkModal
        isOpen={Boolean(itemToEdit)}
        item={itemToEdit}
        onClose={() => setItemToEdit(null)}
        onSave={confirmEdit}
        isSubmitting={isEditing}
      />

      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.35)',
            backdropFilter: 'blur(3px)',
            zIndex: 80,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '400px',
              height: '100%',
              background: '#ffffff',
              boxShadow: '-12px 0 32px rgba(15, 23, 42, 0.14)',
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              overflowY: 'auto',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b' }}>
                  Quick Preview
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  style={{ border: '1px solid #e2e8f0', background: '#f8fafc', borderRadius: '8px', padding: '5px', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                >
                  <X size={15} />
                </button>
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>{previewItem.title}</h3>
              <a
                href={previewItem.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '0.8rem', color: '#2563eb', wordBreak: 'break-all', textDecoration: 'none' }}
              >
                {previewItem.url}
              </a>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '14px 0' }}>
                <span style={{ padding: '3px 10px', borderRadius: '999px', background: '#f1f5f9', color: '#334155', fontSize: '0.75rem', fontWeight: 600 }}>
                  {previewItem.category || 'General'}
                </span>
                {previewItem.badge && (
                  <span style={{ padding: '3px 10px', borderRadius: '999px', background: '#fef3c7', color: '#92400e', fontSize: '0.75rem', fontWeight: 700 }}>
                    {previewItem.badge}
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.86rem', lineHeight: 1.6, color: '#475569', margin: 0 }}>
                {previewItem.description || 'No description provided.'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
              <button
                type="button"
                onClick={() => handleOpenService(previewItem)}
                style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', border: 'none', background: '#0f172a', color: '#ffffff', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Open Service
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewItem
                  setPreviewItem(null)
                  handleEditService(target)
                }}
                style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#ffffff', color: '#0f172a', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewItem
                  setPreviewItem(null)
                  handleDeleteService(target)
                }}
                style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Delete
              </button>
            </div>
          </aside>
        </div>
      )}

      <GlobalSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        links={liveLinks}
        onOpenLink={handleOpenService}
      />
    </>
  )
}
