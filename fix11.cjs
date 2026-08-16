const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const targetStr = `{activeTab === 'home' && (
            <div className="absolute top-0 left-0 right-0 h-[600px] -z-10 overflow-hidden rounded-b-3xl">
              <div className="absolute inset-0 bg-cover bg-center opacity-60 mix-blend-luminosity" style={{ backgroundImage: \`url('\${settings?.hero_bg_url || '/assets/images/hero_bg.png'}')\` }} />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F]/90 via-[#0A0A0F]/40 to-[#0A0A0F]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-transparent to-transparent" />
            </div>
          )}`;

const replacementStr = `{activeTab === 'home' && (
            <div className="absolute top-0 left-0 right-0 h-[600px] -z-10 overflow-hidden rounded-b-3xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] border-b border-white/5">
              <div className="absolute inset-0 bg-cover bg-center opacity-100" style={{ backgroundImage: \`url('\${settings?.hero_bg_url || '/assets/images/hero_bg.png'}')\` }} />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F]/60 via-[#0A0A0F]/20 to-[#0A0A0F]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/50 to-transparent" />
            </div>
          )}`;

code = code.replace(targetStr, replacementStr);
fs.writeFileSync('src/App.tsx', code);
console.log('Done tweaking hero background visibility.');
