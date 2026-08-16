const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('Heart,')) {
    code = code.replace('Copy,', 'Copy,\n  Heart,\n  Skull,\n  Activity,');
}

const catRegex = /const HOMEPAGE_CATEGORIES = \[[\s\S]*?\];/;
const newCats = `const HOMEPAGE_CATEGORIES = [
    { id: 'police', name: 'الشرطة', desc: 'القوانين واللوائح الخاصة بالشرطة', icon: Shield, count: '28 قانون', img: 'https://images.unsplash.com/photo-1555985202-12975b0235dc?q=80&w=400&h=600&fit=crop', color: 'text-blue-400', iconBg: 'bg-blue-500/20' },
    { id: 'ems', name: 'الإسعاف', desc: 'جميع قوانين قسم الإسعاف', icon: Heart, count: '16 قانون', img: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?q=80&w=400&h=600&fit=crop', color: 'text-red-400', iconBg: 'bg-red-500/20' },
    { id: 'gangs', name: 'العصابات', desc: 'قوانين العصابات والمنظمات', icon: Skull, count: '22 قانون', img: 'https://images.unsplash.com/photo-1506509748680-366fb8167ce9?q=80&w=400&h=600&fit=crop', color: 'text-purple-400', iconBg: 'bg-purple-500/20' },
    { id: 'judiciary', name: 'القضاء', desc: 'قوانين المحاكم والقضاء', icon: Scale, count: '12 قانون', img: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=400&h=600&fit=crop', color: 'text-amber-400', iconBg: 'bg-amber-500/20' },
    { id: 'management', name: 'الإدارة', desc: 'قوانين الإدارة والقيادة', icon: Crown, count: '14 قانون', img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&h=600&fit=crop', color: 'text-purple-400', iconBg: 'bg-purple-500/20' },
    { id: 'constitution', name: 'الدستور', desc: 'الدستور والقوانين الأساسية', icon: BookOpen, count: '8 قوانين', img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=400&h=600&fit=crop', color: 'text-amber-400', iconBg: 'bg-amber-500/20' },
  ];`;
code = code.replace(catRegex, newCats);

const asideRegex = /<aside className="hidden md:flex fixed top-0 bottom-0 right-0 z-30 w-80 bg-\[#121317\]\/95 border-l border-\[#232428\] backdrop-blur-2xl flex-col justify-between p-6 carbon-stripes">[\s\S]*?<\/aside>/;
const newAside = `<aside className="hidden md:flex fixed top-0 bottom-0 right-0 z-30 w-[260px] bg-[#0A0A0F] border-l border-[#232428] flex-col justify-between pt-8 pb-4 px-4 overflow-y-auto">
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
                  className={\`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-lg text-[13px] font-bold transition-all duration-300 \${
                    isActive 
                      ? 'border border-[#E0B14B] text-[#E0B14B] bg-[#E0B14B]/10' 
                      : 'border border-transparent text-[#A0A3AD] hover:text-white hover:bg-white/5'
                  }\`}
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
      </aside>`;
code = code.replace(asideRegex, newAside);

code = code.replace(/md:mr-80/g, 'md:mr-[260px]');
code = code.replace('pt-24 pb-28 md:py-8 px-4 md:px-10', 'pt-24 pb-28 md:py-6 px-4 md:px-8 max-w-[1400px] mx-auto');

const heroRegex = /<section className="relative rounded-\[1\.5rem\] border border-\[#232428\] overflow-hidden min-h-\[440px\] flex items-center p-8 md:p-12 shadow-2xl shimmer-hover">[\s\S]*?<\/section>/;
const newHero = `<section className="relative rounded-2xl border border-[#232428] overflow-hidden min-h-[380px] flex flex-col justify-center p-8 md:p-12 shadow-2xl">
                  <div className="absolute inset-0 bg-cover bg-center opacity-[0.35]" style={{ backgroundImage: \`url('https://images.unsplash.com/photo-1605806616949-1e87b487cb2a?q=80&w=1600&auto=format&fit=crop')\` }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/50 to-transparent z-10" />
                  
                  <div className="relative z-20 w-full flex flex-col items-center justify-center text-center mt-4">
                    <span className="inline-block text-[10px] font-bold text-[#E0B14B] border border-[#E0B14B]/30 rounded-full px-4 py-1 mb-4 bg-[#E0B14B]/5 backdrop-blur-md">
                      مرحباً بك في مدينة ساندي...
                    </span>
                    <h2 className="text-5xl md:text-7xl font-black text-white tracking-tight mb-2 font-mono">
                      ساندي <span className="text-[#E0B14B]">RP</span>
                    </h2>
                    <h3 className="text-lg md:text-xl font-black text-white mb-3">أقوى تجربة رول بلاي عربية</h3>
                    <p className="text-[11px] md:text-xs text-zinc-400 font-bold mb-8">
                      مجتمع متكامل • قوانين عادلة • بيئة واقعية
                    </p>
                    <div className="flex flex-wrap justify-center gap-3.5">
                      <button 
                        onClick={() => setActiveTab('rules')}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold border border-[#232428] bg-[#0A0A0F]/80 text-white hover:bg-white/5 transition backdrop-blur-md"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>القوانين</span>
                      </button>
                      <button 
                        onClick={handleCopyIp}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-black bg-gradient-to-r from-[#E0B14B] to-[#C9972F] text-[#0A0A0F] transition hover:opacity-90"
                      >
                        <Gamepad2 className="w-4 h-4" />
                        <span>اتصل بالسيرفر</span>
                      </button>
                      <a 
                        href={settings.discord_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold border border-[#232428] bg-[#0A0A0F]/80 text-white hover:bg-white/5 transition backdrop-blur-md"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>دخول الديسكورد</span>
                      </a>
                    </div>
                    <div className="mt-8 animate-bounce">
                      <ChevronDown className="w-5 h-5 text-[#E0B14B]/50" />
                    </div>
                  </div>
                </section>`;
code = code.replace(heroRegex, newHero);

const statsRegex = /<section className="grid grid-cols-2 md:grid-cols-5 gap-4">[\s\S]*?<\/section>/;
const newStats = `<section className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {[
                    { label: 'اللاعبين الآن', val: '128', sub: 'متصل', color: 'text-purple-400', bg: 'bg-purple-500/10', icon: Users },
                    { label: 'الشرطة', val: '24', sub: 'متصل', color: 'text-blue-400', bg: 'bg-blue-500/10', icon: Shield },
                    { label: 'الإسعاف', val: '18', sub: 'متصل', color: 'text-red-400', bg: 'bg-red-500/10', icon: Heart },
                    { label: 'العصابات', val: '8', sub: 'نشطة', color: 'text-amber-400', bg: 'bg-amber-500/10', icon: Swords },
                    { label: 'إستقرار السيرفر', val: '99.9%', sub: 'Uptime', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: Activity },
                  ].map((stat, idx) => (
                    <div 
                      key={idx}
                      className="p-4 rounded-xl bg-[#111116] border border-[#232428] flex items-center justify-between shadow-sm"
                    >
                      <div className="text-right">
                        <p className="text-[10px] text-zinc-400 font-bold mb-1">{stat.label}</p>
                        <p className="text-lg font-black text-white font-mono leading-none mb-1">{stat.val}</p>
                        <p className="text-[9px] text-zinc-500 font-bold">{stat.sub}</p>
                      </div>
                      <div className={\`w-10 h-10 rounded-full flex items-center justify-center \${stat.bg} \${stat.color} shrink-0\`}>
                        <stat.icon className="w-4.5 h-4.5" />
                      </div>
                    </div>
                  ))}
                </section>`;
code = code.replace(statsRegex, newStats);

const splitRegex = /<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">[\s\S]*?<\/div>\s*<\/div>/;
const newSplit = `<div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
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
                              <span className={\`text-[9px] font-bold px-1.5 py-0.5 rounded border \${upd.tagClass}\`}>{upd.tag}</span>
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
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                      {HOMEPAGE_CATEGORIES.map((cat, idx) => (
                        <div
                          key={cat.id}
                          onClick={() => {
                            if (cat.id === 'constitution') setActiveTab('constitution');
                            else {
                              setActiveTab('rules');
                            }
                          }}
                          className="group relative bg-[#111116] border border-[#232428] rounded-xl cursor-pointer hover:border-[#E0B14B]/30 transition-all duration-300 h-64 flex flex-col justify-end text-center p-3 overflow-hidden shadow-sm"
                        >
                          <div className="absolute inset-0 bg-cover bg-center opacity-40 group-hover:scale-105 group-hover:opacity-60 transition-all duration-500" style={{ backgroundImage: \`url('\${cat.img}')\` }} />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/90 to-transparent" />
                          
                          <div className="relative z-10 flex flex-col items-center">
                            <div className={\`w-10 h-10 rounded-full flex items-center justify-center mb-2 \${cat.iconBg} \${cat.color}\`}>
                              <cat.icon className="w-5 h-5" />
                            </div>
                            <h4 className="text-[13px] font-black text-white mb-0.5">{cat.name}</h4>
                            <p className="text-[8px] text-zinc-400 mb-2 leading-tight h-[20px]">{cat.desc}</p>
                            <span className="text-[9px] text-zinc-500 font-bold">{cat.count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>`;
code = code.replace(splitRegex, newSplit);

const gettingStartedRegex = /<section className="p-6 md:p-8 bg-\[#121317\]\/30 border border-\[#232428\] rounded-\[1\.5rem\] relative overflow-hidden">[\s\S]*?<\/section>/;
const newGettingStarted = `<div className="flex flex-col xl:flex-row gap-4 mt-6">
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
                    <div className="absolute inset-0 bg-cover bg-center opacity-[0.15]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=400')" }} />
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
                </div>`;
code = code.replace(gettingStartedRegex, newGettingStarted);

code = code.replace(/bg-\[#121317\]\/40 border border-\[#232428\]/g, 'bg-[#111116] border border-[#232428]');

// Navbar Search matching the image
const searchNavRegex = /<div className="flex items-center bg-\[#1A1B20\] border border-\[#232428\] rounded-lg px-3 py-1\.5 w-64 md:w-80">[\s\S]*?<\/div>/;
const newSearchNav = `<div className="flex items-center bg-[#111116] border border-[#232428] rounded-xl px-3 py-2.5 w-64 md:w-[350px]">
              <Search className="w-4 h-4 text-zinc-500 ml-2" />
              <input
                type="text"
                placeholder="ابحث عن قانون أو قسم..."
                className="bg-transparent border-none outline-none text-xs text-white placeholder-zinc-500 w-full text-right"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowSearchSuggestions(true)}
              />
              <span className="text-[9px] font-mono text-zinc-600 bg-white/5 px-1.5 py-0.5 rounded border border-white/5 ml-auto">⌘K</span>
            </div>`;
code = code.replace(searchNavRegex, newSearchNav);

fs.writeFileSync('src/App.tsx', code);
