import fs from 'fs';
import readline from 'readline';

const logPath = 'C:/Users/Admin/.gemini/antigravity-ide/brain/4686565b-71a8-4cb8-be7c-803255f97974/.system_generated/logs/transcript.jsonl';

async function main() {
  const fileStream = fs.createReadStream(logPath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  console.log("=== Searching for User Requests containing external links ===");
  for await (const line of rl) {
    try {
      const obj = JSON.parse(line);
      if (obj.step_index === 0) continue;
      if (obj.source === 'USER_EXPLICIT' || obj.type === 'USER_INPUT') {
        const text = obj.content || "";
        // Search specifically for standard sharing domains or URLs (http/https)
        if (text.includes("http://") || text.includes("https://") || text.includes("drive.google.com") || text.includes("github.com") || text.includes("dropbox.com") || text.includes("vercel.app") || text.includes("netlify.app")) {
          console.log(`\n--- Step ${obj.step_index} (${obj.created_at}) ---`);
          console.log(text.trim());
        }
      }
    } catch (e) {
      // Ignored
    }
  }
}

main();
