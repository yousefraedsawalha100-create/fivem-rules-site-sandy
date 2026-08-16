const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const topBarStart = code.indexOf('{/* TOP GLOBAL CONTROLLER BAR */}');
const heroEnd = code.indexOf('{/* 3. SPLIT MAIN COLUMNS SECTION */}');

if (topBarStart !== -1 && heroEnd !== -1) {
  const replacement = `{/* TOP GLOBAL CONTROLLER BAR & HERO (INTEGRATED) */}
          {activeTab === 'home' && (
            <div className="absolute top-0 left-0 right-0 h-[600px] -z-10 overflow-hidden rounded-b-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.8)] border-b border-[#232428]">
              <div className="absolute inset-0 bg-cover bg-center opacity-100" style={{ backgroundImage: \`url('\${settings?.hero_bg_url || '/assets/images/hero_bg.png'}')\` }} />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F]/60 via-[#0A0A0F]/20 to-[#0A0A0F]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/50 to-transparent" />
            </div>
          )}

          <div className={\`flex flex-col md:flex-row gap-4 items-center justify-between mb-8 pb-4 relative z-20 \${activeTab === 'home' ? '' : 'border-b border-[#232428]'}\`}>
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

                `;
  
  code = code.substring(0, topBarStart) + replacement + code.substring(heroEnd);
  fs.writeFileSync('src/App.tsx', code);
  console.log('Successfully fixed the layout and hero background opacity!');
} else {
  console.log('Could not find the start or end tags.');
}
