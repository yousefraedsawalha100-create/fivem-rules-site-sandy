const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const heroStartMarker = '{/* 1. CINEMATIC HERO SECTION */}';
const heroEndMarker = '{/* 2. LIVE STATS */}';

const start = code.indexOf(heroStartMarker);
const end = code.indexOf(heroEndMarker);

if (start !== -1 && end !== -1) {
  const newHero = `{/* 1. CINEMATIC HERO SECTION */}
                <section className="relative rounded-3xl border border-[#232428] overflow-hidden min-h-[500px] flex flex-col justify-center p-8 md:p-12 shadow-2xl">
                  <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-luminosity" style={{ backgroundImage: \`url('\${settings?.hero_bg_url || '/assets/images/hero_bg.png'}')\` }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/60 to-black/30 z-10" />
                  
                  <div className="relative z-20 w-full flex flex-col items-center justify-center text-center mt-6">
                    <span className="inline-block text-[11px] font-bold text-[#E0B14B] border border-[#E0B14B]/40 rounded-full px-6 py-2 mb-6 bg-black/50 backdrop-blur-md shadow-[0_0_15px_rgba(224,177,75,0.1)]">
                      مرحباً بك في مدينة ساندي...
                    </span>
                    <h2 className="text-6xl md:text-8xl font-black text-white tracking-tight mb-4 font-mono drop-shadow-2xl">
                      ساندي <span className="text-[#E0B14B]">RP</span>
                    </h2>
                    <h3 className="text-xl md:text-3xl font-black text-white mb-4 drop-shadow-lg">أقوى تجربة رول بلاي عربية</h3>
                    <p className="text-xs md:text-sm text-zinc-400 font-bold mb-10 tracking-wide">
                      مجتمع متكامل • قوانين عادلة • بيئة واقعية
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6 w-full sm:w-auto">
                      <button 
                        onClick={() => setActiveTab('rules')}
                        className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl text-sm font-bold border border-white/10 bg-[#0A0A0F]/80 text-white hover:bg-white/10 transition backdrop-blur-md"
                      >
                        <BookOpen className="w-5 h-5" />
                        <span>القوانين</span>
                      </button>
                      <button 
                        onClick={handleCopyIp}
                        className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-10 py-3.5 rounded-xl text-sm font-black bg-[#E0B14B] hover:bg-[#C9972F] text-[#0A0A0F] transition shadow-[0_0_20px_rgba(224,177,75,0.2)] hover:shadow-[0_0_30px_rgba(224,177,75,0.4)] hover:-translate-y-0.5"
                      >
                        <Gamepad2 className="w-5 h-5" />
                        <span>اتصل بالسيرفر</span>
                      </button>
                      <a 
                        href={settings.discord_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl text-sm font-bold border border-white/10 bg-[#0A0A0F]/80 text-white hover:bg-white/10 transition backdrop-blur-md"
                      >
                        <MessageCircle className="w-5 h-5" />
                        <span>دخول الديسكورد</span>
                      </a>
                    </div>
                    <div className="mt-12 animate-bounce">
                      <ChevronDown className="w-6 h-6 text-[#E0B14B]/50" />
                    </div>
                  </div>
                </section>

                `;
  code = code.substring(0, start) + newHero + code.substring(end);
}

fs.writeFileSync('src/App.tsx', code);
console.log('Hero section updated exactly to mockup.');
