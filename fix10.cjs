const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const uploadComponent = `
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
      const safeName = \`\${Date.now()}-\${Math.random().toString(36).slice(2)}.\${extension}\`;
      const path = \`settings/\${safeName}\`;
      const { error } = await supabase.storage.from('site-media').upload(path, file, { upsert: false, contentType: file.type });
      if (error) throw error;
      const { data } = supabase.storage.from('site-media').getPublicUrl(path);
      onChange(data.publicUrl);
    } catch (error) {
      alert(\`تعذر رفع الصورة: \${error instanceof Error ? error.message : 'خطأ غير معروف'}\`);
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
`;

// Insert the new component right before SettingsPanel
const settingsPanelIndex = code.indexOf('function SettingsPanel');
if (settingsPanelIndex !== -1 && !code.includes('SettingsImageUpload')) {
  code = code.substring(0, settingsPanelIndex) + uploadComponent + '\n' + code.substring(settingsPanelIndex);
}

// Replace the inputs in SettingsPanel
code = code.replace(
  /<Field label="شعار السيرفر \(رابط صورة\)"[\s\S]*?<\/Field>/,
  '<SettingsImageUpload label="شعار السيرفر (صورة)" hint="ارفع صورة ليظهر كشعار في أعلى الموقع" value={form.logo_url} onChange={(v) => setForm({ ...form, logo_url: v })} />'
);

code = code.replace(
  /<Field label="صورة خلفية السيرفر \(Hero\)"[\s\S]*?<\/Field>/,
  '<SettingsImageUpload label="صورة خلفية السيرفر (Hero)" hint="ارفع صورة لتغيير الخلفية الرئيسية" value={form.hero_bg_url || \'\'} onChange={(v) => setForm({ ...form, hero_bg_url: v })} />'
);

code = code.replace(
  /<Field label="صورة خريطة السيرفر"[\s\S]*?<\/Field>/,
  '<SettingsImageUpload label="صورة خريطة السيرفر" hint="ارفع صورة ليظهر في قسم استكشف الخريطة" value={form.map_bg_url || \'\'} onChange={(v) => setForm({ ...form, map_bg_url: v })} />'
);

fs.writeFileSync('src/App.tsx', code);
console.log('Done adding upload fields to Settings Panel.');
