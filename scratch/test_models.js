import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyDbuCQMzKu8EHI-6_uD5PDPnV4uCNiJfqA";

async function main() {
  try {
    console.log("Initializing GoogleGenerativeAI client...");
    const genAI = new GoogleGenerativeAI(API_KEY);
    
    // We can list models using a standard fetch or SDK
    console.log("Calling listModels...");
    // Let's do a direct fetch to generative language API to list models, which is extremely robust
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
    const data = await response.json();
    
    if (data.error) {
      console.error("API returned error:", data.error);
      return;
    }
    
    console.log("Available models for this API key:");
    if (data.models && data.models.length > 0) {
      data.models.forEach(model => {
        console.log(`- ${model.name} (${model.displayName}) - supports: ${model.supportedGenerationMethods.join(", ")}`);
      });
    } else {
      console.log("No models returned in response:", data);
    }
  } catch (err) {
    console.error("Failed to list models:", err);
  }
}

main();
