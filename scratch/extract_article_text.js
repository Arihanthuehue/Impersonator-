import fs from 'fs';

function findJsonState(html) {
  // Let's find script tags
  const scripts = [];
  const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    const text = match[1].trim();
    if (text.includes("story") || text.includes("initial") || text.includes("__NEXT_DATA__") || text.includes("window.")) {
      scripts.push(text.substring(0, 300) + "...");
    }
  }
  return scripts;
}

const files = [
  { name: 'Suryastra Rocket', path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/4686565b-71a8-4cb8-be7c-803255f97974/.system_generated/steps/677/content.md' }
];

for (const file of files) {
  try {
    const html = fs.readFileSync(file.path, 'utf-8');
    const scripts = findJsonState(html);
    console.log(`\n=================== ${file.name} ===================`);
    console.log(`FOUND ${scripts.length} INTERESTING SCRIPTS:`);
    scripts.forEach((s, i) => {
      console.log(`[${i+1}] ${s}`);
    });
  } catch (err) {
    console.error(`Error reading ${file.name}:`, err.message);
  }
}
