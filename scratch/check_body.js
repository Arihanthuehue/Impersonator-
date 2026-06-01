import fs from 'fs';

const path = 'C:/Users/Admin/.gemini/antigravity-ide/brain/4686565b-71a8-4cb8-be7c-803255f97974/.system_generated/steps/677/content.md';
const html = fs.readFileSync(path, 'utf-8');

const bodyIdx = html.indexOf("<body");
if (bodyIdx !== -1) {
  let remainder = html.substring(bodyIdx);
  remainder = remainder.replace(/<script[\s\S]*?<\/script>/gi, ' ');
  remainder = remainder.replace(/<style[\s\S]*?<\/style>/gi, ' ');
  remainder = remainder.replace(/<[^>]*>/g, ' ');
  
  // Replace multiple spaces with a single space
  remainder = remainder.replace(/\s+/g, ' ');
  console.log("Remainder length:", remainder.length);
  console.log(remainder.substring(0, 1000));
} else {
  console.log("No <body found");
}
