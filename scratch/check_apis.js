import fs from 'fs';

const path = 'C:/Users/Admin/.gemini/antigravity-ide/brain/4686565b-71a8-4cb8-be7c-803255f97974/.system_generated/steps/677/content.md';
const html = fs.readFileSync(path, 'utf-8');

console.log("Searching for APIs, feeds, next data, scripts...");
const urls = [];
const regex = /(https?:\/\/[^\s"'`>]+)/g;
let match;
while ((match = regex.exec(html)) !== null) {
  const url = match[1];
  if (url.includes("api") || url.includes("feed") || url.includes("json") || url.includes("ajax") || url.includes("service")) {
    if (!urls.includes(url)) {
      urls.push(url);
    }
  }
}

urls.forEach(u => console.log(u));
