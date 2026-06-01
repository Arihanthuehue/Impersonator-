import fs from 'fs';

const path = 'C:/Users/Admin/.gemini/antigravity-ide/brain/4686565b-71a8-4cb8-be7c-803255f97974/.system_generated/steps/677/content.md';
const html = fs.readFileSync(path, 'utf-8');

console.log("Last 500 characters of the file:");
console.log(html.substring(html.length - 500));
