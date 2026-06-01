import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = "AIzaSyDbuCQMzKu8EHI-6_uD5PDPnV4uCNiJfqA";

async function main() {
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const modelInstance = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });
    console.log("Calling generateContent...");
    const result = await modelInstance.generateContent("Say hello!");
    console.log("Response:", result.response.text());
  } catch (error) {
    console.error("Direct call failed with error:");
    console.error(error);
  }
}

main();
