const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Define the missing HOMEPAGE_CATEGORIES if it was deleted
if (!code.includes('const HOMEPAGE_CATEGORIES')) {
  const injection = `
const HOMEPAGE_CATEGORIES = [
  { id: 'police', name: 'الشرطة', desc: 'القوانين واللوائح الخاصة بالشرطة', icon: Shield, count: '28 قانون', img: '/library/police.jpg', color: 'text-blue-400', iconBg: 'bg-blue-500/20' },
  { id: 'ems', name: 'الإسعاف', desc: 'جميع قوانين قسم الإسعاف', icon: HeartPulse, count: '16 قانون', img: '/library/ems.jpg', color: 'text-red-400', iconBg: 'bg-red-500/20' },
  { id: 'gangs', name: 'العصابات', desc: 'قوانين العصابات والمنظمات', icon: Skull, count: '22 قانون', img: '/library/gangs.jpg', color: 'text-purple-400', iconBg: 'bg-purple-500/20' },
  { id: 'judiciary', name: 'القضاء', desc: 'قوانين المحاكم والقضاء', icon: Scale, count: '12 قانون', img: '/library/judiciary.jpg', color: 'text-amber-400', iconBg: 'bg-amber-500/20' },
  { id: 'management', name: 'الإدارة', desc: 'قوانين الإدارة والقيادة', icon: Crown, count: '14 قانون', img: '/library/management.jpg', color: 'text-indigo-400', iconBg: 'bg-indigo-500/20' },
  { id: 'constitution', name: 'الدستور', desc: 'الدستور والقوانين الأساسية', icon: Book, count: '8 قوانين', img: '/library/constitution.jpg', color: 'text-[#E0B14B]', iconBg: 'bg-[#E0B14B]/20' },
];

export default function App() {`;
  code = code.replace('export default function App() {', injection);
}

// Ensure HeartPulse is imported
if (!code.includes('HeartPulse')) {
  code = code.replace(/Heart,/g, 'Heart, HeartPulse,');
}

// Replace the BooksPublicView block with the Grid
const start = code.indexOf('{/* Books Library */}');
const endStr = '                  </div>\n                </div>\n                {/* 4. GETTING STARTED GUIDE */}';
const end = code.indexOf(endStr);

if (start !== -1 && end !== -1) {
  const newSection = `                  {/* Categories */}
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
                          <div className="absolute inset-0 bg-cover bg-center opacity-[0.35] group-hover:scale-105 group-hover:opacity-60 transition-all duration-500" style={{ backgroundImage: \`url('\${cat.img}')\` }} />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/80 to-transparent" />
                          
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
`;
  code = code.substring(0, start) + newSection + code.substring(end);
}

fs.writeFileSync('src/App.tsx', code);
console.log('App.tsx updated');
