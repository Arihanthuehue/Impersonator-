import fs from 'fs';

const path = 'C:/Users/Admin/.gemini/antigravity-ide/brain/4686565b-71a8-4cb8-be7c-803255f97974/.system_generated/steps/677/content.md';
const html = fs.readFileSync(path, 'utf-8');

// Strip all HTML tags, script tags, style tags
let cleanText = html.replace(/<script[\s\S]*?<\/script>/gi, ' ');
cleanText = cleanText.replace(/<style[\s\S]*?<\/style>/gi, ' ');
cleanText = cleanText.replace(/<[^>]*>/g, ' ');

const lines = cleanText.split('\n').map(l => l.trim()).filter(l => l.length > 40);

console.log("Found lines count:", lines.length);
lines.forEach((l, i) => {
  console.log(`[${i+1}] ${l.substring(0, 150)}`);
});

