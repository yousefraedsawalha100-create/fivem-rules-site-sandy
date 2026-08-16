const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Remove the HOMEPAGE_CATEGORIES if it exists (so we can recreate it cleanly)
if (code.includes('const HOMEPAGE_CATEGORIES = [')) {
  const startIndex = code.indexOf('const HOMEPAGE_CATEGORIES = [');
  const endIndex = code.indexOf('];\n', startIndex) + 3;
  if (endIndex > 3) {
    code = code.substring(0, startIndex) + code.substring(endIndex);
  }
}

// 2. Add HOMEPAGE_CATEGORIES using /assets/images/card_*.png
const injection = `
const HOMEPAGE_CATEGORIES = [
  { id: 'police', name: 'الشرطة', desc: 'القوانين واللوائح الخاصة بالشرطة', icon: Shield, count: '28 قانون', img: '/assets/images/card_police.png', color: 'text-blue-400', iconBg: 'bg-blue-500/20' },
  { id: 'ems', name: 'الإسعاف', desc: 'جميع قوانين قسم الإسعاف', icon: HeartPulse, count: '16 قانون', img: '/assets/images/card_ems.png', color: 'text-red-400', iconBg: 'bg-red-500/20' },
  { id: 'gangs', name: 'العصابات', desc: 'قوانين العصابات والمنظمات', icon: Skull, count: '22 قانون', img: '/assets/images/card_gangs.png', color: 'text-purple-400', iconBg: 'bg-purple-500/20' },
  { id: 'judiciary', name: 'القضاء', desc: 'قوانين المحاكم والقضاء', icon: Scale, count: '12 قانون', img: '/assets/images/card_judiciary.png', color: 'text-amber-400', iconBg: 'bg-amber-500/20' },
  { id: 'management', name: 'الإدارة', desc: 'قوانين الإدارة والقيادة', icon: Crown, count: '14 قانون', img: '/assets/images/card_management.png', color: 'text-indigo-400', iconBg: 'bg-indigo-500/20' },
  { id: 'constitution', name: 'الدستور', desc: 'الدستور والقوانين الأساسية', icon: Book, count: '8 قوانين', img: '/assets/images/card_constitution.png', color: 'text-[#E0B14B]', iconBg: 'bg-[#E0B14B]/20' },
];

export default function App() {`;
code = code.replace('export default function App() {', injection);


// 3. Replace the BooksPublicView block with the Grid (fully opaque and clear)
const startMarker = '{/* Categories / Books Library */}';
const endMarker = '{/* 4. GETTING STARTED GUIDE */}';
const start = code.indexOf(startMarker);
const end = code.indexOf(endMarker);

if (start !== -1 && end !== -1) {
  const newSection = `{/* Categories */}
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
                          className="group relative bg-[#111116] border border-[#232428] rounded-xl cursor-pointer hover:border-[#E0B14B]/50 hover:shadow-[0_0_30px_rgba(224,177,75,0.15)] transition-all duration-300 h-64 flex flex-col justify-end text-center p-3 overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-cover bg-center opacity-100 group-hover:scale-105 transition-transform duration-500" style={{ backgroundImage: \`url('\${cat.img}')\` }} />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                          
                          <div className="relative z-10 flex flex-col items-center">
                            <div className={\`w-10 h-10 rounded-full flex items-center justify-center mb-2 \${cat.iconBg} \${cat.color}\`}>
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
                
                `;
  code = code.substring(0, start) + newSection + code.substring(end);
}

fs.writeFileSync('src/App.tsx', code);
console.log('App.tsx updated to 6-cards grid with full opacity images.');
