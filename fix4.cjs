const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Lighten the gradient in BookCard
code = code.replace(
  '<div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />',
  '<div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />'
);

// 2. Replace Categories grid with BooksPublicView
// The Categories grid is between {/* Categories */} and {/* 4. GETTING STARTED GUIDE */}
const startMarker = '{/* Categories */}';
const endMarker = '{/* 4. GETTING STARTED GUIDE */}';
const start = code.indexOf(startMarker);
const end = code.indexOf(endMarker);

if (start !== -1 && end !== -1) {
  const replacement = `{/* Categories / Books Library */}
                  <div className="xl:col-span-8 order-first xl:order-last">
                    <BooksPublicView books={books} />
                  </div>
                </div>
                
                `;
  code = code.substring(0, start) + replacement + code.substring(end);
}

fs.writeFileSync('src/App.tsx', code);
console.log('Done reverting to BooksPublicView and fixing transparency.');
