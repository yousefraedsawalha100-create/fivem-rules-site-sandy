const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const start = code.indexOf('{/* Categories */}');
const endStr = '                  </div>\n                </div>\n                {/* 4. GETTING STARTED GUIDE */}';
const end = code.indexOf(endStr);

if (start !== -1 && end !== -1) {
  const newSection = `                  {/* Books Library */}
                  <div className="xl:col-span-8 order-first xl:order-last bg-[#111116] border border-[#232428] rounded-xl p-6 shadow-sm overflow-hidden">
                    <div className="scale-[0.85] origin-top">
                      <BooksPublicView books={books} />
                    </div>
`;
  code = code.substring(0, start) + newSection + code.substring(end);
  fs.writeFileSync('src/App.tsx', code);
  console.log('Replaced successfully');
} else {
  console.log('Could not find start or end', start, end);
}
