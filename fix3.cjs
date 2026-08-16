const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Update save logic to include new fields, but handle potential errors gracefully
code = code.replace(
  `      .update({
        server_ip: form.server_ip,
        discord_url: form.discord_url,
        logo_url: form.logo_url,
        admin_password: form.admin_password,
        server_name: form.server_name,
        server_description: form.server_description,
      })`,
  `      .update({
        server_ip: form.server_ip,
        discord_url: form.discord_url,
        logo_url: form.logo_url,
        admin_password: form.admin_password,
        server_name: form.server_name,
        server_description: form.server_description,
        ...(form.hero_bg_url !== undefined && { hero_bg_url: form.hero_bg_url }),
        ...(form.map_bg_url !== undefined && { map_bg_url: form.map_bg_url }),
      })`
);

// 2. Add input fields in the Dashboard
const fieldsInjection = `        <Field label="صورة خلفية السيرفر (Hero)" hint="ضع رابط صورة لتغيير الخلفية الرئيسية (اتركه فارغاً للافتراضي)">
          <input value={form.hero_bg_url || ''} onChange={(e) => setForm({ ...form, hero_bg_url: e.target.value })} placeholder="/assets/images/hero_bg.png" className="input" dir="ltr" />
        </Field>
        <Field label="صورة خريطة السيرفر" hint="ضع رابط صورة ليظهر في قسم استكشف الخريطة (اتركه فارغاً للافتراضي)">
          <input value={form.map_bg_url || ''} onChange={(e) => setForm({ ...form, map_bg_url: e.target.value })} placeholder="https://images.unsplash.com/..." className="input" dir="ltr" />
        </Field>
        <Field label="كلمة مرور لوحة التحكم"`;
code = code.replace('<Field label="كلمة مرور لوحة التحكم"', fieldsInjection);

// 3. Render the Hero background
// Find the exact line in Hero Section: <div className="absolute inset-0 bg-cover bg-center opacity-[0.35]" style={{ backgroundImage: `url('/assets/images/hero_bg.png')` }} />
code = code.replace(
  `<div className="absolute inset-0 bg-cover bg-center opacity-[0.35]" style={{ backgroundImage: \`url('/assets/images/hero_bg.png')\` }} />`,
  `<div className="absolute inset-0 bg-cover bg-center opacity-[0.35]" style={{ backgroundImage: \`url('\${settings?.hero_bg_url || '/assets/images/hero_bg.png'}')\` }} />`
);

// 4. Render the Map background
// Find: <div className="absolute inset-0 bg-cover bg-center opacity-[0.15]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=400')" }} />
code = code.replace(
  `<div className="absolute inset-0 bg-cover bg-center opacity-[0.15]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=400')" }} />`,
  `<div className="absolute inset-0 bg-cover bg-center opacity-[0.15]" style={{ backgroundImage: \`url('\${settings?.map_bg_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=400'}')\` }} />`
);

fs.writeFileSync('src/App.tsx', code);
console.log('App.tsx dashboard updated successfully');
