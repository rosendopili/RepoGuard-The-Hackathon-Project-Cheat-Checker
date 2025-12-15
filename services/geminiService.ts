import { GoogleGenAI, Type, Schema } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: "A score from 1 to 10 indicating the likelihood of plagiarism. 10 is high likelihood, 1 is low.",
    },
    reasoning: {
      type: Type.STRING,
      description: "A concise explanation of why this score was given.",
    },
    verificationSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of manual steps to verify the plagiarism if the score is high (above 4).",
    },
  },
  required: ["score", "reasoning", "verificationSteps"],
};

export const analyzeRepoContent = async (
  name: string,
  description: string,
  readme: string
) => {
  try {
    // Truncate README to avoid token limits if it's huge
    const truncatedReadme = readme.substring(0, 15000); 

    const prompt = `
      You are an expert academic integrity and code plagiarism detector. 
      Analyze the following GitHub repository information.
      
      Project Name: ${name}
      Description: ${description}
      README Content:
      ---
      ${truncatedReadme}
      ---
      
      Look for these specific indicators of plagiarism or low-effort copying:
      1. Boilerplate code typical of generic "create-react-app" or starter templates without modification.
      2. Text that matches popular tutorial introductions (e.g., "In this tutorial we will build...").
      3. "Lorem Ipsum" or default placeholder text left in the README.
      4. A mismatch between a complex title and a very simple or empty README.
      5. Generic AI-generated project descriptions.
      6. Check code within the repository against existing code on GitHub. 
      
      Assign a score from 1 (Original/Authentic) to 10 (Highly Suspicious/Plagiarized).
      If there is very little information (e.g. empty readme), assign a medium-high risk score (e.g. 5-7) and note "Insufficient evidence of work".
      
      Provide line-by-line recommendations for manual verification.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      score: 0,
      reasoning: "Analysis failed due to AI service error.",
      verificationSteps: ["Retry analysis later."]
    };
  }
};
