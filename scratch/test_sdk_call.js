import { generateArticle } from "../src/utils/gemini.js";

const apiKey = "AIzaSyDbuCQMzKu8EHI-6_uD5PDPnV4uCNiJfqA";

async function test() {
  console.log("Testing generateArticle with optimized Gemini SDK call...");
  try {
    const result = await generateArticle({
      provider: "gemini",
      apiKey: apiKey,
      topic: "भारत ने एंटी-ड्रोन सिस्टम विकसित किया",
      onRetry: (retriesLeft, delay, totalRetries) => {
        console.warn(`Retry callback: ${retriesLeft} retries left, delay ${delay}ms, total ${totalRetries}`);
      }
    });
    console.log("Success! Output:");
    console.log(result);
  } catch (error) {
    console.error("Error during generation:", error);
  }
}

test();
