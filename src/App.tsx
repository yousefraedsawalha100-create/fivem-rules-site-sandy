import React, { Component, useState, useEffect, useCallback, useRef, useMemo, type ReactNode } from 'react';
import {
  Gamepad2,
  Shield,
  Users,
  Building2,
  Swords,
  Crown,
  Car,
  Truck,
  FileText,
  AlertTriangle,
  BookOpen,
  Scale,
  Crosshair,
  Plus,
  Save,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  Pencil,
  Trash2,
  Settings as SettingsIcon,
  Monitor,
  MessageCircle,
  ArrowLeft,
  ImageIcon,
  Video,
  LayoutPanelTop,
  Upload,
  RefreshCw,
  Download,
  Search,
  Copy,
  Heart, HeartPulse,
  Skull,
  Activity
} from 'lucide-react';
import {
  supabase,
  type Settings,
  type Category,
  type Rule,
  type Sector,
  type SectorMember,
  type Gang,
  type GangMember,
  type ManagementMember,
  type Rank,
  type ContentBlock,
  type MainTab,
  type Book,
  type BookPage,
  type ConstitutionArticle,
  type ConstitutionChapter,
} from '@/lib/supabase';

const ICON_MAP: Record<string, typeof Shield> = {
  Scale,
  Car,
  Crosshair,
  Truck,
  FileText,
  Shield,
  Users,
  AlertTriangle,
  BookOpen,
  Gamepad2,
  Building2,
  Swords,
  Crown,
};

const PERMISSION_LABELS: Record<string, string> = {
  manage_ranks: 'إدارة الرتب',
  manage_rules: 'إدارة القوائم والقوانين',
  manage_settings: 'إدارة الإعدادات',
};

const RANK_COLORS = ['#6b7280', '#f59e0b', '#f97316', '#ef4444', '#3b82f6', '#8b5cf6', '#10b981', '#ec4899'];

function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] || FileText;
  return <Icon className={className} />;
}

// ============ MODAL ============
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#13131a] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ============ FORM FIELD ============
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
      {hint && <p className="text-xs text-gray-500 mb-2">{hint}</p>}
      {children}
    </div>
  );
}

// ============ MAIN APP ============

const HOMEPAGE_CATEGORIES = [
  { id: 'constitution', name: 'الدستور', desc: 'الدستور والقوانين الأساسية', icon: BookOpen, count: '8 قوانين', img: '/assets/images/card_constitution.png', color: 'text-[#E0B14B]', iconBg: 'bg-[#E0B14B]/20' },
  { id: 'police', name: 'الشرطة', desc: 'القوانين واللوائح الخاصة بالشرطة', icon: Shield, count: '28 قانون', img: '/assets/images/card_police.png', color: 'text-blue-400', iconBg: 'bg-blue-500/20' },
  { id: 'ems', name: 'الإسعاف', desc: 'جميع قوانين قسم الإسعاف', icon: HeartPulse, count: '16 قانون', img: '/assets/images/card_ems.png', color: 'text-red-400', iconBg: 'bg-red-500/20' },
  { id: 'gangs', name: 'العصابات', desc: 'قوانين العصابات والمنظمات', icon: Skull, count: '22 قانون', img: '/assets/images/card_gangs.png', color: 'text-purple-400', iconBg: 'bg-purple-500/20' },
  { id: 'judiciary', name: 'القضاء', desc: 'قوانين المحاكم والقضاء', icon: Scale, count: '12 قانون', img: '/assets/images/card_judiciary.png', color: 'text-amber-400', iconBg: 'bg-amber-500/20' },
  { id: 'management', name: 'الإدارة', desc: 'قوانين الإدارة والقيادة', icon: Crown, count: '14 قانون', img: '/assets/images/card_management.png', color: 'text-indigo-400', iconBg: 'bg-indigo-500/20' },
  { id: 'roleplay', name: 'الرول بلاي', desc: 'قوانين وقواعد لعب الأدوار', icon: Users, count: '15 قانون', img: '/library/roleplay.jpg', color: 'text-emerald-400', iconBg: 'bg-emerald-500/20' },
];

export default function App() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    (async () => {
      const defaultSettings: Settings = {
        id: 1,
        server_name: 'ساندي RP',
        server_description: 'أقوى تجربة رول بلاي عربية',
        server_ip: '82.47.102.145:30120',
        discord_url: '#',
        logo_url: '',
        admin_password: 'admin',
      };

      // 1. Load from localStorage as early fallback/cache
      const cachedSettings = localStorage.getItem('site_settings');
      let initialSettings = defaultSettings;
      if (cachedSettings) {
        try {
          initialSettings = JSON.parse(cachedSettings);
        } catch (e) {
          console.error("Error parsing cached settings:", e);
        }
      }
      setSettings(initialSettings);

      // 2. Fetch from Supabase
      try {
        const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
        if (data) {
          setSettings(data as Settings);
          localStorage.setItem('site_settings', JSON.stringify(data));
        } else if (error) {
          console.warn("Supabase settings fetch error, keeping cached:", error);
        }
      } catch (err) {
        console.error("Error fetching settings from Supabase, keeping cached:", err);
      }
      setLoading(false);
    })();
  }, []);

  function handleLogin() {
    if (settings && password === settings.admin_password) {
      setAuthed(true);
      setShowLogin(false);
      setLoginError('');
      setPassword('');
    } else {
      setLoginError('كلمة المرور غير صحيحة');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-100" dir="rtl">
      <div className="fixed top-4 left-4 z-50">
        {showDashboard && authed ? (
          <button
            onClick={() => { setShowDashboard(false); setAuthed(false); }}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-gray-400 hover:text-white transition-all backdrop-blur-md"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>العودة للموقع</span>
          </button>
        ) : (
          <button
            onClick={() => setShowLogin(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-gray-400 hover:text-white transition-all backdrop-blur-md"
          >
            <SettingsIcon className="w-4 h-4" />
            <span>لوحة التحكم</span>
          </button>
        )}
      </div>

      {showDashboard && authed ? (
        <Dashboard settings={settings!} onUpdateSettings={setSettings} />
      ) : (
        <PublicPage settings={settings!} />
      )}

      {showLogin && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setShowLogin(false)}
        >
          <div
            className="bg-[#13131a] border border-white/10 rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <SettingsIcon className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">دخول لوحة التحكم</h2>
                <p className="text-sm text-gray-400">أدخل كلمة المرور للوصول</p>
              </div>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              placeholder="كلمة المرور"
              className="w-full px-4 py-3 bg-[#0a0a0f] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-colors mb-3"
              autoFocus
            />
            {loginError && <p className="text-red-400 text-sm mb-3">{loginError}</p>}
            <div className="flex gap-3">
              <button
                onClick={handleLogin}
                className="flex-1 px-4 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors"
              >
                دخول
              </button>
              <button
                onClick={() => setShowLogin(false)}
                className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {authed && !showDashboard && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setShowDashboard(true)}
        >
          <div className="bg-[#13131a] border border-white/10 rounded-2xl p-8 max-w-md mx-4 text-center shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-2">تم تسجيل الدخول</h2>
            <p className="text-gray-400 mb-6">هل تريد الدخول إلى لوحة التحكم؟</p>
            <button
              onClick={() => setShowDashboard(true)}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors"
            >
              دخول لوحة التحكم
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ PUBLIC PAGE ============
function PublicPage({ settings }: { settings: Settings }) {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [mainTabs, setMainTabs] = useState<MainTab[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [sectorMembers, setSectorMembers] = useState<SectorMember[]>([]);
  const [gangs, setGangs] = useState<Gang[]>([]);
  const [gangMembers, setGangMembers] = useState<GangMember[]>([]);
  const [management, setManagement] = useState<ManagementMember[]>([]);
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [hoveredRule, setHoveredRule] = useState<string | null>(null);
  const [copiedIp, setCopiedIp] = useState(false);
  const [activeDrawerGroup, setActiveDrawerGroup] = useState<{ id: string; name: string; icon: string; type: 'sector' | 'gang' } | null>(null);
  const [selectedLibraryBookKey, setSelectedLibraryBookKey] = useState<string | null>(null);

  // Book reader states for direct sidebar tabs
  const [bookPages, setBookPages] = useState<BookPage[]>([]);
  const [bookChapters, setBookChapters] = useState<ConstitutionChapter[]>([]);
  const [bookArticles, setBookArticles] = useState<ConstitutionArticle[]>([]);
  const [loadingBook, setLoadingBook] = useState(false);
  const [selectedBookObj, setSelectedBookObj] = useState<Book | null>(null);

  // FAQ accordion state
  const [faqOpen, setFaqOpen] = useState<Record<number, boolean>>({ 0: true });

  // Search states for top command bar
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const results: { label: string; type: string; id: string; categoryId?: string }[] = [];
    
    categories.forEach(c => {
      if (c.name.toLowerCase().includes(q)) results.push({ label: `قسم: ${c.name}`, type: 'category', id: c.id });
    });
    rules.forEach(r => {
      if (r.title.toLowerCase().includes(q) || r.content.toLowerCase().includes(q)) {
        results.push({ label: `قانون: ${r.title}`, type: 'rule', id: r.id, categoryId: r.category_id });
      }
    });
    sectors.forEach(s => {
      if (s.name.toLowerCase().includes(q)) results.push({ label: `قطاع: ${s.name}`, type: 'sector', id: s.id });
    });
    gangs.forEach(g => {
      if (g.name.toLowerCase().includes(q)) results.push({ label: `عصابة: ${g.name}`, type: 'gang', id: g.id });
    });
    
    return results.slice(0, 8);
  }, [searchQuery, categories, rules, sectors, gangs]);

  const handleSuggestionClick = (suggestion: any) => {
    setShowSearchSuggestions(false);
    setSearchQuery('');
    if (suggestion.type === 'category' || suggestion.type === 'rule') {
       setActiveTab('rules');
    } else if (suggestion.type === 'sector' || suggestion.type === 'gang') {
       setActiveTab('categories');
    }
  };

  const fetchData = useCallback(async () => {
    try {
      const [tabsResult, cats, rls, secs, secMems, gngs, gngMems, mgmt, blocks, bookResult] = await Promise.all([
        supabase.from('main_tabs').select('*').eq('is_visible', true).order('sort_order', { ascending: true }),
        supabase.from('categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('rules').select('*').order('sort_order', { ascending: true }),
        supabase.from('sectors').select('*').order('sort_order', { ascending: true }),
        supabase.from('sector_members').select('*').order('sort_order', { ascending: true }),
        supabase.from('gangs').select('*').order('sort_order', { ascending: true }),
        supabase.from('gang_members').select('*').order('sort_order', { ascending: true }),
        supabase.from('management').select('*').order('sort_order', { ascending: true }),
        supabase.from('content_blocks').select('*').order('sort_order', { ascending: true }),
        supabase.from('books').select('*').eq('is_visible', true).order('sort_order', { ascending: true }),
      ]);
      const loadedTabs = (tabsResult.data || []) as MainTab[];
      setMainTabs(loadedTabs);
      setCategories(cats.data || []);
      setRules(rls.data || []);
      setSectors(secs.data || []);
      setSectorMembers(secMems.data || []);
      setGangs(gngs.data || []);
      setGangMembers(gngMems.data || []);
      setManagement(mgmt.data || []);
      setContentBlocks(blocks.data || []);
      
      let bookList = (bookResult.data || []) as Book[];
      if (bookList.length === 0) {
        try {
          const rows = LIBRARY_CATALOG.map((item, index) => ({
            title: item.title,
            description: item.description,
            cover_image_url: item.cover,
            icon: 'BookOpen',
            is_visible: true,
            sort_order: index + 1,
          }));
          const { error } = await supabase.from('books').insert(rows);
          if (!error) {
            const { data: refetched } = await supabase.from('books').select('*').eq('is_visible', true).order('sort_order', { ascending: true });
            if (refetched) {
              bookList = refetched as Book[];
            }
          }
        } catch (err) {
          console.error("Auto-seeding failed:", err);
        }
      }
      setBooks(bookList);

      // Cache all successfully loaded data to localStorage for offline fallback
      try {
        const cache = {
          mainTabs: loadedTabs,
          categories: cats.data || [],
          rules: rls.data || [],
          sectors: secs.data || [],
          sectorMembers: secMems.data || [],
          gangs: gngs.data || [],
          gangMembers: gngMems.data || [],
          management: mgmt.data || [],
          contentBlocks: blocks.data || [],
          books: bookList,
        };
        localStorage.setItem('site_cache', JSON.stringify(cache));
      } catch (cacheErr) {
        console.error("Error saving site cache to localStorage:", cacheErr);
      }

      // Auto-seed constitution pages if constitution book exists but has 0 pages
      const constitutionBook = bookList.find(b => normalizeBookTitle(b.title).includes('دستور'));
      if (constitutionBook) {
        try {
          const { data: pageCountData } = await supabase
            .from('book_pages')
            .select('id')
            .eq('book_id', constitutionBook.id)
            .limit(1);
          
          if (!pageCountData || pageCountData.length === 0) {
            console.log("Constitution book has 0 pages. Auto-seeding pages from local migration sql...");
            const res = await fetch('/seed_constitution.sql');
            if (res.ok) {
              const sqlContent = await res.text();
              const chunks = sqlContent.split(/\(\s*v_book_id\s*,\s*/g);
              const pages = [];
              for (let i = 1; i < chunks.length; i++) {
                const chunk = chunks[i];
                const titleEnd = chunk.indexOf("',");
                if (titleEnd === -1) continue;
                const title = chunk.slice(1, titleEnd);
                
                const contentStart = chunk.indexOf("$$", titleEnd) + 2;
                const contentEnd = chunk.indexOf("$$", contentStart);
                if (contentStart === -1 || contentEnd === -1) continue;
                const content = chunk.slice(contentStart, contentEnd);
                
                const rest = chunk.slice(contentEnd + 2);
                const restMatch = rest.match(/,\s*'([^']*)'\s*,\s*(\d+)\s*,\s*(\d+)/);
                if (restMatch) {
                  const imageUrl = restMatch[1];
                  const pageNumber = parseInt(restMatch[2], 10);
                  const sortOrder = parseInt(restMatch[3], 10);
                  pages.push({
                    book_id: constitutionBook.id,
                    title,
                    content,
                    image_url: imageUrl,
                    page_number: pageNumber,
                    sort_order: sortOrder
                  });
                }
              }
              if (pages.length > 0) {
                const chunkSize = 15;
                for (let i = 0; i < pages.length; i += chunkSize) {
                  const chunk = pages.slice(i, i + chunkSize);
                  await supabase.from('book_pages').insert(chunk);
                }
                console.log("Successfully auto-seeded constitution pages from migration file!");
                // Force reload tab if current is constitution
                fetchData();
              }
            }
          }
        } catch (err) {
          console.error("Auto-seeding constitution pages failed:", err);
        }
      }
    } catch (err) {
      console.warn("fetchData failed (Supabase offline?), loading offline cache:", err);
      const cached = localStorage.getItem('site_cache');
      if (cached) {
        try {
          const cache = JSON.parse(cached);
          if (cache.mainTabs) setMainTabs(cache.mainTabs);
          if (cache.categories) setCategories(cache.categories);
          if (cache.rules) setRules(cache.rules);
          if (cache.sectors) setSectors(cache.sectors);
          if (cache.sectorMembers) setSectorMembers(cache.sectorMembers);
          if (cache.gangs) setGangs(cache.gangs);
          if (cache.gangMembers) setGangMembers(cache.gangMembers);
          if (cache.management) setManagement(cache.management);
          if (cache.contentBlocks) setContentBlocks(cache.contentBlocks);
          if (cache.books) setBooks(cache.books);
        } catch (parseErr) {
          console.error("Failed to parse cached site data:", parseErr);
        }
      }
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Load specific book content when constitution, penalties, or roleplay tabs are selected directly
  useEffect(() => {
    if (activeTab !== 'constitution' && activeTab !== 'penalties' && activeTab !== 'roleplay') {
      setSelectedBookObj(null);
      return;
    }
    
    let active = true;
    (async () => {
      setLoadingBook(true);
      let searchTitle = '';
      if (activeTab === 'constitution') searchTitle = 'دستور';
      else if (activeTab === 'penalties') searchTitle = 'عقوب';
      else if (activeTab === 'roleplay') searchTitle = 'رول بلاي';
      
      let matched = books.find(b => normalizeBookTitle(b.title).includes(normalizeBookTitle(searchTitle)));
      
      if (!matched) {
        if (activeTab === 'roleplay') {
          matched = {
            id: 'virtual-roleplay',
            title: 'قوانين الرول بلاي',
            description: 'القواعد المنظمة للواقعية والتفاعل وسلوك اللاعبين داخل المدينة.',
            cover_image_url: '/library/roleplay.jpg',
            created_at: new Date().toISOString(),
            is_visible: true,
            sort_order: 100,
          } as Book;
        } else if (activeTab === 'constitution') {
          matched = {
            id: 'virtual-constitution',
            title: 'دستور المدينة',
            description: 'الوثيقة القانونية العليا لمدينة ساندي.',
            cover_image_url: '/library/constitution.jpg',
            created_at: new Date().toISOString(),
            is_visible: true,
            sort_order: 10,
          } as Book;
        } else if (activeTab === 'penalties') {
          matched = {
            id: 'virtual-penalties',
            title: 'قانون العقوبات',
            description: 'الجرائم ومدد السجن والغرامات والكفالة والجزاءات.',
            cover_image_url: '/library/penalties.jpg',
            created_at: new Date().toISOString(),
            is_visible: true,
            sort_order: 20,
          } as Book;
        }
      }

      if (!matched) {
        setLoadingBook(false);
        return;
      }
      
      const bookId = matched.id;
      let pageData: BookPage[] = [];
      let chapterData: ConstitutionChapter[] = [];
      let articleData: ConstitutionArticle[] = [];

      try {
        if (bookId !== 'virtual-roleplay' && bookId !== 'virtual-constitution' && bookId !== 'virtual-penalties') {
          const [pagesRes, chaptersRes, articlesRes] = await Promise.all([
            supabase.from('book_pages').select('*').eq('book_id', bookId).order('sort_order', { ascending: true }),
            supabase.from('constitution_chapters').select('*').eq('book_id', bookId).eq('is_visible', true).order('sort_order', { ascending: true }),
            supabase.from('constitution_articles').select('*').eq('book_id', bookId).eq('is_visible', true).order('sort_order', { ascending: true }),
          ]);
          pageData = (pagesRes.data || []) as BookPage[];
          chapterData = (chaptersRes.data || []) as ConstitutionChapter[];
          articleData = (articlesRes.data || []) as ConstitutionArticle[];
        }
      } catch (err) {
        console.warn("Failed to load specific book details from Supabase:", err);
      }
      
      if (active) {
        let finalPages = [...pageData];
        let finalChapters = [...chapterData];
        let finalArticles = [...articleData];

        if (finalPages.length === 0 && finalChapters.length === 0 && finalArticles.length === 0 && (bookId === 'virtual-roleplay' || bookId === 'virtual-constitution' || bookId === 'virtual-penalties')) {
          let searchCategory = '';
          if (activeTab === 'roleplay') searchCategory = 'رول';
          else if (activeTab === 'constitution') searchCategory = 'دستور';
          else if (activeTab === 'penalties') searchCategory = 'عقوب';

          const matchedCategory = categories.find(c => normalizeBookTitle(c.name).includes(normalizeBookTitle(searchCategory)) || c.id === activeTab);
          const catId = matchedCategory ? matchedCategory.id : activeTab;
          const matchedRules = rules.filter(r => r.category_id === catId);

          finalPages = matchedRules.map((r, i) => ({
            id: r.id,
            book_id: bookId,
            title: r.title,
            content: r.content || '',
            image_url: '',
            page_number: i + 1,
            sort_order: i,
            created_at: r.created_at || new Date().toISOString()
          } as BookPage));
        } else if (activeTab === 'roleplay' && bookId === 'virtual-roleplay') {
          const rpCategory = categories.find(c => c.id === 'roleplay' || normalizeBookTitle(c.name).includes('رول'));
          const catId = rpCategory ? rpCategory.id : 'roleplay';
          const rpRules = rules.filter(r => r.category_id === catId);
          
          const roleplayPages = rpRules.map((r, i) => ({
            id: r.id,
            book_id: bookId,
            title: r.title,
            content: r.content || '',
            image_url: '',
            page_number: i + 1,
            sort_order: i,
            created_at: r.created_at || new Date().toISOString()
          } as BookPage));
          
          finalPages = [...finalPages, ...roleplayPages];
        }

        setBookPages(finalPages);
        setBookChapters(finalChapters);
        setBookArticles(finalArticles);
        setSelectedBookObj(matched);
        setLoadingBook(false);
      }
    })();
    return () => { active = false; };
  }, [activeTab, books, rules, categories]);

  const handleCopyIp = () => {
    const ip = settings?.server_ip || '82.47.102.145:30120';
    navigator.clipboard.writeText(ip);
    setCopiedIp(true);
    setTimeout(() => setCopiedIp(false), 2000);
  };

  const SIDEBAR_NAV = [
    { id: 'home', name: 'الرئيسية', icon: LayoutPanelTop },
    { id: 'categories', name: 'الأقسام', icon: Building2 },
    { id: 'rules', name: 'القوانين', icon: FileText },
    { id: 'penalties', name: 'العقوبات', icon: Scale },
    { id: 'constitution', name: 'الدستور', icon: Shield },
    { id: 'jobs', name: 'الوظائف', icon: Users },
    { id: 'leadership', name: 'القيادة', icon: Crown },
    { id: 'wiki', name: 'ويكي المدينة', icon: BookOpen },
    { id: 'updates', name: 'التحديثات', icon: RefreshCw },
  ];

  const tabs = mainTabs;

  
  const fallbackUpdates = [
    { date: '٢ أغسطس ٢٠٢٦', tag: 'جديد', tagClass: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', dept: 'وزارة العدل', text: 'تعديل المادة 4 من دستور المدينة رسمياً.' },
    { date: '٣٠ يوليو ٢٠٢٦', tag: 'تعديل', tagClass: 'bg-blue-500/10 border-blue-500/20 text-blue-400', dept: 'قطاع الشرطة', text: 'تعديل لوائح استخدام القوة في الاعتقالات.' },
    { date: '٢٥ يوليو ٢٠٢٦', tag: 'تعديل', tagClass: 'bg-blue-500/10 border-blue-500/20 text-[#4A8DFF]', dept: 'الإدارة العامة', text: 'إضافة شروط تقديم الشكاوى الرسمية.' },
  ];

  const getTimelineUpdates = () => {
    // Sort rules by created_at desc to find actual live updates
    const liveRules = [...rules]
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
      .slice(0, 4);

    if (liveRules.length > 0) {
      return liveRules.map((rule, idx) => {
        const dateObj = new Date(rule.created_at || Date.now());
        const formattedDate = dateObj.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
        const isNew = idx === 0;
        return {
          date: formattedDate,
          tag: isNew ? 'جديد' : 'تحديث',
          tagClass: isNew ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-blue-500/10 border-blue-500/20 text-blue-400',
          text: rule.title,
          dept: categories.find(c => c.id === rule.category_id)?.name || 'الأنظمة العامة'
        };
      });
    }
    return fallbackUpdates;
  };

  const COMMUNITY_FEATURES = [
    { title: 'العقارات والشركات', desc: 'شراء وتملك العقارات والشركات التجارية الحرة داخل المدينة بشكل واقعي.', icon: Building2 },
    { title: 'معارض السيارات الفاخرة', desc: 'أنظمة قيادة متقدمة واستيراد للسيارات الرياضية الفاخرة وتعديلها بالكامل.', icon: Car },
    { title: 'البنوك والبورصة', desc: 'نظام بنكي متطور متكامل مع تحويلات سريعة وقروض واستثمار ذكي.', icon: LayoutPanelTop },
    { title: 'الفصائل الرسمية', desc: 'انضم لقطاع الشرطة أو الطوارئ الطبية أو القضاء وكن جزءاً من نظام ساندي.', icon: Users },
    { title: 'حرب النفوذ والعصابات', desc: 'أنظمة سيطرة ذكية على المناطق ومستودعات الأسلحة والممنوعات للعصابات.', icon: Swords },
    { title: 'العدالة والمحاكم', desc: 'قوانين دستورية صارمة ومرافعات علنية لضمان حقوقك المدنية.', icon: Scale },
  ];

  const FAQ_ITEMS = [
    { q: 'كيف يمكنني الانضمام إلى قطاع الشرطة؟', a: 'يمكنك التقديم عبر فتح تذكرة (Ticket) في سيرفر الديسكورد وتعبئة النموذج الخاص بالتوظيف، ثم اجتياز المقابلة الصوتية والتدريب الميداني.' },
    { q: 'ما هي عقوبة مخالفة قوانين السطو؟', a: 'تختلف العقوبة حسب حجم السطو (سوبرماركت، محطة، بنك صغير، بنك رئيسي)، وتبدأ من سجن لمدة ٣٠ دقيقة وغرامة ٢٠,٠٠٠$ وتصل إلى سجن ١٢٠ دقيقة وغرامات عالية مع مصادرة الأسلحة.' },
    { q: 'كيف يمكنني شراء سيارة أو عقار؟', a: 'توجه إلى المعرض الرئيسي للسيارات في المدينة، أو تواصل مع الوكلاء العقاريين لشراء العقارات والمنازل المسجلة.' },
    { q: 'هل يسمح بالخروج عن طور رول بلاي (Fail RP)؟', a: 'يمنع تماماً الخروج عن طور الرول بلاي أو استخدام معلومات من خارج اللعبة (Metagaming)، ومخالفة ذلك تعرضك للحظر الفوري من المدينة.' },
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#A0A3AD] flex flex-col md:flex-row relative overflow-x-hidden select-none font-['Tajawal']" dir="rtl">
      
      {/* Dynamic Grid HUD and Neon Backdrops */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="tech-grid-overlay absolute inset-0 opacity-[0.2]" />
        <div className="glow-orb w-[600px] h-[600px] -top-80 -right-80 bg-amber-500/[0.04]" />
        <div className="glow-orb w-[700px] h-[700px] top-1/4 -left-90 bg-blue-500/[0.03]" />
        <div className="glow-orb w-[600px] h-[600px] bottom-0 right-10 bg-red-500/[0.03]" />
      </div>

      {/* MOBILE HUD TOP HEADER */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[#121317]/90 border-b border-[#232428] backdrop-blur-xl px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {settings.logo_url ? (
            <img src={settings.logo_url} alt="Logo" className="w-10 h-10 rounded-xl object-cover border border-white/5" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-amber-500" />
            </div>
          )}
          <span className="font-black text-white text-base tracking-wide bg-gradient-to-l from-white to-zinc-400 bg-clip-text text-transparent">
            {settings.server_name}
          </span>
        </div>
      </div>

      {/* PERSISTENT LUXURIOUS RIGHT SIDEBAR (ROCKSTAR/RIOT LAUNCHER ACCENT) */}
      <aside className="hidden md:flex fixed top-0 bottom-0 right-0 z-30 w-[260px] bg-[#0A0A0F] border-l border-[#232428] flex-col justify-between pt-8 pb-4 px-4 overflow-y-auto">
        <div className="space-y-6">
          <div className="text-center pb-4">
            <div className="inline-block">
              {settings.logo_url ? (
                <img src={settings.logo_url} alt="Logo" className="w-20 h-20 mx-auto object-contain" />
              ) : (
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
                  <Gamepad2 className="w-10 h-10 text-[#E0B14B]" />
                </div>
              )}
            </div>
            <h1 className="text-[11px] mt-1 font-black tracking-widest text-[#E0B14B] uppercase">
              {settings.server_name}
            </h1>
          </div>
          <nav className="space-y-1">
            {SIDEBAR_NAV.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-lg text-[13px] font-bold transition-all duration-300 ${
                    isActive 
                      ? 'border border-[#E0B14B] text-[#E0B14B] bg-[#E0B14B]/10' 
                      : 'border border-transparent text-[#A0A3AD] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
        <div className="space-y-3 pt-6 mt-6 border-t border-[#232428]">
          <div className="p-3 bg-[#111116] border border-[#232428] rounded-xl relative">
            <div className="flex items-center justify-between text-xs mb-3 font-bold">
              <span className="text-zinc-400">حالة السيرفر</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[#2ECC71]">متصل</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#2ECC71]"></span>
              </div>
            </div>
            <div className="text-center text-[#2ECC71] text-[11px] font-mono mb-2">
              {settings.server_ip || '82.47.102.145:30120'}
            </div>
            <button 
              onClick={handleCopyIp}
              className="w-full py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold text-[10px] flex items-center justify-center gap-1.5 transition border border-white/5"
            >
              <Copy className="w-3 h-3" />
              <span>نسخ IP</span>
            </button>
          </div>
          <div className="flex items-center justify-center gap-4 text-zinc-500 pt-2">
            <a href="#" className="hover:text-white transition"><MessageCircle className="w-4 h-4" /></a>
            <a href="#" className="hover:text-white transition"><X className="w-4 h-4" /></a>
            <a href="#" className="hover:text-white transition"><Video className="w-4 h-4" /></a>
            <a href="#" className="hover:text-white transition"><ImageIcon className="w-4 h-4" /></a>
          </div>
        </div>
      </aside>

      {/* DYNAMIC SCROLL CONTAINER */}
      <main className="flex-1 md:mr-[260px] min-h-screen flex flex-col justify-between relative z-10 pt-24 pb-28 md:py-6 px-4 md:px-8 max-w-[1400px] mx-auto overflow-y-auto">
        <div className="max-w-5xl mx-auto w-full">
          
          {/* TOP GLOBAL CONTROLLER BAR & HERO (INTEGRATED) */}
          {activeTab === 'home' && (
            <div className="absolute top-0 left-0 right-0 h-[600px] -z-10 overflow-hidden rounded-b-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.8)] border-b border-[#232428]">
              <div className="absolute inset-0 bg-cover bg-center opacity-100" style={{ backgroundImage: `url('${settings?.hero_bg_url || '/assets/images/hero_bg.png'}')` }} />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F]/60 via-[#0A0A0F]/20 to-[#0A0A0F]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/50 to-transparent" />
            </div>
          )}

          <div className={`flex flex-col md:flex-row gap-4 items-center justify-between mb-8 pb-4 relative z-20 ${activeTab === 'home' ? '' : 'border-b border-[#232428]'}`}>
            {/* Autonomous Global Search */}
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute right-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-zinc-500" />
              <input
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setShowSearchSuggestions(true); }}
                onFocus={() => setShowSearchSuggestions(true)}
                placeholder="ابحث عن قانون، لائحة، أو قسم..."
                className="w-full rounded-xl border border-white/5 bg-black/40 py-2.5 pr-11 pl-4 text-white text-xs outline-none transition-all placeholder:text-zinc-500 focus:border-[#E0B14B]/30 focus:bg-black/60 backdrop-blur-md"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-mono text-zinc-500 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded font-bold">
                ⌘ K
              </span>

              {/* Suggestions Dropdown */}
              {showSearchSuggestions && searchResults.length > 0 && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowSearchSuggestions(false)} />
                  <div className="absolute left-0 right-0 mt-2 bg-[#121317] border border-[#232428] rounded-xl shadow-2xl p-2 z-50 animate-[fadeIn_0.2s_ease-out]">
                    {searchResults.map((suggestion: any, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full text-right px-4.5 py-3 rounded-lg text-xs font-semibold hover:bg-white/5 text-zinc-300 hover:text-white flex items-center justify-between transition"
                      >
                        <span>{suggestion.label}</span>
                        <ArrowLeft className="w-3 h-3 rotate-180 opacity-40" />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Quick connection shortcuts */}
            <div className="flex items-center gap-3">
              <button 
                onClick={handleCopyIp}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs bg-[#E0B14B] text-[#0A0A0F] font-black shadow-[0_0_15px_rgba(224,177,75,0.2)] hover:shadow-[0_0_25px_rgba(224,177,75,0.4)] transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>اتصل بالسيرفر</span>
                <Monitor className="w-3.5 h-3.5" />
              </button>
              
              <button
                onClick={() => {
                  const devPanel = document.getElementById('admin-dashboard-btn');
                  if (devPanel) devPanel.click();
                }}
                className="px-4 py-2.5 rounded-xl border border-white/5 bg-black/40 text-white font-semibold text-xs hover:bg-black/60 transition-all backdrop-blur-md"
              >
                تسجيل الدخول
              </button>
            </div>
          </div>

          {/* MAIN PAGE ROUTER CONTENT */}
          <div className="space-y-12">
            {activeTab === 'home' && (
              <>
                {/* 1. CINEMATIC HERO SECTION */}
                <section className="relative flex flex-col justify-center items-center text-center pt-8 pb-20 z-20 min-h-[400px]">
                  <span className="inline-block text-[11px] font-bold text-[#E0B14B] border border-[#E0B14B]/30 rounded-full px-6 py-2 mb-6 bg-black/40 backdrop-blur-md shadow-lg shadow-black/50">
                    مرحباً بك في مدينة ساندي...
                  </span>
                  <h2 className="text-7xl md:text-8xl font-black text-white tracking-tight mb-4 font-mono drop-shadow-[0_0_25px_rgba(0,0,0,1)]">
                    ساندي <span className="text-[#E0B14B] drop-shadow-[0_0_25px_rgba(224,177,75,0.3)]">RP</span>
                  </h2>
                  <h3 className="text-2xl md:text-3xl font-black text-white mb-4 drop-shadow-[0_4px_10px_rgba(0,0,0,1)]">أقوى تجربة رول بلاي عربية</h3>
                  <p className="text-sm text-zinc-300 font-bold mb-10 tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,1)]">
                    مجتمع متكامل • قوانين عادلة • بيئة واقعية
                  </p>
                  
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6 w-full sm:w-auto">
                    <button 
                      onClick={() => setActiveTab('rules')}
                      className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl text-sm font-bold border border-white/5 bg-black/40 text-white hover:bg-white/5 transition backdrop-blur-md shadow-[0_5px_15px_rgba(0,0,0,0.5)]"
                    >
                      <BookOpen className="w-5 h-5" />
                      <span>القوانين</span>
                    </button>
                    
                    <button 
                      onClick={handleCopyIp}
                      className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-10 py-3.5 rounded-xl text-sm font-black bg-[#E0B14B] hover:bg-[#C9972F] text-[#0A0A0F] transition shadow-[0_5px_20px_rgba(224,177,75,0.3)] hover:shadow-[0_10px_30px_rgba(224,177,75,0.5)] hover:-translate-y-0.5"
                    >
                      <Gamepad2 className="w-5 h-5" />
                      <span>اتصل بالسيرفر</span>
                    </button>

                    <a 
                      href={settings.discord_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl text-sm font-bold border border-white/5 bg-black/40 text-white hover:bg-white/5 transition backdrop-blur-md shadow-[0_5px_15px_rgba(0,0,0,0.5)]"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>دخول الديسكورد</span>
                    </a>
                  </div>
                  
                  <div className="mt-16 animate-bounce">
                    <ChevronDown className="w-6 h-6 text-[#E0B14B]/80 drop-shadow-md" />
                  </div>
                </section>

                {/* 3. SPLIT MAIN COLUMNS SECTION */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                  {/* Updates */}
                  <div className="xl:col-span-4 space-y-2 order-last xl:order-first">
                    <div className="flex items-center justify-between px-1">
                      <button onClick={() => setActiveTab('updates')} className="text-[10px] text-[#E0B14B] font-bold hover:underline">عرض الكل &gt;</button>
                      <h3 className="text-[13px] font-black text-white">آخر التحديثات</h3>
                    </div>
                    <div className="bg-[#111116] border border-[#232428] rounded-xl p-4 space-y-4 shadow-sm">
                      {getTimelineUpdates().slice(0,4).map((upd, idx) => (
                        <div key={idx} className="flex gap-3 text-right pb-4 border-b border-[#232428] last:border-0 last:pb-0">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-end gap-1.5 mb-1.5">
                              <span className="text-[10px] text-zinc-500 font-bold">قسم {upd.dept}</span>
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${upd.tagClass}`}>{upd.tag}</span>
                            </div>
                            <p className="text-[11px] text-white font-bold leading-relaxed">{upd.text}</p>
                          </div>
                          <div className="flex flex-col items-center justify-center w-12 h-12 bg-[#0A0A0F] border border-[#232428] rounded-lg shrink-0">
                            <span className="text-sm font-black text-white leading-none">{upd.date.split(' ')[0]}</span>
                            <span className="text-[9px] text-zinc-500 font-bold leading-none mt-1">{upd.date.split(' ')[1]}</span>
                          </div>
                        </div>
                      ))}
                      <button className="w-full py-2.5 mt-2 rounded-lg bg-[#0A0A0F] border border-[#232428] text-[10px] font-bold text-zinc-400 hover:text-white transition">
                        جميع التحديثات
                      </button>
                    </div>
                  </div>

                                                      {/* Categories */}
                  <div className="xl:col-span-8 space-y-2 order-first xl:order-last">
                    <div className="flex items-center justify-start px-1">
                      <button onClick={() => setActiveTab('categories')} className="text-[10px] text-[#E0B14B] font-bold hover:underline">.. عرض الكل &lt;</button>
                    </div>
                    <div className="flex flex-col gap-3">
                      {HOMEPAGE_CATEGORIES.filter((cat) => cat.id === 'constitution').map((cat) => (
                        <div
                          key={cat.id}
                          onClick={() => setActiveTab('constitution')}
                          className="group relative bg-[#111116] border border-[#E0B14B]/30 rounded-xl cursor-pointer hover:border-[#E0B14B]/70 hover:shadow-[0_0_40px_rgba(224,177,75,0.2)] transition-all duration-300 h-48 md:h-64 flex flex-col justify-end text-center p-6 overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-cover bg-center opacity-100 group-hover:scale-105 transition-transform duration-700" style={{ backgroundImage: `url('${cat.img}')` }} />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent" />
                          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/80" />
                          
                          <div className="relative z-10 flex flex-col items-center">
                            <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 ${cat.iconBg} ${cat.color} shadow-[0_0_20px_rgba(224,177,75,0.3)]`}>
                              <cat.icon className="w-7 h-7 drop-shadow-lg" />
                            </div>
                            <h4 className="text-xl md:text-2xl font-black text-white mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{cat.name}</h4>
                            <p className="text-xs md:text-sm text-zinc-300 mb-3 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] max-w-lg mx-auto">{cat.desc}</p>
                            <span className="inline-block px-4 py-1.5 rounded-full bg-[#E0B14B]/20 border border-[#E0B14B]/30 text-xs text-[#E0B14B] font-bold">{cat.count}</span>
                          </div>
                        </div>
                      ))}

                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                        {HOMEPAGE_CATEGORIES.filter((cat) => cat.id !== 'constitution').map((cat) => (
                          <div
                            key={cat.id}
                            onClick={() => {
                              if (cat.id === 'roleplay') {
                                setActiveTab('roleplay');
                              } else {
                                setSelectedLibraryBookKey(cat.id);
                                setActiveTab('wiki');
                              }
                            }}
                            className="group relative bg-[#111116] border border-[#232428] rounded-xl cursor-pointer hover:border-[#E0B14B]/50 hover:shadow-[0_0_30px_rgba(224,177,75,0.15)] transition-all duration-300 h-64 flex flex-col justify-end text-center p-3 overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-cover bg-center opacity-100 group-hover:scale-105 transition-transform duration-500" style={{ backgroundImage: `url('${cat.img}')` }} />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                            
                            <div className="relative z-10 flex flex-col items-center">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${cat.iconBg} ${cat.color}`}>
                                <cat.icon className="w-5 h-5 drop-shadow-md" />
                              </div>
                              <h4 className="text-[13px] font-black text-white mb-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{cat.name}</h4>
                              <p className="text-[8px] text-zinc-300 mb-2 leading-tight h-[20px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">{cat.desc}</p>
                              <span className="text-[9px] text-zinc-400 font-bold">{cat.count}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* 4. GETTING STARTED GUIDE */}
                <div className="flex flex-col xl:flex-row gap-4 mt-6">
                  <div className="xl:w-2/3 bg-[#111116] border border-[#232428] rounded-xl p-5 flex flex-col xl:flex-row items-center justify-between gap-6 shadow-sm">
                     <h3 className="text-sm font-black text-white whitespace-nowrap">كيف تبدأ في ساندي RP</h3>
                     <div className="flex-1 flex flex-col md:flex-row items-center justify-end gap-3 md:gap-5 w-full xl:w-auto">
                       {[
                         { step: '3', title: 'ادخل المدينة', desc: 'استمتع بتجربة رول بلاي فريدة من نوعها', icon: Gamepad2 },
                         { step: '2', title: 'اقرأ القوانين', desc: 'تأكد من قراءة وفهم جميع القوانين', icon: BookOpen },
                         { step: '1', title: 'انضم للديسكورد', desc: 'انضم إلى مجتمعنا على ديسكورد', icon: MessageCircle },
                       ].map((st, idx) => (
                         <React.Fragment key={idx}>
                           {idx > 0 && <span className="hidden md:block text-[#E0B14B] font-bold text-xl">÷</span>}
                           <div className="flex items-center gap-3">
                             <div className="text-right">
                               <h4 className="font-extrabold text-white text-[11px]">{st.title}</h4>
                               <p className="text-[9px] text-zinc-500 mt-0.5 font-bold">{st.desc}</p>
                             </div>
                             <div className="w-10 h-10 rounded-lg bg-[#0A0A0F] border border-[#232428] flex items-center justify-center shrink-0 relative">
                               <st.icon className="w-4.5 h-4.5 text-zinc-400" />
                               <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#E0B14B] text-[#0A0A0F] text-[10px] font-black rounded flex items-center justify-center shadow-md">{st.step}</div>
                             </div>
                           </div>
                         </React.Fragment>
                       ))}
                     </div>
                  </div>
                  <div className="xl:w-1/3 relative rounded-xl border border-[#232428] overflow-hidden p-5 flex items-center justify-between bg-[#111116] shadow-sm min-h-[90px]">
                    <div className="absolute inset-0 bg-cover bg-center opacity-[0.15]" style={{ backgroundImage: `url('${settings?.map_bg_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=400'}')` }} />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#111116] via-[#111116]/80 to-transparent" />
                    <div className="relative z-10 w-full flex items-center justify-between">
                       <button className="px-5 py-2.5 rounded-lg border border-[#E0B14B] text-[#E0B14B] font-bold text-[10px] hover:bg-[#E0B14B]/10 transition bg-[#0A0A0F]/80">
                         استكشف الخريطة
                       </button>
                       <div className="text-right">
                          <h4 className="text-[13px] font-black text-white">مدينة ساندي</h4>
                          <p className="text-[10px] text-zinc-400 mt-0.5 font-bold">اكتشف مدينة ساندي</p>
                       </div>
                    </div>
                  </div>
                </div>



                {/* 6. COMMUNITY FEATURES GRID */}
                <section className="space-y-6">
                  <div className="border-b border-[#232428] pb-3 text-right">
                    <h3 className="text-lg font-black text-white">ميزات وأنظمة المجتمع المتطورة</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {COMMUNITY_FEATURES.map((feat, idx) => (
                      <div 
                        key={idx} 
                        className="p-5 bg-[#111116] border border-[#232428] rounded-xl text-right relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#E0B14B]/35" />
                        <feat.icon className="w-6 h-6 text-[#E0B14B] mb-3" />
                        <h4 className="font-extrabold text-white text-sm">{feat.title}</h4>
                        <p className="text-xs text-zinc-500 mt-2 leading-relaxed">{feat.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* TAB-2: CATEGORIES DOCK */}
            {activeTab === 'categories' && (
              <>
                <GroupsDisplay groups={sectors} members={sectorMembers} getMemberParent={(m) => m.sector_id} emptyIcon={Building2} emptyText="لا توجد قطاعات بعد" color="blue" onGroupClick={setActiveDrawerGroup} />
                <div className="pt-8">
                  <div className="border-b border-[#232428] pb-3 mb-6">
                    <h3 className="text-lg font-black text-white">العصابات النشطة المعتمدة</h3>
                  </div>
                  <GroupsDisplay groups={gangs} members={gangMembers} getMemberParent={(m) => m.gang_id} emptyIcon={Swords} emptyText="لا توجد عصابات بعد" color="red" onGroupClick={setActiveDrawerGroup} />
                </div>
              </>
            )}

            {/* TAB-3: RULES VIEW */}
            {activeTab === 'rules' && (
              <RulesDisplay
                categories={categories}
                rules={rules}
                hoveredRule={hoveredRule}
                setHoveredRule={setHoveredRule}
              />
            )}

            {/* TAB-4: PENALTIES BOOK READER */}
            {activeTab === 'penalties' && (
              <div className="space-y-4">
                {selectedBookObj ? (
                  <BookReader
                    book={selectedBookObj}
                    pages={bookPages}
                    chapters={bookChapters}
                    articles={bookArticles}
                    loading={loadingBook}
                    onBack={() => setActiveTab('home')}
                  />
                ) : (
                  <div className="text-center py-16 text-zinc-500">جاري تحميل وثيقة العقوبات الرسمية...</div>
                )}
              </div>
            )}

            {/* TAB-5: CONSTITUTION BOOK READER */}
            {activeTab === 'constitution' && (
              <div className="space-y-4">
                {selectedBookObj ? (
                  <BookReader
                    book={selectedBookObj}
                    pages={bookPages}
                    chapters={bookChapters}
                    articles={bookArticles}
                    loading={loadingBook}
                    onBack={() => setActiveTab('home')}
                  />
                ) : (
                  <div className="text-center py-16 text-zinc-500">جاري تحميل دستور مدينة ساندي...</div>
                )}
              </div>
            )}

            {/* TAB-6: ROLEPLAY BOOK READER */}
            {activeTab === 'roleplay' && (
              <div className="space-y-4">
                {selectedBookObj ? (
                  <BookReader
                    book={selectedBookObj}
                    pages={bookPages}
                    chapters={bookChapters}
                    articles={bookArticles}
                    loading={loadingBook}
                    onBack={() => setActiveTab('home')}
                  />
                ) : (
                  <div className="text-center py-16 text-zinc-500">جاري تحميل قوانين الرول بلاي...</div>
                )}
              </div>
            )}

            {/* TAB-6: JOBS / BLOCKS */}
            {activeTab === 'jobs' && (
              <ContentBlocksDisplay blocks={contentBlocks.filter((b) => b.parent_type === 'custom' || b.parent_type === 'sector')} />
            )}

            {/* TAB-7: LEADERSHIP / MANAGEMENT */}
            {activeTab === 'leadership' && (
              <ManagementDisplay management={management} />
            )}

            {/* TAB-8: WIKI / BLOCKS */}
            {activeTab === 'wiki' && (
              <BooksPublicView 
                books={books} 
                rules={rules} 
                categories={categories} 
                selectedKey={selectedLibraryBookKey}
                setSelectedKey={setSelectedLibraryBookKey}
              />
            )}

            {/* TAB-9: LATEST UPDATES TIMELINE */}
            {activeTab === 'updates' && (
              <div className="max-w-2xl mx-auto space-y-6 pt-4 text-right">
                <div className="border-b border-[#232428] pb-3 mb-6">
                  <h3 className="text-lg font-black text-white">سجل التحديثات والإصلاحات البرمجية</h3>
                  <p className="text-xs text-zinc-500 mt-1">تاريخ ومستجدات التعديلات على اللوائح والدستور.</p>
                </div>
                
                <div className="space-y-6">
                  {getTimelineUpdates().map((upd, idx) => (
                    <div key={idx} className="relative pr-8 pb-2 border-r border-[#232428] last:border-r-0">
                      <div className="absolute right-[-4px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#E0B14B] shadow-[0_0_10px_rgba(224,177,75,0.8)]" />
                      <div className="flex items-center gap-2 flex-wrap text-[10px] text-zinc-500 font-bold mb-1">
                        <span>{upd.date}</span>
                        <span>•</span>
                        <span className={`px-2 py-0.5 rounded border ${upd.tagClass}`}>{upd.tag}</span>
                        <span>•</span>
                        <span className="text-[#E0B14B]">{upd.dept}</span>
                      </div>
                      <h4 className="font-extrabold text-white text-base">{upd.text}</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        تم اعتماد هذا التعديل بقرار من الإدارة العليا ويسري العمل بموجبه على جميع القطاعات ذات العلاقة فور تاريخ نشره.
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <footer className="mt-20 border-t border-[#232428] pt-12 pb-6 text-center text-xs space-y-4">
            <div className="flex items-center justify-center gap-6 text-[#A0A3AD] font-bold">
              <a href="#" className="hover:text-white transition">الديسكورد</a>
              <a href="#" className="hover:text-white transition">تيك توك</a>
              <a href="#" className="hover:text-white transition">إنستغرام</a>
              <a href="#" className="hover:text-white transition">يوتيوب</a>
            </div>
            <p className="text-zinc-600 font-semibold">
              سيرفر {settings.server_name || 'ساندي رول بلاي'} © {new Date().getFullYear()} — جميع الحقوق محفوظة لوزارة الداخلية والتشريع
            </p>
          </footer>
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#121317]/95 border-t border-[#232428] backdrop-blur-xl px-2 py-3 flex items-center justify-around">
        {SIDEBAR_NAV.slice(0, 5).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-xl transition-all duration-300 ${
                isActive ? 'text-[#E0B14B] bg-amber-500/5' : 'text-zinc-500'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="text-[9px] font-black">{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Slide-over Detail Drawer */}
      {activeDrawerGroup && (
        <div 
          className="fixed inset-0 z-50 flex items-stretch justify-start bg-black/70 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
          onClick={() => setActiveDrawerGroup(null)}
        >
          <div 
            className="w-full max-w-lg bg-[#121317] border-r border-[#232428] shadow-2xl p-6 md:p-8 flex flex-col justify-between overflow-y-auto animate-slide-over"
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#232428]">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                    activeDrawerGroup.type === 'sector' 
                      ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' 
                      : 'bg-red-500/10 border-red-500/20 text-red-400'
                  }`}>
                    <DynamicIcon name={activeDrawerGroup.icon} className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white">{activeDrawerGroup.name}</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {activeDrawerGroup.type === 'sector' ? 'تفاصيل قطاع رسمي معتمد' : 'تفاصيل عصابة معتمدة'}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveDrawerGroup(null)}
                  className="p-2 hover:bg-white/5 rounded-xl text-zinc-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Members */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-between">
                  <span>أعضاء الكادر الفني</span>
                  <span className="text-[10px] text-amber-500 font-mono">({
                    (activeDrawerGroup.type === 'sector' 
                      ? sectorMembers.filter(m => m.sector_id === activeDrawerGroup.id) 
                      : gangMembers.filter(m => m.gang_id === activeDrawerGroup.id)
                    ).length
                  })</span>
                </h4>
                
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {(activeDrawerGroup.type === 'sector' 
                    ? sectorMembers.filter(m => m.sector_id === activeDrawerGroup.id) 
                    : gangMembers.filter(m => m.gang_id === activeDrawerGroup.id)
                  )
                    .map((member, index) => (
                      <div 
                        key={member.id}
                        className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950/40 border border-[#232428] hover:border-zinc-700/40 transition-all duration-300"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`text-xs font-bold w-6 h-6 rounded-lg flex items-center justify-center ${
                            activeDrawerGroup.type === 'sector' 
                              ? 'bg-blue-500/10 text-blue-400' 
                              : 'bg-red-500/10 text-red-400'
                          }`}>
                            {index + 1}
                          </span>
                          <span className="font-bold text-white text-sm">{member.name}</span>
                        </div>
                        {member.rank_name && (
                          <span className={`text-[9px] font-extrabold px-2.5 py-1 rounded-full border ${
                            activeDrawerGroup.type === 'sector'
                              ? 'bg-blue-500/10 border-blue-500/20 text-blue-300'
                              : 'bg-red-500/10 border-red-500/20 text-red-300'
                          }`}>
                            {member.rank_name}
                          </span>
                        )}
                      </div>
                    ))}`
                  {(activeDrawerGroup.type === 'sector' 
                    ? sectorMembers.filter(m => m.sector_id === activeDrawerGroup.id) 
                    : gangMembers.filter(m => m.gang_id === activeDrawerGroup.id)
                  )
                    .length === 0 && (
                      <div className="text-center py-6 text-zinc-500 text-sm">لا يوجد أعضاء مسجلين حالياً.</div>
                    )}
                </div>
              </div>

              {/* Rules and content blocks */}
              <div className="mt-8 space-y-4">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">لوائح وتعليمات</h4>
                <div className="space-y-4">
                  {contentBlocks
                    .filter((b) => b.parent_type === activeDrawerGroup.type && b.parent_id === activeDrawerGroup.id)
                    .map((block) => (
                      <div key={block.id} className="p-4 rounded-xl bg-zinc-900/30 border border-[#232428] space-y-3">
                        {block.title && <h5 className="font-bold text-white text-sm">{block.title}</h5>}
                        {block.body && <p className="text-zinc-400 text-xs leading-relaxed whitespace-pre-wrap">{block.body}</p>}
                        {block.media_type === 'image' && block.media_url && (
                          <img src={block.media_url} alt="" className="w-full h-auto rounded-lg border border-white/5 max-h-48 object-cover" />
                        )}
                        {block.media_type === 'video' && block.media_url && (
                          <video src={block.media_url} controls className="w-full h-auto rounded-lg border border-white/5" />
                        )}
                      </div>
                    ))}
                  {contentBlocks.filter((b) => b.parent_type === activeDrawerGroup.type && b.parent_id === activeDrawerGroup.id).length === 0 && (
                    <div className="text-zinc-500 text-xs leading-relaxed italic">لا توجد لوائح أو نصوص إضافية مسجلة لهذه المجموعة.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[#232428]">
              <button 
                onClick={() => setActiveDrawerGroup(null)}
                className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-xl text-sm transition-colors border border-[#232428]"
              >
                إغلاق ملف البيانات
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ BOOKS PUBLIC VIEW ==========
type LibraryBookEntry = {
  key: string;
  title: string;
  description: string;
  cover: string;
  featured?: boolean;
  book: Book;
  isPersisted: boolean;
};

const LIBRARY_CATALOG = [
  { key: 'constitution', title: 'الدستور', description: 'الدستور والقوانين الأساسية لمدينة ساندي.', cover: '/assets/images/card_constitution.png', aliases: ['دستور مدينة ساندي', 'الدستور', 'دستور المدينة'], featured: true },
  { key: 'police', title: 'الشرطة', description: 'القوانين واللوائح الخاصة بالشرطة والاعتقالات.', cover: '/assets/images/card_police.png', aliases: ['قوانين الشرطة', 'الشرطة'] },
  { key: 'ems', title: 'الإسعاف', description: 'جميع قوانين قسم الإسعاف والتفاصيل الطبية والصحية.', cover: '/assets/images/card_ems.png', aliases: ['دليل الإسعاف', 'الإسعاف', 'قوانين الاسعاف'] },
  { key: 'gangs', title: 'العصابات', description: 'قوانين العصابات والمنظمات والنزاعات داخل المدينة.', cover: '/assets/images/card_gangs.png', aliases: ['نظام العصابات', 'العصابات'] },
  { key: 'judiciary', title: 'القضاء', description: 'قوانين المحاكم وجلسات القضاء وصلاحيات القضاة والإجراءات.', cover: '/assets/images/card_judiciary.png', aliases: ['القضاء', 'قوانين المحكمة', 'المحكمة'] },
  { key: 'management', title: 'الإدارة', description: 'قوانين اللوائح الإدارية وصلاحيات المسؤولين والإدارة العليا.', cover: '/assets/images/card_management.png', aliases: ['الإدارة', 'نظام الإدارة', 'اللوائح الإدارية'] },
  { key: 'roleplay', title: 'الرول بلاي', description: 'قوانين وقواعد لعب الأدوار والواقعية والتفاعل والتخريب.', cover: '/library/roleplay.jpg', aliases: ['قوانين الرول بلاي', 'الرول بلاي', 'رول بلاي'] },
] as const;

function normalizeBookTitle(value: unknown) {
  return String(value ?? '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ـًٌٍَُِّْ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}


class BookReaderErrorBoundary extends Component<
  { children: ReactNode; onBack: () => void },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error('Book reader crashed:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <h3 className="text-xl font-black text-red-200">حدث خطأ أثناء فتح الكتاب</h3>
          <p className="mt-3 break-words rounded-xl bg-black/20 p-3 font-mono text-sm text-red-100">
            {this.state.error.message || 'خطأ غير معروف'}
          </p>
          <button
            onClick={() => {
              this.setState({ error: null });
              this.props.onBack();
            }}
            className="mt-4 rounded-xl bg-white/10 px-5 py-2.5 font-bold text-white hover:bg-white/15"
          >
            العودة إلى المكتبة
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function BooksPublicView({ 
  books, 
  rules, 
  categories,
  selectedKey: propSelectedKey,
  setSelectedKey: propSetSelectedKey
}: { 
  books: Book[]; 
  rules: Rule[]; 
  categories: Category[];
  selectedKey?: string | null;
  setSelectedKey?: (key: string | null) => void;
}) {
  const [localSelectedKey, setLocalSelectedKey] = useState<string | null>(null);
  
  const selectedKey = propSelectedKey !== undefined ? propSelectedKey : localSelectedKey;
  const setSelectedKey = propSetSelectedKey !== undefined ? propSetSelectedKey : setLocalSelectedKey;

  const [librarySearch, setLibrarySearch] = useState('');
  const [pages, setPages] = useState<BookPage[]>([]);
  const [chapters, setChapters] = useState<ConstitutionChapter[]>([]);
  const [articles, setArticles] = useState<ConstitutionArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const matchedBookIds = new Set<string>();
  const catalogEntries: LibraryBookEntry[] = LIBRARY_CATALOG.map((item, index) => {
    const aliases = item.aliases.map(normalizeBookTitle);
    const actualBook = books.find((candidate) => !matchedBookIds.has(candidate.id) && aliases.includes(normalizeBookTitle(candidate.title)));
    if (actualBook) matchedBookIds.add(actualBook.id);
    const virtualBook: Book = {
      id: `virtual-${item.key}`,
      title: item.title,
      description: item.description,
      cover_image_url: item.cover,
      icon: 'BookOpen',
      is_visible: true,
      sort_order: index,
      created_at: new Date().toISOString(),
    };
    return {
      key: item.key,
      title: item.title,
      description: actualBook?.description || item.description,
      cover: actualBook?.cover_image_url || item.cover,
      featured: 'featured' in item ? Boolean(item.featured) : false,
      book: actualBook || virtualBook,
      isPersisted: Boolean(actualBook),
    };
  });

  const customEntries: LibraryBookEntry[] = books
    .filter((book) => book.is_visible && !matchedBookIds.has(book.id))
    .filter((book) => normalizeBookTitle(book.title) !== normalizeBookTitle('عقوبات الدستور'))
    .filter((book, index, source) => source.findIndex((candidate) => normalizeBookTitle(candidate.title) === normalizeBookTitle(book.title)) === index)
    .map((book) => ({
      key: `custom-${book.id}`,
      title: book.title,
      description: book.description || 'كتاب من مكتبة مدينة ساندي',
      cover: book.cover_image_url || '/library/constitution.jpg',
      book,
      isPersisted: true,
    }));

  const normalizedEntryTitle = (value: string) =>
    value
      .replace(/مدينة ساندي|قانون|قوانين|كتاب|نظام|دليل/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const dedupedEntries = [...catalogEntries, ...customEntries].filter((entry, index, all) => {
    const normalized = normalizedEntryTitle(entry.title);
    return all.findIndex((candidate) => normalizedEntryTitle(candidate.title) === normalized) === index;
  });

  const entries = dedupedEntries;
  const normalizedLibrarySearch = librarySearch.trim().toLowerCase();
  const visibleEntries = normalizedLibrarySearch
    ? entries.filter((entry) =>
        `${entry.title} ${entry.description}`.toLowerCase().includes(normalizedLibrarySearch),
      )
    : entries;

  const selectedEntry = entries.find((entry) => entry.key === selectedKey) || null;

  useEffect(() => {
    if (!selectedEntry) {
      setPages([]);
      setChapters([]);
      setArticles([]);
      setLoading(false);
      return;
    }

    let active = true;
    (async () => {
      setLoading(true);
      setLoadError('');
      
      let pageData: BookPage[] = [];
      let chapterData: ConstitutionChapter[] = [];
      let articleData: ConstitutionArticle[] = [];
      let fetchError = null;

      if (selectedEntry.isPersisted) {
        const bookId = selectedEntry.book.id;
        const [{ data: pD, error: pE }, { data: cD, error: cE }, { data: aD, error: aE }] = await Promise.all([
          supabase.from('book_pages').select('*').eq('book_id', bookId).order('sort_order', { ascending: true }),
          supabase.from('constitution_chapters').select('*').eq('book_id', bookId).eq('is_visible', true).order('sort_order', { ascending: true }),
          supabase.from('constitution_articles').select('*').eq('book_id', bookId).eq('is_visible', true).order('sort_order', { ascending: true }),
        ]);
        if (pD) pageData = pD as BookPage[];
        if (cD) chapterData = cD as ConstitutionChapter[];
        if (aD) articleData = aD as ConstitutionArticle[];
        fetchError = pE || cE || aE;
      }

      if (active) {
        let finalPages = [...pageData];
        let finalChapters = [...chapterData];
        let finalArticles = [...articleData];

        if (finalPages.length === 0 && finalChapters.length === 0 && finalArticles.length === 0) {
          let searchCategory = '';
          const key = selectedEntry.key;
          if (key === 'police') searchCategory = 'شرطة';
          else if (key === 'ems') searchCategory = 'إسعاف';
          else if (key === 'gangs') searchCategory = 'عصابة';
          else if (key === 'judiciary') searchCategory = 'قضاء';
          else if (key === 'management') searchCategory = 'إدارة';
          else if (key === 'roleplay') searchCategory = 'رول';
          else if (key === 'constitution') searchCategory = 'دستور';
          else if (key === 'penalties') searchCategory = 'عقوب';

          const matchedCategory = categories.find(c => 
            normalizeBookTitle(c.name).includes(normalizeBookTitle(searchCategory)) || 
            c.id === key
          );
          
          if (matchedCategory) {
            const matchedRules = rules.filter(r => r.category_id === matchedCategory.id);
            finalPages = matchedRules.map((r, i) => ({
              id: r.id,
              book_id: selectedEntry.book.id,
              title: r.title,
              content: r.content || '',
              image_url: '',
              page_number: i + 1,
              sort_order: i,
              created_at: r.created_at || new Date().toISOString()
            } as BookPage));
          }
        }

        setPages(finalPages);
        setChapters(finalChapters);
        setArticles(finalArticles);
        if (fetchError) {
          setLoadError(fetchError.message || 'تعذر تحميل محتوى الكتاب.');
        }
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [selectedEntry?.book.id, selectedEntry?.isPersisted, rules, categories]);

  if (selectedEntry) {
    return (
      <div className="space-y-6">
        <button 
          onClick={() => setSelectedKey(null)} 
          className="inline-flex items-center gap-2 rounded-xl border border-white/5 bg-zinc-900/60 backdrop-blur-md px-4 py-2.5 text-sm text-zinc-300 transition-all hover:border-amber-500/20 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 rotate-180" />
          العودة إلى المكتبة
        </button>
        {!selectedEntry.isPersisted && pages.length === 0 && (
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3.5 text-sm text-amber-200 shadow-md">
            هذا الكتاب موجود في واجهة المكتبة، لكنه لا يحتوي على محتوى محفوظ بعد. ستتم إضافة محتواه من لوحة التحكم في المرحلة التالية.
          </div>
        )}
        {loadError && (
          <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3.5 text-sm text-red-200">
            تعذر تحميل بعض محتوى الكتاب: {loadError}
          </div>
        )}
        <BookReaderErrorBoundary onBack={() => setSelectedKey(null)}>
          <BookReader
            book={selectedEntry.book}
            pages={pages}
            chapters={chapters}
            articles={articles}
            loading={loading}
            onBack={() => setSelectedKey(null)}
          />
        </BookReaderErrorBoundary>
      </div>
    );
  }

  const featured = visibleEntries.find((entry) => entry.featured) || visibleEntries[0];
  const regular = visibleEntries.filter((entry) => entry.key !== featured?.key);

  const BookCard = ({ entry, large = false }: { entry: LibraryBookEntry; large?: boolean }) => (
    <button
      onClick={() => setSelectedKey(entry.key)}
      className={`group relative overflow-hidden rounded-2xl text-right transition-all duration-500 hover:-translate-y-2 hover:scale-[1.03] ${
        large 
          ? 'mx-auto w-full max-w-[310px] shadow-[0_25px_60px_rgba(0,0,0,0.6)] border border-amber-500/20 hover:border-amber-400/50' 
          : 'w-full max-w-[240px] shadow-[0_20px_45px_rgba(0,0,0,0.5)] border border-white/5 hover:border-amber-500/30'
      }`}
    >
      <div className="absolute right-0 top-0 bottom-0 w-2.5 bg-black/35 z-10 border-l border-white/10" />
      <div className="absolute right-2.5 top-0 bottom-0 w-0.5 bg-white/5 z-10" />

      <div className={`${large ? 'aspect-[5/6.6]' : 'aspect-[5/7]'} relative overflow-hidden`}>
        <img
          src={entry.cover}
          alt={`غلاف ${entry.title}`}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = '/library/constitution.jpg';
          }}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
        
        <div className="absolute inset-x-0 bottom-0 p-5 pr-8">
          <h3 className={`${large ? 'text-2xl' : 'text-lg'} font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]`}>
            {entry.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
            {entry.description}
          </p>
          
          <span className="mt-4 inline-flex translate-y-3 items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 px-4 py-2 text-xs font-bold text-zinc-950 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 shadow-lg">
            <BookOpen className="h-3.5 w-3.5" />
            تصفح الكتاب
          </span>
        </div>
      </div>
    </button>
  );

  return (
    <div className="space-y-12">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 shadow-[0_4px_20px_rgba(245,158,11,0.05)]">
          <BookOpen className="h-8 w-8 text-amber-400" />
        </div>
        <h2 className="text-3xl font-black text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">المكتبة القانونية</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-loose text-zinc-400 font-medium">جميع القوانين والأنظمة والدساتير في كتب رقمية مستقلة. اختر أي كتاب لفتحه وتصفحه.</p>
      </div>

      <div className="mx-auto max-w-xl">
        <div className="relative">
          <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
          <input
            value={librarySearch}
            onChange={(event) => setLibrarySearch(event.target.value)}
            placeholder="ابحث عن كتاب في المكتبة..."
            className="w-full rounded-2xl border border-white/5 bg-zinc-950/40 py-3.5 pr-12 pl-4 text-white outline-none transition-all placeholder:text-zinc-600 focus:border-amber-500/30 focus:bg-zinc-950/60 focus:ring-1 focus:ring-amber-500/20"
          />
        </div>
      </div>

      {visibleEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/5 bg-zinc-900/10 p-12 text-center text-zinc-500">
          لم يتم العثور على كتاب مطابق للبحث.
        </div>
      ) : (
      <div className="space-y-12">
        {featured && (
          <section className="space-y-5">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-16 bg-gradient-to-l from-amber-500/30 to-transparent" />
              <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-400">المرجع الأعلى للحقوق</span>
              <span className="h-px w-16 bg-gradient-to-r from-amber-500/30 to-transparent" />
            </div>
            <div className="flex justify-center">
              <BookCard entry={featured} large />
            </div>
          </section>
        )}

        {regular.length > 0 && (
          <section className="space-y-8 pt-4">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-white/5" />
              <h3 className="text-center text-lg font-bold text-zinc-400">القوانين والأنظمة الرسمية</h3>
              <span className="h-px w-12 bg-white/5" />
            </div>
            <div className="grid grid-cols-1 justify-items-center gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {regular.map((entry) => <BookCard key={entry.key} entry={entry} />)}
            </div>
          </section>
        )}
      </div>
      )}
    </div>
  );
}

function BookReader({
  book,
  pages,
  chapters,
  articles,
  loading,
  onBack,
}: {
  book: Book;
  pages: BookPage[];
  chapters: ConstitutionChapter[];
  articles: ConstitutionArticle[];
  loading: boolean;
  onBack: () => void;
}) {
  const [currentPage, setCurrentPage] = useState(0);
  const [search, setSearch] = useState('');
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    setCurrentPage(0);
    setSearch('');
  }, [book.id]);

  const safeBookId = String(book?.id ?? 'virtual-book');
  const safeBookTitle = String(book?.title ?? 'كتاب');
  const safeBookDescription = String(book?.description ?? '');
  const safeBookCover = String(book?.cover_image_url ?? '');

  const defaultItemLabel = (() => {
    const normalized = normalizeBookTitle(safeBookTitle);
    if (normalized.includes('عقوب')) return 'العقوبة';
    if (normalized.includes('رول بلاي') || normalized.includes('شرطة') || normalized.includes('اسعاف') || normalized.includes('عصابات')) return 'القاعدة';
    if (normalized.includes('ادارة')) return 'البند';
    return 'المادة';
  })();

  const safePages = Array.isArray(pages) ? pages : [];
  const safeChapters = Array.isArray(chapters) ? chapters : [];
  const safeArticles = Array.isArray(articles) ? articles : [];

  const constitutionPages = safeChapters.flatMap((chapter) => {
    const chapterId = String(chapter?.id ?? '');
    const chapterTitle = String(chapter?.title ?? 'قسم بدون عنوان');
    const chapterDescription = String(chapter?.description ?? '');
    const chapterOrder = Number(chapter?.sort_order) || 0;

    const chapterArticles = safeArticles
      .filter((article) => String(article?.chapter_id ?? '') === chapterId && article?.is_visible !== false)
      .sort((a, b) => (Number(a?.sort_order) || 0) - (Number(b?.sort_order) || 0));

    const generatedPages: BookPage[] = [];
    if (chapterDescription.trim()) {
      generatedPages.push({
        id: `chapter-intro-${chapterId}`,
        title: chapterTitle,
        content: chapterDescription,
        image_url: '',
        page_number: 0,
        sort_order: chapterOrder * 100,
        created_at: String(chapter?.created_at ?? new Date().toISOString()),
        book_id: String(book?.id ?? ''),
      } as BookPage);
    }

    const articlesPerPage = 3;
    for (let articleStart = 0; articleStart < chapterArticles.length; articleStart += articlesPerPage) {
      const group = chapterArticles.slice(articleStart, articleStart + articlesPerPage);
      const content = group.map((article, groupIndex) => {
        const title = String(article?.title ?? '').trim();
        const articleNumber = String(article?.article_number ?? articleStart + groupIndex + 1);
        const articleContent = String(article?.content ?? '').trim();
        const alreadyLabeled = /^(المادة|القاعدة|العقوبة|البند|الإجراء|التعليمات?)/.test(title);
        const safeTitle = title || `${defaultItemLabel} ${articleNumber}`;
        const heading = alreadyLabeled ? safeTitle : `${defaultItemLabel} ${articleNumber}: ${safeTitle}`;
        return `${heading}
${articleContent}`.trim();
      }).join('\n\n────────────\n\n');

      generatedPages.push({
        id: `chapter-${chapterId}-${articleStart}`,
        title: articleStart === 0 ? chapterTitle : `${chapterTitle} — تكملة`,
        content,
        image_url: '',
        page_number: 0,
        sort_order: chapterOrder * 100 + articleStart + 1,
        created_at: String(chapter?.created_at ?? new Date().toISOString()),
        book_id: safeBookId,
      } as BookPage);
    }
    return generatedPages;
  });

  const normalizedExplicitPages = safePages.map((page, index) => ({
    ...page,
    id: String(page?.id ?? `page-${index}`),
    title: String(page?.title ?? `صفحة ${index + 1}`),
    content: String(page?.content ?? ''),
    image_url: String(page?.image_url ?? ''),
    page_number: Number(page?.page_number) || index + 1,
    sort_order: Number(page?.sort_order) || index,
    created_at: String(page?.created_at ?? new Date().toISOString()),
    book_id: String(page?.book_id ?? safeBookId),
  })) as BookPage[];

  const coverPage: BookPage = {
    id: `cover-${safeBookId}`,
    title: safeBookTitle,
    content: safeBookDescription,
    image_url: safeBookCover,
    page_number: 0,
    sort_order: -1,
    created_at: String(book?.created_at ?? new Date().toISOString()),
    book_id: safeBookId,
  };
  const displayPages = [coverPage, ...normalizedExplicitPages, ...constitutionPages];
  const safePage = Math.min(currentPage, Math.max(0, displayPages.length - 1));
  const currentPageData = displayPages[safePage] || coverPage;
  const isCover = safePage === 0;
  const isFirstPage = safePage === 0;
  const isLastPage = safePage >= displayPages.length - 1;
  const readingProgress = displayPages.length <= 1
    ? 0
    : Math.round((safePage / (displayPages.length - 1)) * 100);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setCurrentPage((value) => Math.min(displayPages.length - 1, value + 1));
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setCurrentPage((value) => Math.max(0, value - 1));
      }
      if (event.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [displayPages.length, onBack]);

  useEffect(() => {
    if (currentPage !== safePage) setCurrentPage(safePage);
  }, [currentPage, safePage]);

  const searchablePages = displayPages
    .map((page, index) => ({ page, index }))
    .filter(({ page }) => {
      const term = search.trim().toLowerCase();
      if (!term) return true;
      return `${String(page?.title ?? '')} ${String(page?.content ?? '')}`.toLowerCase().includes(term);
    });

  if (loading) {
    return (
      <div className="flex min-h-[540px] items-center justify-center rounded-[2rem] border border-white/5 bg-zinc-950/40">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500/25 border-t-amber-400" />
      </div>
    );
  }

  const renderInnerPage = () => {
    if (isCover) {
      return (
        <div className="relative flex min-h-[520px] flex-col items-center justify-center overflow-hidden px-8 py-12 text-center">
          {book.cover_image_url && (
            <img
              src={safeBookCover}
              alt={safeBookTitle}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.style.display = 'none';
              }}
              className="absolute inset-0 h-full w-full object-cover opacity-20 filter blur-sm"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#fdfbf7]/90 via-[#f9f4e6]/95 to-[#ebdcb9]/98" />
          <div className="relative z-10 flex max-w-xl flex-col items-center px-4">
            <div className="mb-6 rounded-full border border-amber-800/20 bg-amber-800/5 px-4 py-1.5 text-xs font-bold text-amber-900 tracking-wider">
              الوثيقة الرسمية المعتمدة
            </div>
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-700/20 bg-amber-950 text-amber-400 shadow-[0_10px_30px_rgba(139,92,26,0.2)]">
              <Scale className="h-10 w-10 animate-pulse" />
            </div>
            <h3 className="text-3xl font-extrabold text-amber-950 sm:text-4xl leading-tight border-b-2 border-amber-900/10 pb-4 w-full">
              {safeBookTitle}
            </h3>
            <p className="mt-6 text-sm sm:text-base leading-loose text-amber-900/80 font-medium">
              {safeBookDescription || 'لا يوجد وصف للكتاب حالياً.'}
            </p>
            <button
              onClick={() => displayPages.length > 1 && setCurrentPage(1)}
              disabled={displayPages.length <= 1}
              className="mt-10 rounded-full bg-amber-900 hover:bg-amber-950 px-8 py-3.5 text-sm font-bold text-amber-100 shadow-xl transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {displayPages.length > 1 ? 'فتح الكتاب وبدء القراءة' : 'الكتاب فارغ حالياً'}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-[520px] px-6 py-10 text-right sm:px-12 flex flex-col justify-between">
        <div>
          <div className="mb-6 flex items-center justify-between border-b border-amber-900/10 pb-4 text-xs font-bold text-amber-800/60 tracking-wider">
            <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> {safeBookTitle}</span>
            <span>صفحة {safePage + 1} من {displayPages.length}</span>
          </div>
          
          <h3 className="mb-6 text-2xl font-black text-amber-950 tracking-wide book-page-content">{currentPageData.title}</h3>
          
          {currentPageData.image_url && (
            <div className="mb-6 rounded-2xl overflow-hidden shadow-lg border border-amber-900/10">
              <img
                src={currentPageData.image_url}
                alt={currentPageData.title}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.style.display = 'none';
                }}
                className="max-h-[280px] w-full object-cover"
              />
            </div>
          )}
          
          {currentPageData.content ? (
            <div className="whitespace-pre-wrap text-[15px] leading-[2.2] font-medium pr-1 book-page-content">
              {currentPageData.content}
            </div>
          ) : (
            <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-amber-900/10 bg-amber-900/5 text-amber-900/60 font-semibold text-sm">
              هذه الصفحة لا تحتوي على نصوص مضافة بعد.
            </div>
          )}
        </div>
        
        <div className="mt-8 border-t border-amber-900/5 pt-4 text-center text-xs font-bold text-amber-800/40">
          سيرفر {safeBookTitle}
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-[2.5rem] border border-white/5 bg-zinc-950 p-4 sm:p-6 shadow-[0_30px_70px_rgba(0,0,0,0.6)]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/5 bg-zinc-900/45 px-5 py-4 text-zinc-300">
        <div className="flex items-center gap-2.5 font-bold">
          <BookOpen className="h-4.5 w-4.5 text-amber-400 animate-pulse" />
          <span className="text-white text-sm tracking-wide">{safeBookTitle}</span>
        </div>
        <div className="text-xs font-bold text-zinc-400 bg-white/5 px-3 py-1.5 rounded-lg">
          صفحة {safePage + 1} / {displayPages.length}
        </div>
      </div>

      <div
        className="relative overflow-hidden rounded-2xl border border-amber-900/20 bg-[#faf6eb] shadow-[inset_0_0_60px_rgba(139,92,26,0.12)] book-spine"
        onTouchStart={(event) => setTouchStartX(event.touches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          if (touchStartX === null) return;
          const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStartX;
          if (delta > 50 && !isFirstPage) setCurrentPage((value) => value - 1);
          if (delta < -50 && !isLastPage) setCurrentPage((value) => value + 1);
          setTouchStartX(null);
        }}
      >
        <div className="absolute inset-0 opacity-[0.035] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px)', backgroundSize: '100% 24px' }} />
        
        <div className="relative z-10 animate-[fadeIn_0.25s_ease-out]" key={`${book.id}-${safePage}`}>
          {renderInnerPage()}
        </div>
      </div>

      <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex gap-2.5">
          <button 
            onClick={() => setCurrentPage((value) => Math.max(0, value - 1))} 
            disabled={isFirstPage} 
            className="flex-1 sm:flex-initial rounded-xl border border-white/5 bg-zinc-900 text-sm font-bold text-white px-5 py-3 hover:bg-zinc-800 transition disabled:opacity-30 disabled:hover:bg-zinc-900"
          >
            السابق
          </button>
          <button 
            onClick={() => setCurrentPage((value) => Math.min(displayPages.length - 1, value + 1))} 
            disabled={isLastPage} 
            className="flex-1 sm:flex-initial rounded-xl border border-white/5 bg-zinc-900 text-sm font-bold text-white px-5 py-3 hover:bg-zinc-800 transition disabled:opacity-30 disabled:hover:bg-zinc-900"
          >
            التالي
          </button>
        </div>
        
        <div className="relative">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input 
            value={search} 
            onChange={(event) => setSearch(event.target.value)} 
            placeholder="ابحث داخل صفحات هذا الكتاب..." 
            className="w-full rounded-xl border border-white/5 bg-zinc-900/60 px-4 py-3 pr-10 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-amber-500/30 sm:w-72" 
          />
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-white/5 bg-zinc-900/30 p-5">
        <h4 className="mb-4 text-sm font-bold text-white flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          فهرس ومحتويات الكتاب
        </h4>
        <div className="flex flex-wrap gap-2.5 max-h-[140px] overflow-y-auto pr-1">
          {searchablePages.map(({ page, index }) => (
            <button 
              key={`${page.id}-${index}`} 
              onClick={() => setCurrentPage(index)} 
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                index === safePage 
                  ? 'border-amber-500/40 bg-amber-500/20 text-amber-300' 
                  : 'border-white/5 bg-zinc-900/40 text-zinc-400 hover:border-white/10 hover:text-white'
              }`}
            >
              {index === 0 ? 'الغلاف الرئيسي' : page.title || `صفحة ${index + 1}`}
            </button>
          ))}
          {searchablePages.length === 0 && (
            <p className="text-sm font-semibold text-zinc-500 py-2">لا توجد نتائج بحث مطابقة داخل الفهرس.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ============ RULES DISPLAY (public) ============
function RulesDisplay({
  categories,
  rules,
  hoveredRule,
  setHoveredRule,
}: {
  categories: Category[];
  rules: Rule[];
  hoveredRule: string | null;
  setHoveredRule: (id: string | null) => void;
}) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (categories.length > 0 && !activeCat) setActiveCat(categories[0].id);
  }, [categories, activeCat]);

  const filteredRules = rules.filter((r) => {
    const matchesCategory = r.category_id === activeCat;
    const matchesSearch = searchQuery.trim() === '' || 
      `${r.title} ${r.content || ''}`.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getRuleTag = (title: string, content: string) => {
    const t = (title + ' ' + content).toLowerCase();
    if (t.includes('سجن') || t.includes('طرد') || t.includes('عقوب') || t.includes('حظر') || t.includes('غرام')) {
      return { label: 'إجراء عقابي', class: 'bg-red-500/10 border-red-500/20 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.1)]' };
    }
    if (t.includes('شرط') || t.includes('قوانين') || t.includes('نظام') || t.includes('رسمي') || t.includes('بروتوكول')) {
      return { label: 'بروتوكول تنظيمي', class: 'bg-blue-500/10 border-blue-500/20 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.1)]' };
    }
    return { label: 'بند عام', class: 'bg-amber-500/10 border-amber-500/20 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.1)]' };
  };

  if (categories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500 glass-card rounded-2xl border border-white/5">
        <FileText className="w-12 h-12 mb-4 opacity-20" />
        <p className="font-semibold text-lg text-zinc-400">لا توجد قوانين مضافة حالياً</p>
      </div>
    );
  }

  const activeCategoryName = categories.find(c => c.id === activeCat)?.name || 'القوانين';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-stretch justify-between mb-2">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute right-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-zinc-500" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن قانون أو بند معين..."
            className="w-full rounded-xl border border-white/5 bg-zinc-950/40 py-3 pr-11 pl-4 text-white text-sm outline-none transition-all placeholder:text-zinc-600 focus:border-amber-500/30 focus:bg-zinc-950/60 focus:ring-1 focus:ring-amber-500/20"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs px-2 py-1 bg-white/5 hover:bg-white/10 rounded-md"
            >
              مسح
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-400 font-semibold bg-white/[0.02] border border-white/5 px-4 py-2 rounded-xl">
          <span>القسم المحدد: </span>
          <span className="font-bold text-amber-400">{activeCategoryName}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">أقسام القوانين</h2>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {categories.map((cat) => {
              const isActive = activeCat === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => { setActiveCat(cat.id); setSearchQuery(''); }}
                  className={`w-full flex items-center justify-between text-right px-4 py-3.5 rounded-xl border transition-all duration-300 ${
                    isActive
                      ? 'bg-amber-500/10 border-amber-500/30 text-white shadow-[inset_0_0_12px_rgba(245,158,11,0.05)]'
                      : 'bg-zinc-900/20 border-white/5 text-zinc-400 hover:text-white hover:border-white/10 hover:bg-zinc-900/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-amber-500/20 text-amber-400' : 'bg-white/5 text-zinc-400'
                    }`}>
                      <DynamicIcon name={cat.icon} className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-sm">{cat.name}</span>
                  </div>
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">
            بنود القسم المنظم ({filteredRules.length})
          </h2>
          <div className="space-y-3">
            {filteredRules.map((rule, i) => {
              const isHovered = hoveredRule === rule.id;
              return (
                <div
                  key={rule.id}
                  onMouseEnter={() => setHoveredRule(rule.id)}
                  onMouseLeave={() => setHoveredRule(null)}
                  className="group relative w-full text-right flex gap-4 p-5 rounded-xl border transition-all duration-300 overflow-hidden bg-zinc-950/45 border-white/5 hover:border-amber-500/30 hover:-translate-x-1 shadow-lg shimmer-hover"
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  {/* Tech Corner Brackets */}
                  <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-white/10 group-hover:border-amber-500/40 transition-all duration-300" />
                  <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-white/10 group-hover:border-amber-500/40 transition-all duration-300" />
                  <div className="shimmer-line" />

                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ${
                    isHovered ? 'bg-amber-500/20 border border-amber-500/30' : 'bg-white/5 border border-white/10 group-hover:border-white/20'
                  }`}>
                    <FileText className={`w-5 h-5 transition-colors duration-300 ${isHovered ? 'text-amber-400' : 'text-zinc-400 group-hover:text-white'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4 mb-2.5 flex-wrap">
                      <h4 className="font-bold text-white text-base transition-colors duration-300 group-hover:text-amber-400">
                        {rule.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono text-zinc-500 bg-white/5 px-2 py-0.5 rounded border border-white/5 tracking-wider font-bold">
                          #RL-{(i + 1).toString().padStart(3, '0')}
                        </span>
                        {(() => {
                          const tag = getRuleTag(rule.title, rule.content || '');
                          return (
                            <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded border ${tag.class}`}>
                              {tag.label}
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                    {rule.content && (
                      <p className="text-zinc-400 text-sm leading-relaxed whitespace-pre-wrap">{rule.content}</p>
                    )}
                  </div>
                </div>
              );
            })}
            
            {filteredRules.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-zinc-500 bg-zinc-900/10 border border-dashed border-white/5 rounded-2xl">
                <Search className="w-10 h-10 mb-3 opacity-20" />
                <p className="text-sm font-semibold text-zinc-400">لا توجد نتائج مطابقة للبحث</p>
                <button 
                  onClick={() => setSearchQuery('')}
                  className="mt-3 text-xs text-amber-500 hover:text-amber-400 underline font-bold"
                >
                  إعادة تعيين البحث
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ GROUPS DISPLAY (sectors/gangs public) ============
function GroupsDisplay<T extends { id: string; name: string; icon: string; sort_order: number }>({
  groups,
  members,
  getMemberParent,
  emptyIcon: EmptyIcon,
  emptyText,
  color,
  onGroupClick,
}: {
  groups: T[];
  members: { id: string; name: string; rank_name: string; sort_order: number; sector_id?: string; gang_id?: string }[];
  getMemberParent: (m: { sector_id?: string; gang_id?: string }) => string | undefined;
  emptyIcon: typeof Shield;
  emptyText: string;
  color: 'blue' | 'red';
  onGroupClick: (group: { id: string; name: string; icon: string; type: 'sector' | 'gang' }) => void;
}) {
  const colorMap = {
    blue: { 
      bg: 'bg-blue-500/10', 
      border: 'border-blue-500/15 hover:border-blue-500/40', 
      text: 'text-blue-400', 
      glow: 'hover:shadow-[0_0_30px_rgba(14,165,233,0.12)]',
      accent: 'bg-blue-500',
      tag: 'فصيل قطاع رسمي'
    },
    red: { 
      bg: 'bg-red-500/10', 
      border: 'border-red-500/15 hover:border-red-500/40', 
      text: 'text-red-400', 
      glow: 'hover:shadow-[0_0_30px_rgba(244,63,94,0.12)]',
      accent: 'bg-red-500',
      tag: 'عصابة معتمدة'
    },
  };
  const c = colorMap[color];

  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500 glass-card border border-white/5 rounded-2xl">
        <EmptyIcon className="w-12 h-12 mb-4 opacity-20" />
        <p className="font-semibold text-lg text-zinc-400">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {groups.map((group, i) => {
        const groupMembers = members.filter((m) => getMemberParent(m) === group.id);
        const capacityPct = Math.min(100, Math.max(10, (groupMembers.length / 15) * 100));
        return (
          <button
            key={group.id}
            onClick={() => onGroupClick({ id: group.id, name: group.name, icon: group.icon, type: color === 'blue' ? 'sector' : 'gang' })}
            className={`group relative overflow-hidden bg-zinc-950/45 rounded-xl p-6 text-right transition-all duration-300 hover:-translate-y-1 shadow-lg border border-white/5 ${c.border} ${c.glow} animate-[fadeIn_0.4s_ease-out] shimmer-hover carbon-stripes`}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            {/* Tech Corners */}
            <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-white/10 group-hover:border-amber-500/40 transition-all duration-300" />
            <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-white/10 group-hover:border-amber-500/40 transition-all duration-300" />
            <div className="shimmer-line" />

            <div className="flex items-center gap-4 relative z-10">
              <div className={`w-14 h-14 rounded-xl ${c.bg} border border-white/10 flex items-center justify-center shrink-0`}>
                <DynamicIcon name={group.icon} className={`w-7 h-7 ${c.text}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded border border-white/5 text-zinc-500 bg-white/5 uppercase tracking-wide`}>
                    {c.tag}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-600 font-bold">#FAC-{(i + 1).toString().padStart(2, '0')}</span>
                </div>
                <h3 className="text-base font-extrabold text-white tracking-wide truncate group-hover:text-amber-400 transition-colors duration-300">
                  {group.name}
                </h3>
              </div>
            </div>

            {/* Tactical stats panel */}
            <div className="mt-5 pt-4 border-t border-white/5 relative z-10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500 font-bold">الأعضاء المسجلين:</span>
                <span className="text-white font-mono font-black">{groupMembers.length} <span className="text-zinc-600 font-medium">/ 15</span></span>
              </div>
              
              {/* Tactical mock capacity bar */}
              <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-white/5">
                <div 
                  className={`h-full bg-gradient-to-l transition-all duration-500 ${
                    color === 'blue' ? 'from-blue-500 to-cyan-400' : 'from-red-500 to-rose-400'
                  }`}
                  style={{ width: `${capacityPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] pt-1">
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${c.accent} animate-pulse`} />
                  <span className="text-zinc-400 font-bold">الحالة نشط</span>
                </div>
                <span className="text-amber-500 group-hover:underline font-bold transition-all">فتح الملف الاستخباري ←</span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// ============ MANAGEMENT DISPLAY (public) ============
function ManagementDisplay({ management }: { management: ManagementMember[] }) {
  if (management.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500 glass-card border border-white/5 rounded-2xl">
        <Crown className="w-12 h-12 mb-4 opacity-20" />
        <p className="font-semibold text-lg text-zinc-400">لا يوجد أعضاء إدارة مسجلين بعد</p>
      </div>
    );
  }

  function getManagementRankStyle(rankName: string = '') {
    const r = rankName.toLowerCase();
    if (r.includes('مؤسس') || r.includes('owner') || r.includes('founder') || r.includes('تاج')) {
      return {
        cardBorder: 'hover:border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,0.05)]',
        badgeBg: 'bg-red-500/10 border-red-500/20 text-red-400',
        glowRing: 'border-red-500/30 text-red-400 bg-red-500/5',
        prefix: '// FOUNDER'
      };
    }
    if (r.includes('ادارة') || r.includes('إدارة') || r.includes('مدير') || r.includes('admin') || r.includes('مدير عام')) {
      return {
        cardBorder: 'hover:border-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.05)]',
        badgeBg: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
        glowRing: 'border-amber-500/30 text-amber-400 bg-amber-500/5',
        prefix: '// ADMINISTRATOR'
      };
    }
    if (r.includes('مشرف') || r.includes('moderator') || r.includes('mod') || r.includes('رقابة')) {
      return {
        cardBorder: 'hover:border-blue-500/40 shadow-[0_0_30px_rgba(59,130,246,0.05)]',
        badgeBg: 'bg-blue-500/10 border-blue-500/25 text-blue-300',
        glowRing: 'border-blue-500/30 text-blue-400 bg-blue-500/5',
        prefix: '// OPERATOR'
      };
    }
    return {
      cardBorder: 'hover:border-zinc-500/40',
      badgeBg: 'bg-zinc-800/40 border-zinc-700/50 text-zinc-300',
      glowRing: 'border-zinc-800/50 text-zinc-400 bg-zinc-850/5',
      prefix: '// OFFICER'
    };
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {management.map((member, i) => {
        const style = getManagementRankStyle(member.rank_name);
        return (
          <div
            key={member.id}
            className={`group relative overflow-hidden bg-zinc-950/45 rounded-xl p-5 border border-white/5 transition-all duration-300 hover:-translate-y-1 shadow-xl flex items-center gap-4 ${style.cardBorder} shimmer-hover carbon-stripes`}
            style={{ animationDelay: `${i * 45}ms` }}
          >
            {/* Tech Corners */}
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/10 group-hover:border-amber-500/40 transition-colors" />
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/10 group-hover:border-amber-500/40 transition-colors" />
            <div className="shimmer-line" />

            <div className="absolute top-2 left-3 text-[8px] font-mono text-zinc-600 font-bold tracking-widest">{style.prefix}</div>

            {/* Glowing Tactical Frame */}
            <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300 group-hover:scale-105 ${style.glowRing}`}>
              <Crown className="w-6 h-6 animate-pulse" />
            </div>
            
            <div className="flex-1 min-w-0 text-right">
              <h4 className="font-extrabold text-white text-base tracking-wide truncate group-hover:text-amber-400 transition-colors duration-300">
                {member.name}
              </h4>
              <div className="flex items-center gap-1.5 mt-1.5 justify-end">
                <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded border ${style.badgeBg}`}>
                  {member.rank_name || 'مسؤول'}
                </span>
                <span className="text-[9px] font-mono text-zinc-600">ID: {(i + 101)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ============ DASHBOARD ============
function Dashboard({ settings, onUpdateSettings }: { settings: Settings; onUpdateSettings: (s: Settings) => void }) {
  const [tab, setTab] = useState('settings');

  const tabs = [
    { id: 'settings', label: 'الإعدادات', icon: SettingsIcon },
    { id: 'rules', label: 'القوانين', icon: FileText },
    { id: 'sectors', label: 'القطاعات', icon: Building2 },
    { id: 'gangs', label: 'العصابات', icon: Swords },
    { id: 'management', label: 'الإدارة', icon: Crown },
    { id: 'ranks', label: 'الرتب', icon: Shield },
    { id: 'main-tabs', label: 'القائمة الرئيسية', icon: LayoutPanelTop },
    { id: 'blocks', label: 'المحتوى', icon: BookOpen },
    { id: 'books', label: 'الكتب والدستور', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen pt-20 px-4 pb-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <SettingsIcon className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">لوحة التحكم</h1>
            <p className="text-sm text-gray-400">إدارة السيرفر والقوانين والرتب والقطاعات والعصابات</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 p-1.5 bg-white/[0.03] border border-white/10 rounded-xl w-fit">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  tab === t.id ? 'bg-amber-500 text-black' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {tab === 'settings' && <SettingsPanel settings={settings} onUpdate={onUpdateSettings} />}
        {tab === 'rules' && <RulesPanel />}
        {tab === 'sectors' && <GroupsPanel table="sectors" memberTable="sector_members" parentKey="sector_id" label="قطاع" memberLabel="عضو" color="blue" />}
        {tab === 'gangs' && <GroupsPanel table="gangs" memberTable="gang_members" parentKey="gang_id" label="عصابة" memberLabel="عضو" color="red" />}
        {tab === 'management' && <ManagementPanel />}
        {tab === 'ranks' && <RanksPanel />}
        {tab === 'main-tabs' && <MainTabsPanel />}
        {tab === 'blocks' && <ContentBlocksPanel />}
        {tab === 'books' && <BooksPanel />}
      </div>
    </div>
  );
}

// ============ MAIN TABS PANEL ============
function MainTabsPanel() {
  const [tabs, setTabs] = useState<MainTab[]>([]);
  const [editing, setEditing] = useState<MainTab | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetchTabs = useCallback(async () => {
    const { data, error } = await supabase
      .from('main_tabs')
      .select('*')
      .order('sort_order', { ascending: true });
    if (!error) setTabs((data || []) as MainTab[]);
  }, []);

  useEffect(() => { fetchTabs(); }, [fetchTabs]);

  async function removeTab(tab: MainTab) {
    if (tab.is_protected) {
      alert('هذا التبويب أساسي ولا يمكن حذفه، لكن يمكنك تعديل اسمه وشعاره أو إخفاؤه.');
      return;
    }
    if (!window.confirm(`هل تريد حذف تبويب "${tab.name}"؟`)) return;
    const { error } = await supabase.from('main_tabs').delete().eq('id', tab.id);
    if (error) alert(`تعذر الحذف: ${error.message}`);
    else fetchTabs();
  }

  async function moveTab(id: string, direction: -1 | 1) {
    const ordered = [...tabs].sort((a, b) => a.sort_order - b.sort_order);
    const index = ordered.findIndex((item) => item.id === id);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= ordered.length) return;
    const current = ordered[index];
    const target = ordered[targetIndex];
    try {
      const results = await Promise.all([
        supabase.from('main_tabs').update({ sort_order: target.sort_order }).eq('id', current.id),
        supabase.from('main_tabs').update({ sort_order: current.sort_order }).eq('id', target.id),
      ]);
      const err = results.find(r => r.error)?.error;
      if (err) throw err;
      fetchTabs();
    } catch (e) {
      alert(`تعذر نقل التبويب: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
    }
  }

  async function toggleVisible(tab: MainTab) {
    const { error } = await supabase.from('main_tabs').update({ is_visible: !tab.is_visible }).eq('id', tab.id);
    if (error) alert(`تعذر تعديل حالة التبويب: ${error.message}`);
    else fetchTabs();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">إدارة القائمة الرئيسية</h2>
          <p className="text-sm text-gray-500 mt-1">عدّل الاسم والشعار والترتيب، أو أضف تبويبًا جديدًا بمحتوى خاص.</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 text-black font-semibold rounded-lg hover:bg-amber-600 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" /> تبويب جديد
        </button>
      </div>

      <div className="space-y-3">
        {tabs.map((tab) => (
          <div key={tab.id} className="bg-white/[0.02] border border-white/10 rounded-xl p-4 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <DynamicIcon name={tab.icon} className="w-5 h-5 text-amber-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-white">{tab.name}</h3>
                {tab.is_protected && <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">أساسي</span>}
                {!tab.is_visible && <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-500/10 text-gray-400 border border-gray-500/20">مخفي</span>}
              </div>
              <p className="text-xs text-gray-500 mt-1">الشعار: {tab.icon}</p>
            </div>
            <div className="flex items-center gap-1 flex-wrap justify-end">
              <button onClick={() => moveTab(tab.id, -1)} className="p-2 hover:bg-white/10 rounded-lg text-gray-400" title="تحريك للأعلى"><ChevronUp className="w-4 h-4" /></button>
              <button onClick={() => moveTab(tab.id, 1)} className="p-2 hover:bg-white/10 rounded-lg text-gray-400" title="تحريك للأسفل"><ChevronDown className="w-4 h-4" /></button>
              <button onClick={() => toggleVisible(tab)} className="px-3 py-2 hover:bg-white/10 rounded-lg text-xs text-gray-300">{tab.is_visible ? 'إخفاء' : 'إظهار'}</button>
              <button onClick={() => { setEditing(tab); setShowModal(true); }} className="p-2 hover:bg-white/10 rounded-lg text-gray-400" title="تعديل"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => removeTab(tab)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-400" title="حذف"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <MainTabModal
          tab={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSaved={() => { setShowModal(false); setEditing(null); fetchTabs(); }}
        />
      )}
    </div>
  );
}

const MAIN_TAB_ICON_OPTIONS = ['FileText', 'Shield', 'Building2', 'Swords', 'Crown', 'Scale', 'Users', 'Gamepad2', 'BookOpen', 'AlertTriangle', 'Crosshair', 'Car', 'Truck'];

function MainTabModal({ tab, onClose, onSaved }: { tab: MainTab | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(tab?.name || '');
  const [icon, setIcon] = useState(tab?.icon || 'FileText');
  const [visible, setVisible] = useState(tab?.is_visible ?? true);
  const [saving, setSaving] = useState(false);

  async function save() {
    const cleanName = name.trim();
    if (!cleanName) return;
    setSaving(true);
    if (tab) {
      const { error } = await supabase.from('main_tabs').update({ name: cleanName, icon, is_visible: visible }).eq('id', tab.id);
      if (error) alert(`تعذر الحفظ: ${error.message}`); else onSaved();
    } else {
      const { data } = await supabase.from('main_tabs').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
      const { error } = await supabase.from('main_tabs').insert({
        name: cleanName,
        icon,
        content_type: 'custom',
        sort_order: data ? data.sort_order + 1 : 0,
        is_visible: visible,
        is_protected: false,
      });
      if (error) alert(`تعذر إنشاء التبويب: ${error.message}`); else onSaved();
    }
    setSaving(false);
  }

  return (
    <Modal title={tab ? 'تعديل التبويب' : 'تبويب جديد'} onClose={onClose}>
      <div className="space-y-5">
        <Field label="اسم التبويب">
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="مثال: القضاء" autoFocus />
        </Field>
        <Field label="اختيار الشعار" hint="اختر شعارًا من القائمة المحدودة">
          <div className="grid grid-cols-5 gap-2">
            {MAIN_TAB_ICON_OPTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setIcon(item)}
                className={`aspect-square rounded-lg border flex items-center justify-center transition-all ${icon === item ? 'bg-amber-500/15 border-amber-500/50 text-amber-400' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'}`}
                title={item}
              >
                <DynamicIcon name={item} className="w-5 h-5" />
              </button>
            ))}
          </div>
        </Field>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="w-4 h-4 accent-amber-500" />
          <span className="text-sm text-gray-300">إظهار التبويب في الموقع</span>
        </label>
        {tab?.content_type === 'custom' && <p className="text-xs text-gray-500">أضف محتوى هذا التبويب من صفحة «المحتوى» في لوحة التحكم.</p>}
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !name.trim()} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300">إلغاء</button>
      </div>
      <style>{`.input{width:100%;padding:.75rem 1rem;background:#0a0a0f;border:1px solid rgba(255,255,255,.1);border-radius:.5rem;color:#fff;font-size:.875rem}.input:focus{outline:none;border-color:rgba(245,158,11,.5)}`}</style>
    </Modal>
  );
}

// ============ CONTENT BLOCKS DISPLAY (public) ============
function ContentBlocksDisplay({ blocks }: { blocks: ContentBlock[] }) {
  if (blocks.length === 0) return null;
  return (
    <div className="mt-8 space-y-6">
      {blocks.map((block, i) => (
        <div
          key={block.id}
          className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 animate-[fadeIn_0.4s_ease-out]"
          style={{ animationDelay: `${i * 100}ms` }}
        >
          {block.title && (
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">{block.title}</h2>
          )}
          {block.body && (
            <div className="text-gray-300 text-base leading-loose whitespace-pre-wrap break-words">{block.body}</div>
          )}
          {block.media_type === 'image' && block.media_url && (
            <div className="mt-4 rounded-xl overflow-hidden border border-white/10">
              <img src={block.media_url} alt={block.title || 'صورة'} className="w-full h-auto" />
            </div>
          )}
          {block.media_type === 'video' && block.media_url && (
            <div className="mt-4 rounded-xl overflow-hidden border border-white/10">
              <video src={block.media_url} controls className="w-full h-auto" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ============ CONTENT BLOCKS PANEL (dashboard) ============
function ContentBlocksPanel() {
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [editing, setEditing] = useState<ContentBlock | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetch = useCallback(async () => {
    const { data } = await supabase.from('content_blocks').select('*').order('sort_order', { ascending: true });
    setBlocks(data || []);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  async function del(id: string) {
    await supabase.from('content_blocks').delete().eq('id', id);
    fetch();
  }
  async function move(id: string, dir: number) {
    const sorted = [...blocks].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((b) => b.id === id);
    if (idx < 0) return;
    const swap = idx + dir;
    if (swap < 0 || swap >= sorted.length) return;
    const a = sorted[idx], b = sorted[swap];
    await Promise.all([
      supabase.from('content_blocks').update({ sort_order: b.sort_order }).eq('id', a.id),
      supabase.from('content_blocks').update({ sort_order: a.sort_order }).eq('id', b.id),
    ]);
    fetch();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">المحتوى</h2>
          <p className="text-xs text-gray-600 mt-1">أضف محتوى نصي طويل مع صور وفيديوهات يظهر في تبويبات القطاعات والعصابات والإدارة</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-1 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-500 text-sm hover:bg-amber-500/20 transition-colors"
        >
          <Plus className="w-4 h-4" /> محتوى جديد
        </button>
      </div>
      <div className="space-y-3">
        {blocks.map((block, i) => (
          <div key={block.id} className="group bg-white/[0.02] border border-white/10 rounded-xl p-5 hover:border-white/20 transition-all">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                  {block.media_type === 'image' ? <ImageIcon className="w-5 h-5 text-amber-500" /> :
                   block.media_type === 'video' ? <Video className="w-5 h-5 text-amber-500" /> :
                   <LayoutPanelTop className="w-5 h-5 text-amber-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-white text-base">{block.title || 'بدون عنوان'}</h4>
                  <span className="text-xs text-gray-500">{block.parent_type === 'sector' ? 'القطاعات' : block.parent_type === 'gang' ? 'العصابات' : block.parent_type === 'management' ? 'الإدارة' : 'تبويب مخصص'}</span>
                  {block.body && <p className="text-gray-400 text-sm mt-1 line-clamp-2 whitespace-pre-wrap">{block.body}</p>}
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button onClick={() => move(block.id, -1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronUp className="w-4 h-4" /></button>
                <button onClick={() => move(block.id, 1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronDown className="w-4 h-4" /></button>
                <button onClick={() => { setEditing(block); setShowModal(true); }} className="p-1 hover:bg-white/10 rounded text-gray-400"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => del(block.id)} className="p-1 hover:bg-red-500/20 rounded text-red-400"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
        {blocks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-gray-500 bg-white/[0.02] border border-white/10 rounded-xl">
            <LayoutPanelTop className="w-12 h-12 mb-3 opacity-30" />
            <p>لا يوجد محتوى بعد</p>
          </div>
        )}
      </div>
      {showModal && (
        <ContentBlockModal block={editing} onClose={() => { setShowModal(false); setEditing(null); }} onSaved={() => { setShowModal(false); setEditing(null); fetch(); }} />
      )}
    </div>
  );
}

function ContentBlockModal({ block, onClose, onSaved }: { block: ContentBlock | null; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(block?.title || '');
  const [body, setBody] = useState(block?.body || '');
  const [parentType, setParentType] = useState<'sector' | 'gang' | 'management' | 'custom'>(block?.parent_type || 'sector');
  const [parentId, setParentId] = useState<string | null>(block?.parent_id || null);
  const [customTabs, setCustomTabs] = useState<MainTab[]>([]);
  const [mediaType, setMediaType] = useState<'none' | 'image' | 'video'>(block?.media_type || 'none');
  const [mediaUrl, setMediaUrl] = useState(block?.media_url || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('main_tabs').select('*').eq('content_type', 'custom').order('sort_order', { ascending: true });
      const loaded = (data || []) as MainTab[];
      setCustomTabs(loaded);
      if (parentType === 'custom' && !parentId && loaded.length > 0) setParentId(loaded[0].id);
    })();
  }, [parentType, parentId]);

  async function save() {
    if (parentType === 'custom' && !parentId) {
      alert('اختر التبويب المخصص أولًا');
      return;
    }
    setSaving(true);
    let success = true;
    const payload = {
      title,
      body,
      parent_type: parentType,
      parent_id: parentType === 'custom' ? parentId : null,
      media_type: mediaType,
      media_url: mediaType === 'none' ? '' : mediaUrl,
    };
    try {
      if (block) {
        const { error } = await supabase.from('content_blocks').update(payload).eq('id', block.id);
        if (error) throw error;
      } else {
        const { data, error: selectError } = await supabase.from('content_blocks').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
        if (selectError) throw selectError;
        const sortOrder = data ? data.sort_order + 1 : 0;
        const { error } = await supabase.from('content_blocks').insert({ ...payload, sort_order: sortOrder });
        if (error) throw error;
      }
    } catch (e) {
      alert(`تعذر حفظ المحتوى: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
      success = false;
    } finally {
      setSaving(false);
    }
    if (success) {
      onSaved();
    }
  }

  return (
    <Modal title={block ? 'تعديل محتوى' : 'محتوى جديد'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="يظهر في تبويب">
          <div className="grid grid-cols-2 gap-2">
            {([['sector', 'القطاعات'], ['gang', 'العصابات'], ['management', 'الإدارة'], ['custom', 'تبويب مخصص']] as const).map(([val, label]) => (
              <button
                key={val}
                onClick={() => { setParentType(val); if (val !== 'custom') setParentId(null); }}
                className={`px-3 py-2 rounded-lg border text-sm transition-all ${parentType === val ? 'bg-amber-500/15 border-amber-500/40 text-amber-400' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </Field>
        {parentType === 'custom' && (
          <Field label="اختر التبويب المخصص">
            <select value={parentId || ''} onChange={(e) => setParentId(e.target.value || null)} className="input">
              <option value="">اختر تبويبًا</option>
              {customTabs.map((tab) => <option key={tab.id} value={tab.id}>{tab.name}</option>)}
            </select>
          </Field>
        )}
        <Field label="العنوان">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="عنوان كبير يظهر في الأعلى" autoFocus />
        </Field>
        <Field label="النص" hint="اكتب أي عدد من الأسطر بدون حد">
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} className="input resize-y min-h-[200px]" placeholder="اكتب المحتوى هنا..." />
        </Field>
        <Field label="إضافة وسائط">
          <div className="flex gap-2">
            {([['none', 'بدون', LayoutPanelTop], ['image', 'صورة', ImageIcon], ['video', 'فيديو', Video]] as const).map(([val, label, Icon]) => (
              <button
                key={val}
                onClick={() => setMediaType(val)}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${mediaType === val ? 'bg-amber-500/15 border-amber-500/40 text-amber-400' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>
        </Field>
        {mediaType !== 'none' && (
          <Field label={mediaType === 'image' ? 'رابط الصورة' : 'رابط الفيديو'} hint="ضع رابط مباشر للصورة أو الفيديو">
            <input value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className="input" dir="ltr" placeholder="https://example.com/media.jpg" />
          </Field>
        )}
        {mediaType === 'image' && mediaUrl && (
          <div className="rounded-lg overflow-hidden border border-white/10">
            <img src={mediaUrl} alt="معاينة" className="w-full h-auto max-h-40 object-cover" />
          </div>
        )}
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !title} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300 transition-colors">إلغاء</button>
      </div>
      <style>{`.input{width:100%;padding:.75rem 1rem;background:#0a0a0f;border:1px solid rgba(255,255,255,.1);border-radius:.5rem;color:#fff;font-size:.875rem;transition:border-color .2s}.input:focus{outline:none;border-color:rgba(245,158,11,.5)}`}</style>
    </Modal>
  );
}

// ============ BOOKS PANEL ============
function parseImportedBookContent(rawText: string) {
  type ImportedItem = { number: number; title: string; content: string };
  type ImportedSection = { title: string; description: string; items: ImportedItem[] };

  const lines = rawText.replace(/\r/g, '').split('\n').map((line) => line.trim()).filter(Boolean);
  const sections: ImportedSection[] = [];
  let currentSection: ImportedSection | null = null;
  let currentItem: ImportedItem | null = null;

  const ensureSection = () => {
    if (!currentSection) {
      currentSection = { title: 'المحتوى العام', description: '', items: [] };
      sections.push(currentSection);
    }
    return currentSection;
  };

  for (const line of lines) {
    const sectionMatch = line.match(/^(الباب|الفصل|القسم)\s*(.*)$/i);
    const itemMatch = line.match(/^(المادة|القاعدة|العقوبة|البند|الإجراء|التعليمات?)\s*[（(]?([A-Za-zأ-ي0-9_-]+)?[）)]?\s*[:：\-]?\s*(.*)$/i);

    if (sectionMatch) {
      currentSection = { title: `${sectionMatch[1]} ${sectionMatch[2]}`.trim(), description: '', items: [] };
      sections.push(currentSection);
      currentItem = null;
      continue;
    }

    if (itemMatch) {
      const section = ensureSection();
      const rawCode = itemMatch[2] || '';
      const numericCode = /^\d+$/.test(rawCode) ? Number(rawCode) : null;
      const number = numericCode ?? section.items.length + 1;
      const rawTitle = itemMatch[3] || '';
      const title = rawCode && numericCode === null
        ? `${itemMatch[1]} (${rawCode})${rawTitle ? `: ${rawTitle}` : ''}`
        : (rawTitle || `${itemMatch[1]} ${number}`);
      currentItem = { number, title, content: '' };
      section.items.push(currentItem);
      continue;
    }

    if (currentItem) {
      currentItem.content = currentItem.content ? `${currentItem.content}\n${line}` : line;
    } else {
      const section = ensureSection();
      section.description = section.description ? `${section.description}\n${line}` : line;
    }
  }

  return sections.filter((section) => section.title || section.description || section.items.length);
}

function BooksPanel() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [pages, setPages] = useState<BookPage[]>([]);
  const [chapters, setChapters] = useState<ConstitutionChapter[]>([]);
  const [articles, setArticles] = useState<ConstitutionArticle[]>([]);
  const [showBookModal, setShowBookModal] = useState(false);
  const [showPageModal, setShowPageModal] = useState(false);
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editingPage, setEditingPage] = useState<BookPage | null>(null);
  const [editingChapter, setEditingChapter] = useState<ConstitutionChapter | null>(null);
  const [editingArticle, setEditingArticle] = useState<ConstitutionArticle | null>(null);
  const [previewBook, setPreviewBook] = useState<Book | null>(null);
  const [previewPages, setPreviewPages] = useState<BookPage[]>([]);
  const [syncingLibrary, setSyncingLibrary] = useState(false);
  const [cleaningLibrary, setCleaningLibrary] = useState(false);
  const [bookSearch, setBookSearch] = useState('');
  const [bookVisibilityFilter, setBookVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [restoringBackup, setRestoringBackup] = useState(false);

  const loadBooks = useCallback(async () => {
    const { data, error } = await supabase.from('books').select('*').order('sort_order', { ascending: true });
    if (error) return;
    const loadedBooks = (data || []) as Book[];
    setBooks(loadedBooks);
    setSelectedBookId((current) => current && loadedBooks.some((book) => book.id === current) ? current : loadedBooks[0]?.id || null);
  }, []);

  const loadPages = useCallback(async (bookId: string | null) => {
    if (!bookId) { setPages([]); return; }
    const { data } = await supabase.from('book_pages').select('*').eq('book_id', bookId).order('sort_order', { ascending: true });
    setPages((data || []) as BookPage[]);
  }, []);

  const loadBookContent = useCallback(async (bookId: string | null) => {
    if (!bookId) { setChapters([]); setArticles([]); return; }
    const [{ data: chapterData }, { data: articleData }] = await Promise.all([
      supabase.from('constitution_chapters').select('*').eq('book_id', bookId).order('sort_order', { ascending: true }),
      supabase.from('constitution_articles').select('*').eq('book_id', bookId).order('sort_order', { ascending: true }),
    ]);
    setChapters((chapterData || []) as ConstitutionChapter[]);
    setArticles((articleData || []) as ConstitutionArticle[]);
  }, []);

  useEffect(() => { void loadBooks(); }, [loadBooks]);
  useEffect(() => { void loadPages(selectedBookId); void loadBookContent(selectedBookId); }, [selectedBookId, loadPages, loadBookContent]);

  async function removeBook(book: Book) {
    if (!window.confirm(`هل تريد حذف الكتاب «${book.title}» وكل محتواه؟`)) return;
    await supabase.from('books').delete().eq('id', book.id);
    setPreviewBook(null);
    await loadBooks();
  }

  async function removePage(page: BookPage) {
    if (!window.confirm(`هل تريد حذف الصفحة «${page.title}»؟`)) return;
    await supabase.from('book_pages').delete().eq('id', page.id);
    await loadPages(selectedBookId);
  }

  async function removeChapter(chapter: ConstitutionChapter) {
    if (!window.confirm(`هل تريد حذف القسم «${chapter.title}»؟`)) return;
    await supabase.from('constitution_chapters').delete().eq('id', chapter.id);
    await loadBookContent(selectedBookId);
  }

  async function removeArticle(article: ConstitutionArticle) {
    if (!window.confirm(`هل تريد حذف العنصر «${article.title}»؟`)) return;
    await supabase.from('constitution_articles').delete().eq('id', article.id);
    await loadBookContent(selectedBookId);
  }

  async function toggleVisible(book: Book) {
    await supabase.from('books').update({ is_visible: !book.is_visible }).eq('id', book.id);
    await loadBooks();
  }

  async function toggleChapterVisible(chapter: ConstitutionChapter) {
    await supabase.from('constitution_chapters').update({ is_visible: !chapter.is_visible }).eq('id', chapter.id);
    await loadBookContent(selectedBookId);
  }

  async function toggleArticleVisible(article: ConstitutionArticle) {
    await supabase.from('constitution_articles').update({ is_visible: !article.is_visible }).eq('id', article.id);
    await loadBookContent(selectedBookId);
  }

  async function openPreviewBook(book: Book) {
    setPreviewBook(book);
    const { data } = await supabase.from('book_pages').select('*').eq('book_id', book.id).order('sort_order', { ascending: true });
    setPreviewPages((data || []) as BookPage[]);
  }

  async function prepareImportForAllBooks() {
    setSyncingLibrary(true);
    try {
      const { data: currentRows, error: currentError } = await supabase.from('books').select('*').order('sort_order', { ascending: true });
      if (currentError) throw currentError;
      const currentBooks = (currentRows || []) as Book[];
      const existingTitles = currentBooks.map((book) => normalizeBookTitle(book.title));
      const missing = LIBRARY_CATALOG.filter((item) => !item.aliases.some((alias) => existingTitles.includes(normalizeBookTitle(alias))));
      if (missing.length) {
        const highestSortOrder = currentBooks.reduce((max, book) => Math.max(max, Number(book.sort_order) || 0), -1);
        const { error: insertError } = await supabase.from('books').insert(missing.map((item, index) => ({
          title: item.title,
          description: item.description,
          cover_image_url: item.cover,
          icon: 'BookOpen',
          is_visible: true,
          sort_order: highestSortOrder + index + 1,
        })));
        if (insertError) throw insertError;
      }
      const { data: refreshed, error: refreshError } = await supabase.from('books').select('*').order('sort_order', { ascending: true });
      if (refreshError) throw refreshError;
      const nextBooks = (refreshed || []) as Book[];
      setBooks(nextBooks);
      setSelectedBookId((current) => current && nextBooks.some((book) => book.id === current) ? current : nextBooks[0]?.id || null);
      setShowImportModal(true);
    } catch (error) {
      alert(`تعذر تجهيز قائمة الاستيراد: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setSyncingLibrary(false);
    }
  }

  function exportSelectedBook() {
    if (!selectedBook) return;
    const selectedChapters = chapters.filter((chapter) => chapter.book_id === selectedBook.id);
    const selectedArticles = articles.filter((article) => article.book_id === selectedBook.id);
    const blocks = selectedChapters.map((chapter) => {
      const chapterItems = selectedArticles
        .filter((article) => article.chapter_id === chapter.id)
        .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
        .map((article) => `${article.title}
${article.content}`.trim())
        .join('\n\n');
      return `${chapter.title}
${chapter.description || ''}

${chapterItems}`.trim();
    });
    const pageBlocks = pages.map((page) => `${page.title}
${page.content || ''}`.trim());
    const content = [`${selectedBook.title}
${selectedBook.description || ''}`.trim(), ...pageBlocks, ...blocks].filter(Boolean).join('\n\n====================\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${selectedBook.title.replace(/[\/:*?"<>|]/g, '-')}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function ensureLibraryBooks() {
    setSyncingLibrary(true);
    try {
      const existingTitles = books.map((book) => normalizeBookTitle(book.title));
      const missing = LIBRARY_CATALOG.filter((item) => !item.aliases.some((alias) => existingTitles.includes(normalizeBookTitle(alias))));
      if (!missing.length) {
        alert('جميع كتب المكتبة الأساسية موجودة بالفعل.');
        return;
      }
      const highestSortOrder = books.reduce((max, book) => Math.max(max, Number(book.sort_order) || 0), -1);
      const rows = missing.map((item, index) => ({
        title: item.title,
        description: item.description,
        cover_image_url: item.cover,
        icon: 'BookOpen',
        is_visible: true,
        sort_order: highestSortOrder + index + 1,
      }));
      const { error } = await supabase.from('books').insert(rows);
      if (error) throw error;
      await loadBooks();
    } catch (error) {
      alert(`تعذر تجهيز الكتب: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setSyncingLibrary(false);
    }
  }

  async function cleanDuplicateLibraryBooks() {
    const catalogForTitle = (title: string) => {
      const normalized = normalizeBookTitle(title);
      if (normalized === normalizeBookTitle('عقوبات الدستور')) return LIBRARY_CATALOG.find((item) => item.key === 'penalties') || null;
      return LIBRARY_CATALOG.find((item) => item.aliases.some((alias) => normalizeBookTitle(alias) === normalized)) || null;
    };

    const groups = new Map<string, Book[]>();
    for (const book of books) {
      const catalog = catalogForTitle(book.title);
      const groupKey = catalog ? `catalog:${catalog.key}` : `custom:${normalizeBookTitle(book.title)}`;
      groups.set(groupKey, [...(groups.get(groupKey) || []), book]);
    }

    const duplicateGroups = [...groups.entries()].filter(([, group]) => group.length > 1 || group.some((book) => normalizeBookTitle(book.title) === normalizeBookTitle('عقوبات الدستور')));
    if (!duplicateGroups.length) {
      alert('لا توجد كتب مكررة تحتاج إلى تنظيف.');
      return;
    }

    const duplicatesCount = duplicateGroups.reduce((sum, [, group]) => sum + Math.max(0, group.length - 1), 0);
    if (!window.confirm(`سيتم دمج محتوى ${duplicatesCount || 1} كتاب مكرر وحذف النسخ الزائدة. لن يتم حذف الصفحات أو المواد. هل تريد المتابعة؟`)) return;

    setCleaningLibrary(true);
    try {
      for (const [groupKey, group] of duplicateGroups) {
        const catalogKey = groupKey.startsWith('catalog:') ? groupKey.slice('catalog:'.length) : '';
        const catalog = LIBRARY_CATALOG.find((item) => item.key === catalogKey);
        const sorted = [...group].sort((a, b) => {
          const aExact = catalog && normalizeBookTitle(a.title) === normalizeBookTitle(catalog.title) ? 1 : 0;
          const bExact = catalog && normalizeBookTitle(b.title) === normalizeBookTitle(catalog.title) ? 1 : 0;
          return bExact - aExact || Number(a.sort_order) - Number(b.sort_order);
        });
        let canonical = sorted[0];

        if (catalog && normalizeBookTitle(canonical.title) === normalizeBookTitle('عقوبات الدستور')) {
          const { data: created, error } = await supabase.from('books').insert({
            title: catalog.title,
            description: catalog.description,
            cover_image_url: catalog.cover,
            icon: 'BookOpen',
            is_visible: true,
            sort_order: canonical.sort_order,
          }).select('*').single();
          if (error || !created) throw error || new Error('تعذر إنشاء الكتاب الأساسي');
          canonical = created as Book;
        } else if (catalog && normalizeBookTitle(canonical.title) !== normalizeBookTitle(catalog.title)) {
          await supabase.from('books').update({
            title: catalog.title,
            description: canonical.description || catalog.description,
            cover_image_url: canonical.cover_image_url || catalog.cover,
          }).eq('id', canonical.id);
        }

        const duplicates = sorted.filter((book) => book.id !== canonical.id);
        for (const duplicate of duplicates) {
          const [{ data: pageRows }, { data: chapterRows }, { data: articleRows }] = await Promise.all([
            supabase.from('book_pages').select('id, sort_order').eq('book_id', duplicate.id).order('sort_order'),
            supabase.from('constitution_chapters').select('id, sort_order').eq('book_id', duplicate.id).order('sort_order'),
            supabase.from('constitution_articles').select('id, sort_order').eq('book_id', duplicate.id).order('sort_order'),
          ]);

          const [{ data: lastPage }, { data: lastChapter }, { data: lastArticle }] = await Promise.all([
            supabase.from('book_pages').select('sort_order').eq('book_id', canonical.id).order('sort_order', { ascending: false }).limit(1).maybeSingle(),
            supabase.from('constitution_chapters').select('sort_order').eq('book_id', canonical.id).order('sort_order', { ascending: false }).limit(1).maybeSingle(),
            supabase.from('constitution_articles').select('sort_order').eq('book_id', canonical.id).order('sort_order', { ascending: false }).limit(1).maybeSingle(),
          ]);

          const pageOffset = lastPage ? Number(lastPage.sort_order) + 1 : 0;
          const chapterOffset = lastChapter ? Number(lastChapter.sort_order) + 1 : 0;
          const articleOffset = lastArticle ? Number(lastArticle.sort_order) + 1 : 0;

          for (let i = 0; i < (pageRows || []).length; i += 1) await supabase.from('book_pages').update({ book_id: canonical.id, sort_order: pageOffset + i }).eq('id', pageRows![i].id);
          for (let i = 0; i < (chapterRows || []).length; i += 1) await supabase.from('constitution_chapters').update({ book_id: canonical.id, sort_order: chapterOffset + i }).eq('id', chapterRows![i].id);
          for (let i = 0; i < (articleRows || []).length; i += 1) await supabase.from('constitution_articles').update({ book_id: canonical.id, sort_order: articleOffset + i }).eq('id', articleRows![i].id);
          await supabase.from('books').delete().eq('id', duplicate.id);
        }
      }
      await loadBooks();
      alert('تم تنظيف الكتب المكررة ودمج محتواها بنجاح.');
    } catch (error) {
      alert(`تعذر تنظيف الكتب: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setCleaningLibrary(false);
    }
  }



  async function duplicateBook(book: Book) {
    if (!window.confirm(`إنشاء نسخة من الكتاب «${book.title}» مع جميع صفحاته ومحتواه؟`)) return;
    try {
      const [{ data: pageRows, error: pageError }, { data: chapterRows, error: chapterError }, { data: articleRows, error: articleError }] = await Promise.all([
        supabase.from('book_pages').select('*').eq('book_id', book.id).order('sort_order', { ascending: true }),
        supabase.from('constitution_chapters').select('*').eq('book_id', book.id).order('sort_order', { ascending: true }),
        supabase.from('constitution_articles').select('*').eq('book_id', book.id).order('sort_order', { ascending: true }),
      ]);
      const firstError = pageError || chapterError || articleError;
      if (firstError) throw firstError;

      const highestOrder = books.reduce((max, current) => Math.max(max, Number(current.sort_order) || 0), -1);
      const { data: createdBook, error: createError } = await supabase.from('books').insert({
        title: `${book.title} - نسخة`,
        description: book.description || '',
        cover_image_url: book.cover_image_url || '',
        icon: book.icon || 'BookOpen',
        is_visible: false,
        sort_order: highestOrder + 1,
      }).select('*').single();
      if (createError || !createdBook) throw createError || new Error('تعذر إنشاء نسخة الكتاب');

      if ((pageRows || []).length) {
        const { error } = await supabase.from('book_pages').insert((pageRows || []).map((page) => ({
          book_id: createdBook.id,
          title: page.title,
          content: page.content,
          image_url: page.image_url,
          page_number: page.page_number,
          sort_order: page.sort_order,
        })));
        if (error) throw error;
      }

      const chapterIdMap = new Map<string, string>();
      for (const chapter of chapterRows || []) {
        const { data: createdChapter, error } = await supabase.from('constitution_chapters').insert({
          book_id: createdBook.id,
          title: chapter.title,
          description: chapter.description,
          sort_order: chapter.sort_order,
          is_visible: chapter.is_visible,
        }).select('*').single();
        if (error || !createdChapter) throw error || new Error('تعذر نسخ قسم');
        chapterIdMap.set(chapter.id, createdChapter.id);
      }

      if ((articleRows || []).length) {
        const rows = (articleRows || [])
          .filter((article) => chapterIdMap.has(article.chapter_id))
          .map((article) => ({
            book_id: createdBook.id,
            chapter_id: chapterIdMap.get(article.chapter_id),
            article_number: article.article_number,
            title: article.title,
            content: article.content,
            sort_order: article.sort_order,
            is_visible: article.is_visible,
          }));
        if (rows.length) {
          const { error } = await supabase.from('constitution_articles').insert(rows);
          if (error) throw error;
        }
      }

      await loadBooks();
      setSelectedBookId(createdBook.id);
      alert('تم إنشاء نسخة مخفية من الكتاب بنجاح.');
    } catch (error) {
      alert(`تعذر نسخ الكتاب: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  async function restoreLibraryBackup(file: File) {
    setRestoringBackup(true);
    try {
      const raw = await file.text();
      const payload = JSON.parse(raw) as {
        books?: Book[];
        book_pages?: BookPage[];
        constitution_chapters?: ConstitutionChapter[];
        constitution_articles?: ConstitutionArticle[];
      };
      if (!Array.isArray(payload.books)) throw new Error('ملف النسخة الاحتياطية غير صالح.');
      if (!window.confirm(`سيتم استبدال المكتبة الحالية واستعادة ${payload.books.length} كتاب. هل تريد المتابعة؟`)) return;

      const { error: deleteBooksError } = await supabase.from('books').delete().not('id', 'is', null);
      if (deleteBooksError) throw deleteBooksError;

      const bookIdMap = new Map<string, string>();
      const chapterIdMap = new Map<string, string>();

      for (const book of payload.books) {
        const { data: createdBook, error } = await supabase.from('books').insert({
          title: book.title,
          description: book.description || '',
          cover_image_url: book.cover_image_url || '',
          icon: book.icon || 'BookOpen',
          is_visible: book.is_visible ?? true,
          sort_order: book.sort_order ?? 0,
        }).select('*').single();
        if (error || !createdBook) throw error || new Error('تعذر استعادة كتاب');
        bookIdMap.set(book.id, createdBook.id);
      }

      const pageRows = (payload.book_pages || [])
        .filter((page) => bookIdMap.has(page.book_id))
        .map((page) => ({
          book_id: bookIdMap.get(page.book_id),
          title: page.title,
          content: page.content,
          image_url: page.image_url,
          page_number: page.page_number,
          sort_order: page.sort_order,
        }));
      if (pageRows.length) {
        const { error } = await supabase.from('book_pages').insert(pageRows);
        if (error) throw error;
      }

      for (const chapter of payload.constitution_chapters || []) {
        const mappedBookId = bookIdMap.get(chapter.book_id);
        if (!mappedBookId) continue;
        const { data: createdChapter, error } = await supabase.from('constitution_chapters').insert({
          book_id: mappedBookId,
          title: chapter.title,
          description: chapter.description || '',
          sort_order: chapter.sort_order,
          is_visible: chapter.is_visible ?? true,
        }).select('*').single();
        if (error || !createdChapter) throw error || new Error('تعذر استعادة قسم');
        chapterIdMap.set(chapter.id, createdChapter.id);
      }

      const articleRows = (payload.constitution_articles || [])
        .filter((article) => bookIdMap.has(article.book_id) && chapterIdMap.has(article.chapter_id))
        .map((article) => ({
          book_id: bookIdMap.get(article.book_id),
          chapter_id: chapterIdMap.get(article.chapter_id),
          article_number: article.article_number,
          title: article.title,
          content: article.content,
          sort_order: article.sort_order,
          is_visible: article.is_visible ?? true,
        }));
      if (articleRows.length) {
        const { error } = await supabase.from('constitution_articles').insert(articleRows);
        if (error) throw error;
      }

      await loadBooks();
      alert('تمت استعادة المكتبة بنجاح.');
    } catch (error) {
      alert(`تعذر استعادة النسخة الاحتياطية: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setRestoringBackup(false);
    }
  }

  async function moveBook(book: Book, direction: -1 | 1) {
    const ordered = [...books].sort((a, b) => Number(a.sort_order) - Number(b.sort_order));
    const index = ordered.findIndex((item) => item.id === book.id);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= ordered.length) return;
    const target = ordered[targetIndex];
    const currentOrder = Number(book.sort_order) || index;
    const targetOrder = Number(target.sort_order) || targetIndex;
    await Promise.all([
      supabase.from('books').update({ sort_order: targetOrder }).eq('id', book.id),
      supabase.from('books').update({ sort_order: currentOrder }).eq('id', target.id),
    ]);
    await loadBooks();
  }

  async function exportLibraryBackup() {
    try {
      const [{ data: bookRows, error: bookError }, { data: pageRows, error: pageError }, { data: chapterRows, error: chapterError }, { data: articleRows, error: articleError }] = await Promise.all([
        supabase.from('books').select('*').order('sort_order', { ascending: true }),
        supabase.from('book_pages').select('*').order('sort_order', { ascending: true }),
        supabase.from('constitution_chapters').select('*').order('sort_order', { ascending: true }),
        supabase.from('constitution_articles').select('*').order('sort_order', { ascending: true }),
      ]);
      const firstError = bookError || pageError || chapterError || articleError;
      if (firstError) throw firstError;
      const payload = {
        exported_at: new Date().toISOString(),
        books: bookRows || [],
        book_pages: pageRows || [],
        constitution_chapters: chapterRows || [],
        constitution_articles: articleRows || [],
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `sandy-library-backup-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      alert(`تعذر تصدير النسخة الاحتياطية: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  const normalizedBookSearch = bookSearch.trim().toLowerCase();
  const filteredBooks = books.filter((book) => {
    const matchesSearch = !normalizedBookSearch
      || `${book.title} ${book.description || ''}`.toLowerCase().includes(normalizedBookSearch);
    const matchesVisibility = bookVisibilityFilter === 'all'
      || (bookVisibilityFilter === 'visible' ? book.is_visible : !book.is_visible);
    return matchesSearch && matchesVisibility;
  });

  const selectedBook = books.find((book) => book.id === selectedBookId) || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">إدارة المكتبة والكتب</h2>
          <p className="mt-1 text-sm text-gray-500">كل كتاب مستقل بمحتواه، ويمكنك اختيار أي كتاب للاستيراد إليه.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => void exportLibraryBackup()} disabled={books.length === 0} className="flex items-center gap-2 rounded-lg border border-sky-500/20 bg-sky-500/10 px-4 py-2.5 font-semibold text-sky-300 transition-colors hover:bg-sky-500/20 disabled:opacity-40">
            <Download className="h-4 w-4" /> نسخة احتياطية
          </button>
          <label className={`flex cursor-pointer items-center gap-2 rounded-lg border border-violet-500/20 bg-violet-500/10 px-4 py-2.5 font-semibold text-violet-300 transition-colors hover:bg-violet-500/20 ${restoringBackup ? 'pointer-events-none opacity-40' : ''}`}>
            <Upload className="h-4 w-4" /> {restoringBackup ? 'جاري الاستعادة...' : 'استعادة نسخة'}
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void restoreLibraryBackup(file);
                event.currentTarget.value = '';
              }}
            />
          </label>
          <button onClick={() => void cleanDuplicateLibraryBooks()} disabled={cleaningLibrary || books.length === 0} className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2.5 font-semibold text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-40">
            <Trash2 className="h-4 w-4" /> {cleaningLibrary ? 'جاري التنظيف...' : 'تنظيف التكرار'}
          </button>
          <button onClick={() => void ensureLibraryBooks()} disabled={syncingLibrary} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 font-semibold text-gray-200 transition-colors hover:bg-white/10 disabled:opacity-40">
            <RefreshCw className={`h-4 w-4 ${syncingLibrary ? 'animate-spin' : ''}`} /> تجهيز كتب المكتبة
          </button>
          <button onClick={() => void prepareImportForAllBooks()} disabled={syncingLibrary} className="flex items-center gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 font-semibold text-amber-400 transition-colors hover:bg-amber-500/20 disabled:opacity-40">
            <Upload className="h-4 w-4" /> استيراد محتوى
          </button>
          <button onClick={() => { setEditingBook(null); setShowBookModal(true); }} className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 font-semibold text-black transition-colors hover:bg-amber-600">
            <Plus className="h-4 w-4" /> كتاب جديد
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-1">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input
                value={bookSearch}
                onChange={(event) => setBookSearch(event.target.value)}
                placeholder="ابحث في الكتب..."
                className="input pr-10"
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {([
                ['all', 'الكل'],
                ['visible', 'الظاهرة'],
                ['hidden', 'المخفية'],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setBookVisibilityFilter(value)}
                  className={`rounded-lg px-2 py-2 text-xs transition-colors ${
                    bookVisibilityFilter === value
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/10 bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
              <span>{filteredBooks.length} من {books.length} كتاب</span>
              <span>{books.filter((book) => book.is_visible).length} ظاهر</span>
            </div>
          </div>
          {filteredBooks.map((book) => (
            <div key={book.id} className={`rounded-2xl border p-4 transition-all ${selectedBook?.id === book.id ? 'border-amber-500/40 bg-amber-500/10' : 'border-white/10 bg-white/[0.02]'}`}>
              <button onClick={() => setSelectedBookId(book.id)} className="flex w-full items-start gap-3 text-right">
                <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/30">
                  {book.cover_image_url ? <img src={book.cover_image_url} alt={book.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><BookOpen className="h-5 w-5 text-amber-500" /></div>}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-white">{book.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-gray-500">{book.description || 'كتاب من مكتبة مدينة ساندي'}</p>
                </div>
              </button>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => void duplicateBook(book)} title="نسخ الكتاب" className="rounded-lg px-2 py-1.5 text-xs text-gray-400 hover:bg-white/10">نسخ</button>
                <button onClick={() => void moveBook(book, -1)} title="تحريك للأعلى" aria-label={`تحريك ${book.title} للأعلى`} className="rounded-lg px-2 py-1.5 text-xs text-gray-400 hover:bg-white/10">↑</button>
                <button onClick={() => void moveBook(book, 1)} title="تحريك للأسفل" aria-label={`تحريك ${book.title} للأسفل`} className="rounded-lg px-2 py-1.5 text-xs text-gray-400 hover:bg-white/10">↓</button>
                <button onClick={() => { setEditingBook(book); setShowBookModal(true); }} className="rounded-lg p-2 text-gray-400 hover:bg-white/10"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => toggleVisible(book)} className="rounded-lg px-3 py-1.5 text-xs text-gray-300 hover:bg-white/10">{book.is_visible ? 'إخفاء' : 'إظهار'}</button>
                <button onClick={() => openPreviewBook(book)} className="rounded-lg px-3 py-1.5 text-xs text-gray-300 hover:bg-white/10">معاينة</button>
                <button onClick={() => removeBook(book)} className="rounded-lg p-2 text-red-400 hover:bg-red-500/20"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
          {books.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-gray-500">أنشئ أول كتاب للبدء</div>}
          {books.length > 0 && filteredBooks.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-gray-500">لا توجد كتب مطابقة للبحث أو الفلتر.</div>}
        </div>

        <div className="space-y-6 lg:col-span-2">
          {selectedBook ? (
            <>
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedBook.title}</h3>
                    <p className="mt-1 text-sm text-gray-500">صفحات خاصة، ثم أقسام وعناصر منظمة داخل الكتاب.</p>
                  </div>
                  <button onClick={exportSelectedBook} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-gray-300 hover:bg-white/10">
                    <Download className="h-4 w-4" /> تصدير نص
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => { setEditingPage(null); setShowPageModal(true); }} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-gray-200"><Plus className="h-4 w-4" /> صفحة</button>
                    <button onClick={() => { setEditingChapter(null); setShowChapterModal(true); }} className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-sm text-amber-400"><Plus className="h-4 w-4" /> قسم</button>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {pages.map((page) => (
                    <div key={page.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/20 p-4">
                      <div><h4 className="font-semibold text-white">{page.title}</h4><p className="mt-1 line-clamp-2 text-sm text-gray-500">{page.content}</p></div>
                      <div className="flex gap-1"><button onClick={() => { setEditingPage(page); setShowPageModal(true); }} className="rounded-lg p-2 text-gray-400 hover:bg-white/10"><Pencil className="h-4 w-4" /></button><button onClick={() => removePage(page)} className="rounded-lg p-2 text-red-400 hover:bg-red-500/20"><Trash2 className="h-4 w-4" /></button></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                <h3 className="font-bold text-white">الأقسام والمحتوى</h3>
                <div className="mt-4 space-y-4">
                  {chapters.map((chapter) => (
                    <div key={chapter.id} className="rounded-xl border border-white/10 bg-black/20 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><h4 className="font-bold text-white">{chapter.title}</h4>{chapter.description && <p className="mt-1 text-sm text-gray-500">{chapter.description}</p>}</div>
                        <div className="flex gap-1">
                          <button onClick={() => toggleChapterVisible(chapter)} className="rounded-lg px-3 py-1.5 text-xs text-gray-300 hover:bg-white/10">{chapter.is_visible ? 'إخفاء' : 'إظهار'}</button>
                          <button onClick={() => { setEditingChapter(chapter); setShowChapterModal(true); }} className="rounded-lg p-2 text-gray-400 hover:bg-white/10"><Pencil className="h-4 w-4" /></button>
                          <button onClick={() => removeChapter(chapter)} className="rounded-lg p-2 text-red-400 hover:bg-red-500/20"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        {articles.filter((article) => article.chapter_id === chapter.id).map((article) => (
                          <div key={article.id} className="flex items-start justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-3">
                            <div><div className="flex items-center gap-2"><span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-400">{article.article_number}</span><h5 className="font-semibold text-gray-200">{article.title}</h5></div><p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-gray-500">{article.content}</p></div>
                            <div className="flex gap-1"><button onClick={() => toggleArticleVisible(article)} className="rounded-lg px-2 py-1 text-xs text-gray-400">{article.is_visible ? 'إخفاء' : 'إظهار'}</button><button onClick={() => { setEditingArticle(article); setShowArticleModal(true); }} className="rounded-lg p-2 text-gray-400 hover:bg-white/10"><Pencil className="h-4 w-4" /></button><button onClick={() => removeArticle(article)} className="rounded-lg p-2 text-red-400 hover:bg-red-500/20"><Trash2 className="h-4 w-4" /></button></div>
                          </div>
                        ))}
                        <button onClick={() => { setEditingArticle(null); setShowArticleModal(true); }} className="flex items-center gap-2 rounded-lg border border-dashed border-white/10 px-3 py-2 text-sm text-gray-400 hover:border-amber-500/30 hover:text-amber-400"><Plus className="h-4 w-4" /> إضافة عنصر</button>
                      </div>
                    </div>
                  ))}
                  {chapters.length === 0 && <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-gray-500">لا يوجد محتوى بعد. استخدم الاستيراد أو أنشئ قسمًا.</div>}
                </div>
              </div>
            </>
          ) : <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center text-gray-500">اختر كتابًا</div>}

          {previewBook && <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5"><div className="mb-4 flex justify-between"><h3 className="font-bold text-white">معاينة: {previewBook.title}</h3><button onClick={() => setPreviewBook(null)} className="rounded-lg bg-white/10 px-3 py-2 text-sm text-gray-300">إغلاق</button></div><BookReader book={previewBook} pages={previewPages} chapters={chapters.filter((chapter) => chapter.book_id === previewBook.id)} articles={articles.filter((article) => article.book_id === previewBook.id)} loading={false} onBack={() => setPreviewBook(null)} /></div>}
        </div>
      </div>

      {showImportModal && <BookImportModal books={books} defaultBookId={selectedBookId} onClose={() => setShowImportModal(false)} onImported={async (bookId) => { setShowImportModal(false); setSelectedBookId(bookId); await loadPages(bookId); await loadBookContent(bookId); }} />}
      {showBookModal && <BookModal book={editingBook} onClose={() => { setShowBookModal(false); setEditingBook(null); }} onSaved={async () => { setShowBookModal(false); setEditingBook(null); await loadBooks(); }} />}
      {showPageModal && selectedBook && <PageModal book={selectedBook} page={editingPage} onClose={() => { setShowPageModal(false); setEditingPage(null); }} onSaved={async () => { setShowPageModal(false); setEditingPage(null); await loadPages(selectedBookId); }} />}
      {showChapterModal && selectedBook && <ChapterModal book={selectedBook} chapter={editingChapter} onClose={() => { setShowChapterModal(false); setEditingChapter(null); }} onSaved={async () => { setShowChapterModal(false); setEditingChapter(null); await loadBookContent(selectedBookId); }} />}
      {showArticleModal && selectedBook && <ArticleModal book={selectedBook} article={editingArticle} chapterId={editingArticle?.chapter_id || null} onClose={() => { setShowArticleModal(false); setEditingArticle(null); }} onSaved={async () => { setShowArticleModal(false); setEditingArticle(null); await loadBookContent(selectedBookId); }} />}
    </div>
  );
}

function BookImportModal({ books, defaultBookId, onClose, onImported }: { books: Book[]; defaultBookId: string | null; onClose: () => void; onImported: (bookId: string) => Promise<void> }) {
  const [bookId, setBookId] = useState(defaultBookId || books[0]?.id || '');
  const [rawText, setRawText] = useState('');
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [importing, setImporting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const parsed = parseImportedBookContent(rawText);
  const itemCount = parsed.reduce((sum, section) => sum + section.items.length, 0);
  const emptyItemCount = parsed.reduce((sum, section) => sum + section.items.filter((item) => !item.content.trim()).length, 0);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty || importing) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, importing]);

  function requestClose() {
    if (isDirty && !importing && !window.confirm('يوجد محتوى لم يتم استيراده. هل تريد إغلاق النافذة؟')) return;
    onClose();
  }

  async function runImport() {
    if (!bookId || !rawText.trim() || parsed.length === 0) return;
    if (!window.confirm(`سيتم استيراد ${parsed.length} قسم و${itemCount} عنصر إلى الكتاب المختار. هل تريد المتابعة؟`)) return;
    setImporting(true);
    try {
      if (replaceExisting) {
        await supabase.from('constitution_articles').delete().eq('book_id', bookId);
        await supabase.from('constitution_chapters').delete().eq('book_id', bookId);
      }

      let sectionOffset = 0;
      if (!replaceExisting) {
        const { data } = await supabase.from('constitution_chapters').select('sort_order').eq('book_id', bookId).order('sort_order', { ascending: false }).limit(1).maybeSingle();
        sectionOffset = data ? Number(data.sort_order) + 1 : 0;
      }

      for (let sectionIndex = 0; sectionIndex < parsed.length; sectionIndex += 1) {
        const section = parsed[sectionIndex];
        const { data: insertedChapter, error: chapterError } = await supabase.from('constitution_chapters').insert({
          book_id: bookId,
          title: section.title,
          description: section.description,
          sort_order: sectionOffset + sectionIndex,
          is_visible: true,
        }).select('*').single();
        if (chapterError || !insertedChapter) throw chapterError || new Error('تعذر إنشاء القسم');

        if (section.items.length) {
          const rows = section.items.map((item, itemIndex) => ({
            book_id: bookId,
            chapter_id: insertedChapter.id,
            article_number: item.number,
            title: item.title,
            content: item.content,
            sort_order: itemIndex,
            is_visible: true,
          }));
          const { error: articleError } = await supabase.from('constitution_articles').insert(rows);
          if (articleError) throw articleError;
        }
      }
      setIsDirty(false);
      await onImported(bookId);
    } catch (error) {
      alert(`تعذر الاستيراد: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setImporting(false);
    }
  }

  return (
    <Modal title="استيراد محتوى إلى كتاب" onClose={requestClose}>
      <div className="space-y-4">
        <Field label="اختر الكتاب">
          <select value={bookId} onChange={(event) => setBookId(event.target.value)} className="input">
            {books.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}
          </select>
        </Field>
        <Field label="المحتوى" hint="يدعم الباب، الفصل، القسم، المادة، القاعدة، العقوبة، البند والإجراء">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-gray-300 hover:bg-white/10">
              رفع ملف TXT
              <input
                type="file"
                accept=".txt,text/plain"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    setRawText(String(reader.result || ''));
                    setIsDirty(true);
                  };
                  reader.readAsText(file, 'utf-8');
                  event.currentTarget.value = '';
                }}
              />
            </label>
            {rawText && (
              <button onClick={() => { setRawText(''); setIsDirty(false); }} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-gray-400 hover:text-white">
                مسح النص
              </button>
            )}
          </div>
          <textarea value={rawText} onChange={(event) => { setRawText(event.target.value); setIsDirty(true); }} className="input min-h-[260px] resize-y" placeholder={'الباب الأول: الأحكام العامة\n\nالمادة (1): عنوان المادة\nنص المادة...'} />
        </Field>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-amber-500/15 bg-amber-500/5 p-3"><input type="checkbox" checked={replaceExisting} onChange={(event) => setReplaceExisting(event.target.checked)} className="h-4 w-4 accent-amber-500" /><span className="text-sm text-gray-300">استبدال محتوى الكتاب الحالي بالكامل قبل الاستيراد</span></label>
        <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-gray-400">
          سيتم الاستيراد إلى <strong className="text-amber-300">{books.find((book) => book.id === bookId)?.title || 'الكتاب المختار'}</strong>. تم اكتشاف <strong className="text-white">{parsed.length}</strong> قسم و<strong className="text-white">{itemCount}</strong> عنصر.
          {rawText.trim() && parsed.length === 0 && (
            <div className="mt-2 text-red-300">لم يتعرف النظام على بنية المحتوى. استخدم عناوين مثل «الباب الأول» ثم «المادة (1)».</div>
          )}
        </div>
        {emptyItemCount > 0 && (
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
            يوجد {emptyItemCount} عنصر بدون نص. يمكنك الاستيراد، لكن يفضل مراجعة المحتوى أولًا.
          </div>
        )}
        {parsed.length > 0 && (
          <div className="max-h-44 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.02] p-3">
            {parsed.map((section, index) => (
              <div key={`${section.title}-${index}`} className="flex items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2 text-sm">
                <span className="text-gray-200">{section.title}</span>
                <span className="text-xs text-gray-500">{section.items.length} عنصر</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="mt-6 flex gap-3"><button onClick={runImport} disabled={importing || !bookId || !rawText.trim() || parsed.length === 0} className="flex-1 rounded-lg bg-amber-500 px-4 py-2.5 font-semibold text-black hover:bg-amber-600 disabled:opacity-40">{importing ? 'جاري الاستيراد...' : 'استيراد وترتيب'}</button><button onClick={requestClose} disabled={importing} className="rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-gray-300 disabled:opacity-40">إلغاء</button></div>
    </Modal>
  );
}

function BookModal({ book, onClose, onSaved }: { book: Book | null; onClose: () => void; onSaved: () => Promise<void> }) {
  const [title, setTitle] = useState(book?.title || '');
  const [description, setDescription] = useState(book?.description || '');
  const [coverImageUrl, setCoverImageUrl] = useState(book?.cover_image_url || '');
  const [icon, setIcon] = useState(book?.icon || 'BookOpen');
  const [visible, setVisible] = useState(book?.is_visible ?? true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function uploadCover(file: File) {
    if (!file.type.startsWith('image/')) {
      alert('اختر ملف صورة صالح.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      alert('حجم الغلاف يجب ألا يتجاوز 8MB.');
      return;
    }
    setUploading(true);
    try {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
      const path = `book-covers/${safeName}`;
      const { error } = await supabase.storage.from('site-media').upload(path, file, { upsert: false, contentType: file.type });
      if (error) throw error;
      const { data } = supabase.storage.from('site-media').getPublicUrl(path);
      setCoverImageUrl(data.publicUrl);
    } catch (error) {
      alert(`تعذر رفع الغلاف: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    const cleanedTitle = title.trim();
    if (!cleanedTitle) return;
    setSaving(true);
    try {
      const { data: existingRows, error: lookupError } = await supabase
        .from('books')
        .select('id,title');
      if (lookupError) throw lookupError;

      const normalizedRequested = normalizeBookTitle(cleanedTitle);
      const duplicate = (existingRows || []).find((row) =>
        row.id !== book?.id && normalizeBookTitle(row.title) === normalizedRequested,
      );
      if (duplicate) {
        alert(`يوجد كتاب آخر بنفس الاسم أو باسم مشابه: ${duplicate.title}`);
        return;
      }

      if (book) {
        const { error } = await supabase.from('books').update({
          title: cleanedTitle,
          description: description.trim(),
          cover_image_url: coverImageUrl.trim(),
          icon,
          is_visible: visible,
        }).eq('id', book.id);
        if (error) throw error;
      } else {
        const { data } = await supabase
          .from('books')
          .select('sort_order')
          .order('sort_order', { ascending: false })
          .limit(1)
          .maybeSingle();
        const { error } = await supabase.from('books').insert({
          title: cleanedTitle,
          description: description.trim(),
          cover_image_url: coverImageUrl.trim(),
          icon,
          is_visible: visible,
          sort_order: data ? Number(data.sort_order) + 1 : 0,
        });
        if (error) throw error;
      }
      await onSaved();
    } catch (error) {
      alert(`تعذر حفظ الكتاب: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={book ? 'تعديل الكتاب' : 'كتاب جديد'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="عنوان الكتاب"><input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="مثال: دستور مدينة ساندي" autoFocus /></Field>
        <Field label="الوصف"><textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input resize-y min-h-[120px]" placeholder="وصف مختصر" /></Field>
        <Field label="غلاف الكتاب" hint="ارفع صورة من جهازك أو استخدم رابطًا مباشرًا">
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-400 hover:bg-amber-500/15">
              <Upload className="h-4 w-4" /> {uploading ? 'جاري الرفع...' : 'اختيار صورة الغلاف'}
              <input type="file" accept="image/*" disabled={uploading} className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadCover(file); event.currentTarget.value = ''; }} />
            </label>
            <input value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="input" dir="ltr" placeholder="https://example.com/cover.jpg" />
            {coverImageUrl && (
              <img
                src={coverImageUrl}
                alt="معاينة الغلاف"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/library/constitution.jpg';
                }}
                className="mx-auto h-52 w-36 rounded-xl border border-white/10 object-cover"
              />
            )}
          </div>
        </Field>
        <Field label="الأيقونة"><select value={icon} onChange={(e) => setIcon(e.target.value)} className="input"><option value="BookOpen">BookOpen</option><option value="FileText">FileText</option><option value="Scale">Scale</option><option value="Shield">Shield</option><option value="Users">Users</option></select></Field>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="w-4 h-4 accent-amber-500" />
          <span className="text-sm text-gray-300">إظهار الكتاب في الموقع</span>
        </label>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !title.trim()} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300">إلغاء</button>
      </div>
    </Modal>
  );
}

function PageModal({ book, page, onClose, onSaved }: { book: Book; page: BookPage | null; onClose: () => void; onSaved: () => Promise<void> }) {
  const [title, setTitle] = useState(page?.title || '');
  const [content, setContent] = useState(page?.content || '');
  const [imageUrl, setImageUrl] = useState(page?.image_url || '');
  const [pageNumber, setPageNumber] = useState(page?.page_number || 1);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  async function uploadPageImage(file: File) {
    if (!file.type.startsWith('image/')) {
      alert('اختر ملف صورة صالح.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      alert('حجم الصورة يجب ألا يتجاوز 8MB.');
      return;
    }
    setUploadingImage(true);
    try {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
      const path = `book-pages/${safeName}`;
      const { error } = await supabase.storage.from('site-media').upload(path, file, {
        upsert: false,
        contentType: file.type,
      });
      if (error) throw error;
      const { data } = supabase.storage.from('site-media').getPublicUrl(path);
      setImageUrl(data.publicUrl);
    } catch (error) {
      alert(`تعذر رفع صورة الصفحة: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setUploadingImage(false);
    }
  }

  async function save() {
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (page) {
        const { error } = await supabase.from('book_pages').update({
          title: title.trim(),
          content: content.trim(),
          image_url: imageUrl.trim(),
          page_number: Math.max(1, Number(pageNumber) || 1),
        }).eq('id', page.id);
        if (error) throw error;
      } else {
        const { data, error: orderError } = await supabase
          .from('book_pages')
          .select('sort_order')
          .eq('book_id', book.id)
          .order('sort_order', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (orderError) throw orderError;
        const { error } = await supabase.from('book_pages').insert({
          book_id: book.id,
          title: title.trim(),
          content: content.trim(),
          image_url: imageUrl.trim(),
          page_number: Math.max(1, Number(pageNumber) || 1),
          sort_order: data ? Number(data.sort_order) + 1 : 0,
        });
        if (error) throw error;
      }
      await onSaved();
    } catch (error) {
      alert(`تعذر حفظ الصفحة: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={page ? 'تعديل الصفحة' : 'صفحة جديدة'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="عنوان الصفحة"><input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="مثال: المقدمة" autoFocus /></Field>
        <Field label="رقم الصفحة"><input value={pageNumber} onChange={(e) => setPageNumber(Number(e.target.value) || 1)} type="number" min="1" className="input" /></Field>
        <Field label="المحتوى"><textarea value={content} onChange={(e) => setContent(e.target.value)} className="input resize-y min-h-[180px]" placeholder="اكتب نص الصفحة هنا..." /></Field>
        <Field label="صورة الصفحة" hint="اختيارية: ارفع صورة أو أدخل رابطًا مباشرًا">
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-400 hover:bg-amber-500/15">
              <Upload className="h-4 w-4" /> {uploadingImage ? 'جاري الرفع...' : 'اختيار صورة من الجهاز'}
              <input
                type="file"
                accept="image/*"
                disabled={uploadingImage}
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void uploadPageImage(file);
                  event.currentTarget.value = '';
                }}
              />
            </label>
            <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="input" dir="ltr" placeholder="https://example.com/page.jpg" />
            {imageUrl && (
              <img
                src={imageUrl}
                alt="معاينة صورة الصفحة"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/library/constitution.jpg';
                }}
                className="max-h-64 w-full rounded-xl border border-white/10 object-cover"
              />
            )}
          </div>
        </Field>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !title.trim()} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300">إلغاء</button>
      </div>
    </Modal>
  );
}

function ChapterModal({ book, chapter, onClose, onSaved }: { book: Book; chapter: ConstitutionChapter | null; onClose: () => void; onSaved: () => Promise<void> }) {
  const [title, setTitle] = useState(chapter?.title || '');
  const [description, setDescription] = useState(chapter?.description || '');
  const [visible, setVisible] = useState(chapter?.is_visible ?? true);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (chapter) {
        const { error } = await supabase.from('constitution_chapters').update({
          title: title.trim(),
          description: description.trim(),
          is_visible: visible,
        }).eq('id', chapter.id);
        if (error) throw error;
      } else {
        const { data, error: orderError } = await supabase
          .from('constitution_chapters')
          .select('sort_order')
          .eq('book_id', book.id)
          .order('sort_order', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (orderError) throw orderError;
        const { error } = await supabase.from('constitution_chapters').insert({
          book_id: book.id,
          title: title.trim(),
          description: description.trim(),
          sort_order: data ? Number(data.sort_order) + 1 : 0,
          is_visible: visible,
        });
        if (error) throw error;
      }
      await onSaved();
    } catch (error) {
      alert(`تعذر حفظ الفصل: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={chapter ? 'تعديل القسم' : 'قسم جديد'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="عنوان القسم"><input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="مثال: الأحكام العامة" autoFocus /></Field>
        <Field label="الوصف"><textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input resize-y min-h-[110px]" placeholder="وصف مختصر للقسم" /></Field>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="w-4 h-4 accent-amber-500" />
          <span className="text-sm text-gray-300">إظهار القسم في الموقع</span>
        </label>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !title.trim()} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300">إلغاء</button>
      </div>
    </Modal>
  );
}

function ArticleModal({ book, article, chapterId, onClose, onSaved }: { book: Book; article: ConstitutionArticle | null; chapterId: string | null; onClose: () => void; onSaved: () => Promise<void> }) {
  const [title, setTitle] = useState(article?.title || '');
  const [content, setContent] = useState(article?.content || '');
  const [articleNumber, setArticleNumber] = useState(article?.article_number || 1);
  const [selectedChapterId, setSelectedChapterId] = useState(article?.chapter_id || chapterId || '');
  const [visible, setVisible] = useState(article?.is_visible ?? true);
  const [chapters, setChapters] = useState<ConstitutionChapter[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('constitution_chapters').select('*').eq('book_id', book.id).order('sort_order', { ascending: true });
      setChapters((data || []) as ConstitutionChapter[]);
      if (!selectedChapterId && (data || []).length) setSelectedChapterId((data as ConstitutionChapter[])[0].id);
    })();
  }, [book.id, selectedChapterId]);

  async function save() {
    if (!title.trim() || !selectedChapterId) return;
    setSaving(true);
    if (article) {
      const { error } = await supabase.from('constitution_articles').update({ chapter_id: selectedChapterId, article_number: articleNumber, title: title.trim(), content: content.trim(), is_visible: visible }).eq('id', article.id);
      if (error) alert(`تعذر الحفظ: ${error.message}`); else await onSaved();
    } else {
      const { data } = await supabase.from('constitution_articles').select('sort_order').eq('book_id', book.id).order('sort_order', { ascending: false }).limit(1).maybeSingle();
      const { error } = await supabase.from('constitution_articles').insert({ book_id: book.id, chapter_id: selectedChapterId, article_number: articleNumber, title: title.trim(), content: content.trim(), sort_order: data ? data.sort_order + 1 : 0, is_visible: visible });
      if (error) alert(`تعذر إنشاء المادة: ${error.message}`); else await onSaved();
    }
    setSaving(false);
  }

  return (
    <Modal title={article ? 'تعديل المادة' : 'مادة جديدة'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="الفصل"><select value={selectedChapterId} onChange={(e) => setSelectedChapterId(e.target.value)} className="input"><option value="">اختر فصلًا</option>{chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}</select></Field>
        <Field label="رقم المادة"><input value={articleNumber} onChange={(e) => setArticleNumber(Number(e.target.value) || 1)} type="number" min="1" className="input" /></Field>
        <Field label="عنوان المادة"><input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="مثال: المبادئ الأساسية" autoFocus /></Field>
        <Field label="المحتوى"><textarea value={content} onChange={(e) => setContent(e.target.value)} className="input resize-y min-h-[160px]" placeholder="اكتب نص المادة هنا..." /></Field>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="w-4 h-4 accent-amber-500" />
          <span className="text-sm text-gray-300">إظهار المادة في الموقع</span>
        </label>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !title.trim() || !selectedChapterId} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300">إلغاء</button>
      </div>
    </Modal>
  );
}

// ============ SETTINGS PANEL ============

function SettingsImageUpload({ value, onChange, label, hint }: { value: string; onChange: (v: string) => void; label: string; hint?: string }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('يجب اختيار ملف صورة صالح.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      alert('حجم الصورة يجب ألا يتجاوز 8MB.');
      return;
    }
    setUploading(true);
    try {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
      const path = `settings/${safeName}`;
      const { error } = await supabase.storage.from('site-media').upload(path, file, { upsert: false, contentType: file.type });
      if (error) throw error;
      const { data } = supabase.storage.from('site-media').getPublicUrl(path);
      onChange(data.publicUrl);
    } catch (error) {
      alert(`تعذر رفع الصورة: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Field label={label} hint={hint}>
      <div className="flex flex-col gap-3">
        {value && (
          <div className="relative w-32 h-20 rounded-lg overflow-hidden border border-[#232428]">
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
            <button
              onClick={() => onChange('')}
              className="absolute top-1 right-1 bg-black/60 p-1 rounded-md hover:bg-red-500/80 transition"
              title="إزالة"
            >
              <ArrowLeft className="w-3 h-3 text-white rotate-45" />
            </button>
          </div>
        )}
        <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl border border-dashed border-white/20 bg-white/5 hover:bg-white/10 hover:border-white/30 cursor-pointer transition text-xs font-bold text-zinc-300">
          {uploading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          <span>{uploading ? 'جاري الرفع...' : (value ? 'تغيير الصورة' : 'اختر صورة للرفع')}</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
      </div>
    </Field>
  );
}

function SettingsPanel({ settings, onUpdate }: { settings: Settings; onUpdate: (s: Settings) => void }) {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    const updatedSettings = {
      id: 1,
      server_ip: form.server_ip,
      discord_url: form.discord_url,
      logo_url: form.logo_url,
      admin_password: form.admin_password,
      server_name: form.server_name,
      server_description: form.server_description,
      hero_bg_url: form.hero_bg_url,
      map_bg_url: form.map_bg_url,
    };

    try {
      // 1. Save to localStorage immediately so that it works local-first
      localStorage.setItem('site_settings', JSON.stringify(updatedSettings));

      // 2. Attempt to save to Supabase
      const { data, error } = await supabase
        .from('settings')
        .upsert(updatedSettings)
        .select('*')
        .maybeSingle();

      if (error) {
        const errorMsg = error.message || '';
        // If it's a network/fetch/DNS error, we don't alert the user; we consider local save a success
        if (errorMsg.includes('Failed to fetch') || errorMsg.includes('fetch') || errorMsg.includes('network')) {
          console.warn("Supabase settings upsert failed due to network error, saved to localStorage instead:", error);
          onUpdate(updatedSettings as Settings);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        } else {
          alert(`تعذر حفظ الإعدادات في قاعدة البيانات: ${errorMsg}`);
        }
      } else {
        const finalData = data || updatedSettings;
        onUpdate(finalData as Settings);
        localStorage.setItem('site_settings', JSON.stringify(finalData));
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'خطأ غير معروف';
      if (errorMsg.includes('Failed to fetch') || errorMsg.includes('fetch') || errorMsg.includes('network')) {
        console.warn("Supabase settings upsert failed with exception, saved to localStorage instead:", e);
        onUpdate(updatedSettings as Settings);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } else {
        alert(`حدث خطأ أثناء حفظ الإعدادات: ${errorMsg}`);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 max-w-2xl">
      <h2 className="text-lg font-bold text-white mb-6">إعدادات السيرفر</h2>
      <div className="space-y-5">
        <Field label="اسم السيرفر">
          <input value={form.server_name} onChange={(e) => setForm({ ...form, server_name: e.target.value })} className="input" />
        </Field>
        <Field label="وصف السيرفر">
          <textarea value={form.server_description} onChange={(e) => setForm({ ...form, server_description: e.target.value })} rows={2} className="input resize-none" />
        </Field>
        <SettingsImageUpload label="شعار السيرفر (صورة)" hint="ارفع صورة ليظهر كشعار في أعلى الموقع" value={form.logo_url} onChange={(v) => setForm({ ...form, logo_url: v })} />
        <Field label="آيبي السيرفر">
          <input value={form.server_ip} onChange={(e) => setForm({ ...form, server_ip: e.target.value })} className="input" dir="ltr" />
        </Field>
        <Field label="رابط ديسكورد السيرفر">
          <input value={form.discord_url} onChange={(e) => setForm({ ...form, discord_url: e.target.value })} className="input" dir="ltr" />
        </Field>
                <SettingsImageUpload label="صورة خلفية السيرفر (Hero)" hint="ارفع صورة لتغيير الخلفية الرئيسية" value={form.hero_bg_url || ''} onChange={(v) => setForm({ ...form, hero_bg_url: v })} />
        <SettingsImageUpload label="صورة خريطة السيرفر" hint="ارفع صورة ليظهر في قسم استكشف الخريطة" value={form.map_bg_url || ''} onChange={(v) => setForm({ ...form, map_bg_url: v })} />
        <Field label="كلمة مرور لوحة التحكم" hint="كلمة المرور للدخول إلى لوحة التحكم">
          <input value={form.admin_password} onChange={(e) => setForm({ ...form, admin_password: e.target.value })} className="input" dir="ltr" />
        </Field>
      </div>
      <button
        onClick={save}
        disabled={saving}
        className="mt-6 flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors"
      >
        {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        {saved ? 'تم الحفظ' : saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
      </button>
      <style>{`.input{width:100%;padding:.75rem 1rem;background:#0a0a0f;border:1px solid rgba(255,255,255,.1);border-radius:.5rem;color:#fff;font-size:.875rem;transition:border-color .2s}.input:focus{outline:none;border-color:rgba(245,158,11,.5)}.input::placeholder{color:#6b7280}`}</style>
    </div>
  );
}

// ============ RULES PANEL (dashboard) ============
function RulesPanel() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | null>(null);
  const [showRuleModal, setShowRuleModal] = useState(false);

  const fetch = useCallback(async () => {
    const [{ data: cats }, { data: rls }] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('rules').select('*').order('sort_order', { ascending: true }),
    ]);
    setCategories(cats || []);
    setRules(rls || []);
    if (cats && cats.length > 0 && !activeCat) setActiveCat(cats[0].id);
  }, [activeCat]);

  useEffect(() => { fetch(); }, [fetch]);

  async function deleteCat(id: string) {
    if (!window.confirm('هل أنت متأكد من حذف هذا القسم؟ سيتم حذف جميع القوانين التابعة له.')) return;
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) {
      alert(`تعذر حذف القسم: ${error.message}`);
    } else {
      if (activeCat === id) setActiveCat(null);
      fetch();
    }
  }
  async function deleteRule(id: string) {
    if (!window.confirm('هل أنت متأكد من حذف هذا القانون؟')) return;
    const { error } = await supabase.from('rules').delete().eq('id', id);
    if (error) {
      alert(`تعذر حذف القانون: ${error.message}`);
    } else {
      fetch();
    }
  }
  async function moveCat(id: string, dir: number) {
    const sorted = [...categories].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((c) => c.id === id);
    if (idx < 0) return;
    const swap = idx + dir;
    if (swap < 0 || swap >= sorted.length) return;
    const a = sorted[idx], b = sorted[swap];
    try {
      const results = await Promise.all([
        supabase.from('categories').update({ sort_order: b.sort_order }).eq('id', a.id),
        supabase.from('categories').update({ sort_order: a.sort_order }).eq('id', b.id),
      ]);
      const err = results.find(r => r.error)?.error;
      if (err) throw err;
      fetch();
    } catch (e) {
      alert(`تعذر إعادة ترتيب الأقسام: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
    }
  }
  async function moveRule(id: string, dir: number) {
    const filtered = rules.filter((r) => r.category_id === activeCat).sort((a, b) => a.sort_order - b.sort_order);
    const idx = filtered.findIndex((r) => r.id === id);
    if (idx < 0) return;
    const swap = idx + dir;
    if (swap < 0 || swap >= filtered.length) return;
    const a = filtered[idx], b = filtered[swap];
    try {
      const results = await Promise.all([
        supabase.from('rules').update({ sort_order: b.sort_order }).eq('id', a.id),
        supabase.from('rules').update({ sort_order: a.sort_order }).eq('id', b.id),
      ]);
      const err = results.find(r => r.error)?.error;
      if (err) throw err;
      fetch();
    } catch (e) {
      alert(`تعذر إعادة ترتيب القوانين: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
    }
  }

  const filteredRules = rules.filter((r) => r.category_id === activeCat);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">الأقسام</h2>
          <button
            onClick={() => { setEditingCat(null); setShowCatModal(true); }}
            className="flex items-center gap-1 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-500 text-sm hover:bg-amber-500/20 transition-colors"
          >
            <Plus className="w-4 h-4" /> قسم جديد
          </button>
        </div>
        <div className="space-y-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className={`group flex items-center gap-2 p-3 rounded-xl border transition-all ${
                activeCat === cat.id ? 'bg-amber-500/10 border-amber-500/30' : 'bg-white/[0.02] border-white/10 hover:border-white/20'
              }`}
            >
              <button onClick={() => setActiveCat(cat.id)} className="flex-1 flex items-center gap-2 text-right text-sm font-medium text-gray-200">
                <DynamicIcon name={cat.icon} className="w-4 h-4 shrink-0 text-gray-400" />
                <span>{cat.name}</span>
              </button>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => moveCat(cat.id, -1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronUp className="w-4 h-4" /></button>
                <button onClick={() => moveCat(cat.id, 1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronDown className="w-4 h-4" /></button>
                <button onClick={() => { setEditingCat(cat); setShowCatModal(true); }} className="p-1 hover:bg-white/10 rounded text-gray-400"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => deleteCat(cat.id)} className="p-1 hover:bg-red-500/20 rounded text-red-400"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
          {categories.length === 0 && <p className="text-gray-500 text-sm text-center py-8">لا توجد أقسام</p>}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            القوانين {filteredRules.length > 0 && `(${filteredRules.length})`}
          </h2>
          {activeCat && (
            <button
              onClick={() => { setEditingRule(null); setShowRuleModal(true); }}
              className="flex items-center gap-1 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-500 text-sm hover:bg-amber-500/20 transition-colors"
            >
              <Plus className="w-4 h-4" /> قانون جديد
            </button>
          )}
        </div>
        {activeCat ? (
          <div className="space-y-3">
            {filteredRules.map((rule, i) => (
              <div key={rule.id} className="group flex items-start gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/10 hover:border-white/20 transition-all">
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 text-xs font-bold shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-white text-sm">{rule.title}</h4>
                  {rule.content && <p className="text-gray-400 text-sm mt-1">{rule.content}</p>}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => moveRule(rule.id, -1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronUp className="w-4 h-4" /></button>
                  <button onClick={() => moveRule(rule.id, 1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronDown className="w-4 h-4" /></button>
                  <button onClick={() => { setEditingRule(rule); setShowRuleModal(true); }} className="p-1 hover:bg-white/10 rounded text-gray-400"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => deleteRule(rule.id)} className="p-1 hover:bg-red-500/20 rounded text-red-400"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
            {filteredRules.length === 0 && <p className="text-gray-500 text-sm text-center py-8">لا توجد قوانين في هذا القسم</p>}
          </div>
        ) : (
          <p className="text-gray-500 text-sm text-center py-8">اختر قسماً لعرض قوانينه</p>
        )}
      </div>

      {showCatModal && (
        <CategoryModal category={editingCat} onClose={() => { setShowCatModal(false); setEditingCat(null); }} onSaved={() => { setShowCatModal(false); setEditingCat(null); fetch(); }} />
      )}
      {showRuleModal && activeCat && (
        <RuleModal rule={editingRule} categoryId={activeCat} onClose={() => { setShowRuleModal(false); setEditingRule(null); }} onSaved={() => { setShowRuleModal(false); setEditingRule(null); fetch(); }} />
      )}
    </div>
  );
}

function CategoryModal({ category, onClose, onSaved }: { category: Category | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(category?.name || '');
  const [icon, setIcon] = useState(category?.icon || 'Scale');
  const [saving, setSaving] = useState(false);
  const icons = ['Scale', 'Shield', 'Users', 'Building2', 'Swords', 'Crown', 'Car', 'Truck', 'FileText', 'AlertTriangle', 'Gamepad2', 'Crosshair', 'BookOpen'];

  async function save() {
    setSaving(true);
    let success = true;
    try {
      if (category) {
        const { error } = await supabase.from('categories').update({ name, icon }).eq('id', category.id);
        if (error) {
          alert(`تعذر تعديل القسم: ${error.message}`);
          success = false;
        }
      } else {
        const { data, error: selectError } = await supabase.from('categories').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
        if (selectError) {
          alert(`تعذر جلب ترتيب الأقسام: ${selectError.message}`);
          success = false;
        } else {
          const sortOrder = data ? data.sort_order + 1 : 0;
          const { error } = await supabase.from('categories').insert({ name, icon, sort_order: sortOrder });
          if (error) {
            alert(`تعذر إضافة القسم: ${error.message}`);
            success = false;
          }
        }
      }
    } catch (e) {
      alert(`حدث خطأ أثناء حفظ القسم: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
      success = false;
    } finally {
      setSaving(false);
    }
    if (success) {
      onSaved();
    }
  }

  return (
    <Modal title={category ? 'تعديل قسم' : 'قسم جديد'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="اسم القسم">
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" autoFocus />
        </Field>
        <Field label="الأيقونة">
          <div className="grid grid-cols-5 gap-2">
            {icons.map((ic) => (
              <button
                key={ic}
                onClick={() => setIcon(ic)}
                className={`p-3 rounded-lg border transition-all flex items-center justify-center ${icon === ic ? 'bg-amber-500/15 border-amber-500/40' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
              >
                <DynamicIcon name={ic} className={`w-5 h-5 ${icon === ic ? 'text-amber-500' : 'text-gray-400'}`} />
              </button>
            ))}
          </div>
        </Field>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !name} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300 transition-colors">إلغاء</button>
      </div>
      <style>{`.input{width:100%;padding:.75rem 1rem;background:#0a0a0f;border:1px solid rgba(255,255,255,.1);border-radius:.5rem;color:#fff;font-size:.875rem;transition:border-color .2s}.input:focus{outline:none;border-color:rgba(245,158,11,.5)}`}</style>
    </Modal>
  );
}

function RuleModal({ rule, categoryId, onClose, onSaved }: { rule: Rule | null; categoryId: string; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(rule?.title || '');
  const [content, setContent] = useState(rule?.content || '');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    let success = true;
    try {
      if (rule) {
        const { error } = await supabase.from('rules').update({ title, content }).eq('id', rule.id);
        if (error) {
          alert(`تعذر تعديل القانون: ${error.message}`);
          success = false;
        }
      } else {
        const { data, error: selectError } = await supabase.from('rules').select('sort_order').eq('category_id', categoryId).order('sort_order', { ascending: false }).limit(1).maybeSingle();
        if (selectError) {
          alert(`تعذر جلب ترتيب القوانين: ${selectError.message}`);
          success = false;
        } else {
          const sortOrder = data ? data.sort_order + 1 : 0;
          const { error } = await supabase.from('rules').insert({ title, content, category_id: categoryId, sort_order: sortOrder });
          if (error) {
            alert(`تعذر إضافة القانون: ${error.message}`);
            success = false;
          }
        }
      }
    } catch (e) {
      alert(`حدث خطأ أثناء حفظ القانون: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
      success = false;
    } finally {
      setSaving(false);
    }
    if (success) {
      onSaved();
    }
  }

  return (
    <Modal title={rule ? 'تعديل قانون' : 'قانون جديد'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="عنوان القانون">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" autoFocus />
        </Field>
        <Field label="تفاصيل القانون">
          <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4} className="input resize-none" />
        </Field>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !title} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300 transition-colors">إلغاء</button>
      </div>
      <style>{`.input{width:100%;padding:.75rem 1rem;background:#0a0a0f;border:1px solid rgba(255,255,255,.1);border-radius:.5rem;color:#fff;font-size:.875rem;transition:border-color .2s}.input:focus{outline:none;border-color:rgba(245,158,11,.5)}`}</style>
    </Modal>
  );
}

// ============ GROUPS PANEL (sectors/gangs dashboard) ============
function GroupsPanel({
  table,
  memberTable,
  parentKey,
  label,
  memberLabel,
  color,
}: {
  table: string;
  memberTable: string;
  parentKey: string;
  label: string;
  memberLabel: string;
  color: 'blue' | 'red';
}) {
  const [groups, setGroups] = useState<(Sector | Gang)[]>([]);
  const [members, setMembers] = useState<(SectorMember | GangMember)[]>([]);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [editingGroup, setEditingGroup] = useState<Sector | Gang | null>(null);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [editingMember, setEditingMember] = useState<SectorMember | GangMember | null>(null);
  const [showMemberModal, setShowMemberModal] = useState(false);

  const fetch = useCallback(async () => {
    const [{ data: grps }, { data: mems }] = await Promise.all([
      supabase.from(table).select('*').order('sort_order', { ascending: true }),
      supabase.from(memberTable).select('*').order('sort_order', { ascending: true }),
    ]);
    setGroups(grps || []);
    setMembers(mems || []);
    if (grps && grps.length > 0 && !activeGroup) {
      setActiveGroup(grps[0].id);
    }
  }, [table, memberTable, activeGroup]);

  useEffect(() => {
    void fetch();
  }, [fetch]);

  async function deleteGroup(id: string) {
    await supabase.from(table).delete().eq('id', id);
    if (activeGroup === id) {
      setActiveGroup(null);
    }
    void fetch();
  }

  async function deleteMember(id: string) {
    await supabase.from(memberTable).delete().eq('id', id);
    void fetch();
  }

  async function moveGroup(id: string, dir: number) {
    const sorted = [...groups].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((g) => g.id === id);
    if (idx < 0) return;
    const swap = idx + dir;
    if (swap < 0 || swap >= sorted.length) return;
    const a = sorted[idx];
    const b = sorted[swap];
    await Promise.all([
      supabase.from(table).update({ sort_order: b.sort_order }).eq('id', a.id),
      supabase.from(table).update({ sort_order: a.sort_order }).eq('id', b.id),
    ]);
    void fetch();
  }

  async function moveMember(id: string, dir: number) {
    const filtered = [...members]
      .filter((m) => (m as Record<string, unknown>)[parentKey] === activeGroup)
      .sort((a, b) => a.sort_order - b.sort_order);
    const idx = filtered.findIndex((m) => m.id === id);
    if (idx < 0) return;
    const swap = idx + dir;
    if (swap < 0 || swap >= filtered.length) return;
    const a = filtered[idx];
    const b = filtered[swap];
    await Promise.all([
      supabase.from(memberTable).update({ sort_order: b.sort_order }).eq('id', a.id),
      supabase.from(memberTable).update({ sort_order: a.sort_order }).eq('id', b.id),
    ]);
    void fetch();
  }

  const colorMap = {
    blue: { bg: 'bg-blue-500/[0.08]', border: 'border-blue-500/20', text: 'text-blue-400', btn: 'bg-blue-500/10 border-blue-500/20 text-blue-400 hover:bg-blue-500/20' },
    red: { bg: 'bg-red-500/[0.08]', border: 'border-red-500/20', text: 'text-red-400', btn: 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20' },
  };
  const c = colorMap[color];
  const groupMembers = members.filter((m) => (m as Record<string, unknown>)[parentKey] === activeGroup);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{label}ات</h2>
          <button
            onClick={() => { setEditingGroup(null); setShowGroupModal(true); }}
            className={`flex items-center gap-1 px-3 py-1.5 border rounded-lg text-sm transition-colors ${c.btn}`}
          >
            <Plus className="w-4 h-4" /> {label} جديد
          </button>
        </div>
        <div className="space-y-2">
          {groups.map((grp) => (
            <div
              key={grp.id}
              className={`group flex items-center gap-2 p-3 rounded-xl border transition-all ${
                activeGroup === grp.id ? `${c.bg} ${c.border}` : 'bg-white/[0.02] border-white/10 hover:border-white/20'
              }`}
            >
              <button onClick={() => setActiveGroup(grp.id)} className="flex-1 text-right text-sm font-medium text-gray-200">
                {grp.name}
              </button>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => void moveGroup(grp.id, -1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronUp className="w-4 h-4" /></button>
                <button onClick={() => void moveGroup(grp.id, 1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronDown className="w-4 h-4" /></button>
                <button onClick={() => { setEditingGroup(grp); setShowGroupModal(true); }} className="p-1 hover:bg-white/10 rounded text-gray-400"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => void deleteGroup(grp.id)} className="p-1 hover:bg-red-500/20 rounded text-red-400"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
          {groups.length === 0 && <p className="text-gray-500 text-sm text-center py-8">لا يوجد {label}ات</p>}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            الأعضاء {groupMembers.length > 0 && `(${groupMembers.length})`}
          </h2>
          {activeGroup && (
            <button
              onClick={() => { setEditingMember(null); setShowMemberModal(true); }}
              className="flex items-center gap-1 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-500 text-sm hover:bg-amber-500/20 transition-colors"
            >
              <Plus className="w-4 h-4" /> {memberLabel} جديد
            </button>
          )}
        </div>
        {activeGroup ? (
          <div className="space-y-3">
            {groupMembers.map((member, i) => (
              <div key={member.id} className="group flex items-center gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/10 hover:border-white/20 transition-all">
                <div className={`w-8 h-8 rounded-lg ${c.bg} ${c.border} border flex items-center justify-center text-xs font-bold shrink-0 ${c.text}`}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-white text-sm">{member.name}</h4>
                  {member.rank_name && <p className={`text-xs ${c.text} mt-0.5`}>{member.rank_name}</p>}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => void moveMember(member.id, -1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronUp className="w-4 h-4" /></button>
                  <button onClick={() => void moveMember(member.id, 1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronDown className="w-4 h-4" /></button>
                  <button onClick={() => { setEditingMember(member); setShowMemberModal(true); }} className="p-1 hover:bg-white/10 rounded text-gray-400"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => void deleteMember(member.id)} className="p-1 hover:bg-red-500/20 rounded text-red-400"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
            {groupMembers.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500 bg-white/[0.02] border border-white/10 rounded-xl">
                <Users className="w-12 h-12 mb-3 opacity-30" />
                <p>لا يوجد أعضاء في هذا {label}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 bg-white/[0.02] border border-white/10 rounded-xl">
            <Users className="w-12 h-12 mb-3 opacity-30" />
            <p>اختر {label} لعرض أعضائه</p>
          </div>
        )}
      </div>

      {showGroupModal && (
        <GroupModal group={editingGroup} table={table} label={label} onClose={() => { setShowGroupModal(false); setEditingGroup(null); }} onSaved={() => { setShowGroupModal(false); setEditingGroup(null); void fetch(); }} />
      )}
      {showMemberModal && activeGroup && (
        <MemberModal member={editingMember} parentKey={parentKey} parentId={activeGroup} memberTable={memberTable} memberLabel={memberLabel} onClose={() => { setShowMemberModal(false); setEditingMember(null); }} onSaved={() => { setShowMemberModal(false); setEditingMember(null); void fetch(); }} />
      )}
    </div>
  );
}

function GroupModal({ group, table, label, onClose, onSaved }: { group: Sector | Gang | null; table: string; label: string; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(group?.name || '');
  const [icon, setIcon] = useState(group?.icon || 'Shield');
  const [saving, setSaving] = useState(false);
  const icons = ['Shield', 'Users', 'Building2', 'Swords', 'Crown', 'Car', 'Truck', 'FileText', 'AlertTriangle', 'Gamepad2', 'Scale', 'Crosshair', 'BookOpen'];

  async function save() {
    setSaving(true);
    let success = true;
    try {
      if (group) {
        const { error } = await supabase.from(table).update({ name, icon }).eq('id', group.id);
        if (error) {
          alert(`تعذر تعديل ${label}: ${error.message}`);
          success = false;
        }
      } else {
        const { data, error: selectError } = await supabase.from(table).select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
        if (selectError) {
          alert(`تعذر جلب ترتيب المجموعات: ${selectError.message}`);
          success = false;
        } else {
          const sortOrder = data ? data.sort_order + 1 : 0;
          const { error } = await supabase.from(table).insert({ name, icon, sort_order: sortOrder });
          if (error) {
            alert(`تعذر إضافة ${label}: ${error.message}`);
            success = false;
          }
        }
      }
    } catch (e) {
      alert(`حدث خطأ أثناء حفظ ${label}: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
      success = false;
    } finally {
      setSaving(false);
    }
    if (success) {
      onSaved();
    }
  }

  return (
    <Modal title={group ? `تعديل ${label}` : `${label} جديد`} onClose={onClose}>
      <div className="space-y-4">
        <Field label={`اسم ${label}`}>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" autoFocus />
        </Field>
        <Field label="الأيقونة">
          <div className="grid grid-cols-5 gap-2">
            {icons.map((ic) => (
              <button
                key={ic}
                onClick={() => setIcon(ic)}
                className={`p-3 rounded-lg border transition-all flex items-center justify-center ${icon === ic ? 'bg-amber-500/15 border-amber-500/40' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
              >
                <DynamicIcon name={ic} className={`w-5 h-5 ${icon === ic ? 'text-amber-500' : 'text-gray-400'}`} />
              </button>
            ))}
          </div>
        </Field>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !name} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300 transition-colors">إلغاء</button>
      </div>
      <style>{`.input{width:100%;padding:.75rem 1rem;background:#0a0a0f;border:1px solid rgba(255,255,255,.1);border-radius:.5rem;color:#fff;font-size:.875rem;transition:border-color .2s}.input:focus{outline:none;border-color:rgba(245,158,11,.5)}`}</style>
    </Modal>
  );
}

function MemberModal({
  member,
  parentKey,
  parentId,
  memberTable,
  memberLabel,
  onClose,
  onSaved,
}: {
  member: SectorMember | GangMember | null;
  parentKey: string;
  parentId: string;
  memberTable: string;
  memberLabel: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(member?.name || '');
  const [rankName, setRankName] = useState(member?.rank_name || '');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    let success = true;
    try {
      if (member) {
        const { error } = await supabase.from(memberTable).update({ name, rank_name: rankName }).eq('id', member.id);
        if (error) {
          alert(`تعذر تعديل ${memberLabel}: ${error.message}`);
          success = false;
        }
      } else {
        const { data, error: selectError } = await supabase.from(memberTable).select('sort_order').eq(parentKey, parentId).order('sort_order', { ascending: false }).limit(1).maybeSingle();
        if (selectError) {
          alert(`تعذر جلب ترتيب الأعضاء: ${selectError.message}`);
          success = false;
        } else {
          const sortOrder = data ? data.sort_order + 1 : 0;
          const { error } = await supabase.from(memberTable).insert({ name, rank_name: rankName, [parentKey]: parentId, sort_order: sortOrder });
          if (error) {
            alert(`تعذر إضافة ${memberLabel}: ${error.message}`);
            success = false;
          }
        }
      }
    } catch (e) {
      alert(`حدث خطأ أثناء حفظ ${memberLabel}: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
      success = false;
    } finally {
      setSaving(false);
    }
    if (success) {
      onSaved();
    }
  }

  return (
    <Modal title={member ? `تعديل ${memberLabel}` : `${memberLabel} جديد`} onClose={onClose}>
      <div className="space-y-4">
        <Field label={`اسم ${memberLabel}`}>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" autoFocus />
        </Field>
        <Field label="الرتبة">
          <input value={rankName} onChange={(e) => setRankName(e.target.value)} className="input" placeholder="مثال: قائد، نائب، عضو" />
        </Field>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !name} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300 transition-colors">إلغاء</button>
      </div>
      <style>{`.input{width:100%;padding:.75rem 1rem;background:#0a0a0f;border:1px solid rgba(255,255,255,.1);border-radius:.5rem;color:#fff;font-size:.875rem;transition:border-color .2s}.input:focus{outline:none;border-color:rgba(245,158,11,.5)}`}</style>
    </Modal>
  );
}

// ============ MANAGEMENT PANEL (dashboard) ============
function ManagementPanel() {
  const [items, setItems] = useState<ManagementMember[]>([]);
  const [editing, setEditing] = useState<ManagementMember | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetch = useCallback(async () => {
    const { data } = await supabase.from('management').select('*').order('sort_order', { ascending: true });
    setItems(data || []);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  async function del(id: string) {
    await supabase.from('management').delete().eq('id', id);
    fetch();
  }
  async function move(id: string, dir: number) {
    const sorted = [...items].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((m) => m.id === id);
    if (idx < 0) return;
    const swap = idx + dir;
    if (swap < 0 || swap >= sorted.length) return;
    const a = sorted[idx], b = sorted[swap];
    await Promise.all([
      supabase.from('management').update({ sort_order: b.sort_order }).eq('id', a.id),
      supabase.from('management').update({ sort_order: a.sort_order }).eq('id', b.id),
    ]);
    fetch();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">أعضاء الإدارة</h2>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-1 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-500 text-sm hover:bg-amber-500/20 transition-colors"
        >
          <Plus className="w-4 h-4" /> عضو جديد
        </button>
      </div>
      <div className="space-y-3">
        {items.map((member, i) => (
          <div key={member.id} className="group flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/10 hover:border-white/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-amber-500" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-white text-sm">{member.name}</h4>
              {member.rank_name && <p className="text-xs text-amber-400 mt-0.5">{member.rank_name}</p>}
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => move(member.id, -1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronUp className="w-4 h-4" /></button>
              <button onClick={() => move(member.id, 1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronDown className="w-4 h-4" /></button>
              <button onClick={() => { setEditing(member); setShowModal(true); }} className="p-1 hover:bg-white/10 rounded text-gray-400"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => del(member.id)} className="p-1 hover:bg-red-500/20 rounded text-red-400"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-gray-500 bg-white/[0.02] border border-white/10 rounded-xl">
            <Crown className="w-12 h-12 mb-3 opacity-30" />
            <p>لا يوجد أعضاء إدارة</p>
          </div>
        )}
      </div>
      {showModal && (
        <ManagementModal member={editing} onClose={() => { setShowModal(false); setEditing(null); }} onSaved={() => { setShowModal(false); setEditing(null); fetch(); }} />
      )}
    </div>
  );
}

function ManagementModal({ member, onClose, onSaved }: { member: ManagementMember | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(member?.name || '');
  const [rankName, setRankName] = useState(member?.rank_name || '');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    let success = true;
    try {
      if (member) {
        const { error } = await supabase.from('management').update({ name, rank_name: rankName }).eq('id', member.id);
        if (error) {
          alert(`تعذر تعديل العضو: ${error.message}`);
          success = false;
        }
      } else {
        const { data, error: selectError } = await supabase.from('management').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
        if (selectError) {
          alert(`تعذر جلب ترتيب أعضاء الإدارة: ${selectError.message}`);
          success = false;
        } else {
          const sortOrder = data ? data.sort_order + 1 : 0;
          const { error } = await supabase.from('management').insert({ name, rank_name: rankName, sort_order: sortOrder });
          if (error) {
            alert(`تعذر إضافة العضو: ${error.message}`);
            success = false;
          }
        }
      }
    } catch (e) {
      alert(`حدث خطأ أثناء حفظ العضو: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
      success = false;
    } finally {
      setSaving(false);
    }
    if (success) {
      onSaved();
    }
  }

  return (
    <Modal title={member ? 'تعديل عضو' : 'عضو جديد'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="الاسم">
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" autoFocus />
        </Field>
        <Field label="الرتبة">
          <input value={rankName} onChange={(e) => setRankName(e.target.value)} className="input" placeholder="مثال: مالك، مشرف، مراقب" />
        </Field>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !name} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300 transition-colors">إلغاء</button>
      </div>
      <style>{`.input{width:100%;padding:.75rem 1rem;background:#0a0a0f;border:1px solid rgba(255,255,255,.1);border-radius:.5rem;color:#fff;font-size:.875rem;transition:border-color .2s}.input:focus{outline:none;border-color:rgba(245,158,11,.5)}`}</style>
    </Modal>
  );
}

// ============ RANKS PANEL (dashboard) ============
function RanksPanel() {
  const [ranks, setRanks] = useState<Rank[]>([]);
  const [editing, setEditing] = useState<Rank | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetch = useCallback(async () => {
    const { data } = await supabase.from('ranks').select('*').order('sort_order', { ascending: true });
    setRanks(data || []);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  async function del(id: string) {
    await supabase.from('ranks').delete().eq('id', id);
    fetch();
  }
  async function move(id: string, dir: number) {
    const sorted = [...ranks].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((r) => r.id === id);
    if (idx < 0) return;
    const swap = idx + dir;
    if (swap < 0 || swap >= sorted.length) return;
    const a = sorted[idx], b = sorted[swap];
    await Promise.all([
      supabase.from('ranks').update({ sort_order: b.sort_order }).eq('id', a.id),
      supabase.from('ranks').update({ sort_order: a.sort_order }).eq('id', b.id),
    ]);
    fetch();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">رتب السيرفر</h2>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-1 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-500 text-sm hover:bg-amber-500/20 transition-colors"
        >
          <Plus className="w-4 h-4" /> رتبة جديدة
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ranks.map((rank) => (
          <div key={rank.id} className="group bg-white/[0.02] border border-white/10 rounded-xl p-5 hover:border-white/20 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center border" style={{ background: `${rank.color}15`, borderColor: `${rank.color}40` }}>
                  <Shield className="w-6 h-6" style={{ color: rank.color }} />
                </div>
                <div>
                  <h3 className="font-bold text-white">{rank.name}</h3>
                  {rank.is_default && <span className="text-xs text-green-400">افتراضية</span>}
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => move(rank.id, -1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronUp className="w-4 h-4" /></button>
                <button onClick={() => move(rank.id, 1)} className="p-1 hover:bg-white/10 rounded text-gray-400"><ChevronDown className="w-4 h-4" /></button>
                <button onClick={() => { setEditing(rank); setShowModal(true); }} className="p-1 hover:bg-white/10 rounded text-gray-400"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => del(rank.id)} className="p-1 hover:bg-red-500/20 rounded text-red-400"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {Object.entries(PERMISSION_LABELS).map(([key, label]) => (
                <span
                  key={key}
                  className={`text-xs px-2.5 py-1 rounded-full border ${
                    rank.permissions[key]
                      ? 'bg-green-500/10 border-green-500/20 text-green-400'
                      : 'bg-white/5 border-white/10 text-gray-500'
                  }`}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        ))}
        {ranks.length === 0 && <p className="text-gray-500 text-sm text-center py-8 col-span-2">لا توجد رتب</p>}
      </div>
      {showModal && (
        <RankModal rank={editing} onClose={() => { setShowModal(false); setEditing(null); }} onSaved={() => { setShowModal(false); setEditing(null); fetch(); }} />
      )}
    </div>
  );
}

function RankModal({ rank, onClose, onSaved }: { rank: Rank | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(rank?.name || '');
  const [color, setColor] = useState(rank?.color || '#6b7280');
  const [permissions, setPermissions] = useState<Record<string, boolean>>(rank?.permissions || {});
  const [isDefault, setIsDefault] = useState(rank?.is_default || false);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    let success = true;
    const perms: Record<string, boolean> = {};
    Object.keys(PERMISSION_LABELS).forEach((key) => { perms[key] = permissions[key] || false; });
    try {
      if (rank) {
        if (isDefault) {
          const { error: defaultErr } = await supabase.from('ranks').update({ is_default: false }).neq('id', rank.id);
          if (defaultErr) throw defaultErr;
        }
        const { error } = await supabase.from('ranks').update({ name, color, permissions: perms, is_default: isDefault }).eq('id', rank.id);
        if (error) throw error;
      } else {
        const { data, error: orderError } = await supabase.from('ranks').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
        if (orderError) throw orderError;
        const sortOrder = data ? data.sort_order + 1 : 0;
        if (isDefault) {
          const { error: defaultErr } = await supabase.from('ranks').update({ is_default: false }).neq('id', '00000000-0000-0000-0000-000000000000');
          if (defaultErr) throw defaultErr;
        }
        const { error } = await supabase.from('ranks').insert({ name, color, permissions: perms, is_default: isDefault, sort_order: sortOrder });
        if (error) throw error;
      }
    } catch (e) {
      alert(`تعذر حفظ الرتبة: ${e instanceof Error ? e.message : 'خطأ غير معروف'}`);
      success = false;
    } finally {
      setSaving(false);
    }
    if (success) {
      onSaved();
    }
  }

  return (
    <Modal title={rank ? 'تعديل رتبة' : 'رتبة جديدة'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="اسم الرتبة">
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" autoFocus />
        </Field>
        <Field label="لون الرتبة">
          <div className="flex flex-wrap gap-2">
            {RANK_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-9 h-9 rounded-lg border-2 transition-all ${color === c ? 'border-white scale-110' : 'border-transparent'}`}
                style={{ background: c }}
              />
            ))}
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-9 h-9 rounded-lg border border-white/10 bg-transparent cursor-pointer" />
          </div>
        </Field>
        <Field label="الصلاحيات">
          <div className="space-y-2">
            {Object.entries(PERMISSION_LABELS).map(([key, label]) => (
              <label key={key} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 hover:border-white/20 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  checked={permissions[key] || false}
                  onChange={(e) => setPermissions({ ...permissions, [key]: e.target.checked })}
                  className="w-4 h-4 accent-amber-500"
                />
                <span className="text-sm text-gray-200">{label}</span>
              </label>
            ))}
          </div>
        </Field>
        <label className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 cursor-pointer hover:border-white/20 transition-all">
          <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="w-4 h-4 accent-amber-500" />
          <span className="text-sm text-gray-200">رتبة افتراضية (يعطىها كل من يدخل الموقع)</span>
        </label>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={save} disabled={saving || !name} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-semibold rounded-lg transition-colors">
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
        <button onClick={onClose} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300 transition-colors">إلغاء</button>
      </div>
      <style>{`.input{width:100%;padding:.75rem 1rem;background:#0a0a0f;border:1px solid rgba(255,255,255,.1);border-radius:.5rem;color:#fff;font-size:.875rem;transition:border-color .2s}.input:focus{outline:none;border-color:rgba(245,158,11,.5)}`}</style>
    </Modal>
  );
}
