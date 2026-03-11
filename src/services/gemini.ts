import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const getApiKey = () => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('CUSTOM_GEMINI_API_KEY');
    if (saved) return saved;
  }
  return process.env.GEMINI_API_KEY || "";
};

const getAI = () => new GoogleGenAI({ apiKey: getApiKey() });

export interface RepairResult {
  title: string;
  platform: string;
  link: string;
  description: string;
}

export interface RepairSolution {
  videos: RepairResult[];
  hardwareCauses: string[];
}

export const searchRepairSolutions = async (model: string, problem: string, language: string = 'Malayalam'): Promise<RepairSolution> => {
  const ai = getAI();
  const prompt = `Find mobile phone repair solution videos and resources for:
Model: ${model}
Problem: ${problem}

Language: ${language}
IMPORTANT: Provide all descriptions and titles in ${language}. 

LINK REQUIREMENTS:
1. For YouTube results, you MUST use one of these formats:
   - https://www.youtube.com/results?search_query=${encodeURIComponent(model)}+${encodeURIComponent(problem)}+repair
   - A direct valid video link starting with https://www.youtube.com/watch?v=
2. Ensure all links are valid and working. Do not return "Video no longer available" links.
3. If you are unsure of a specific video link, default to the search query format.

Search for results from YouTube, Instagram, Facebook, and technician forums.
Also suggest common hardware causes for this problem.

Return the data in JSON format with the following structure:
{
  "videos": [
    { "title": "...", "platform": "...", "link": "...", "description": "..." }
  ],
  "hardwareCauses": ["...", "..."]
}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          videos: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                platform: { type: Type.STRING },
                link: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["title", "platform", "link", "description"],
            },
          },
          hardwareCauses: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["videos", "hardwareCauses"],
      },
    },
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse repair solutions", e);
    return { videos: [], hardwareCauses: [] };
  }
};

export const getQuickTips = async (model: string, problem: string, language: string = 'Malayalam'): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: [{ parts: [{ text: `Give 3 quick troubleshooting tips for ${model} with ${problem}. Be concise. Language: ${language}.` }] }],
  });
  return response.text || "No tips available.";
};

export interface UnifiedAnalysis {
  technical: string;
  pcb: string;
  software: string;
}

export const getUnifiedAnalysis = async (model: string, problem: string, language: string = 'Malayalam'): Promise<UnifiedAnalysis> => {
  const ai = getAI();
  const prompt = `As a master mobile technician, provide a HIGHLY DETAILED, STEP-BY-STEP analysis for:
Model: ${model}
Problem: ${problem}

Language: ${language}
IMPORTANT: All content MUST be in ${language}.

Provide the analysis in three distinct parts, ensuring each part is structured with clear, numbered steps where applicable:

1. TECHNICAL ANALYSIS (Detailed Step-by-Step Troubleshooting):
- Provide a logical sequence of steps to diagnose and fix the hardware problem.
- Identify specific faulty ICs (Integrated Circuits) by name or function.
- Detail RF / Baseband checks with specific measurement points if possible.
- List Voltage line checks (e.g., VREG, VPH_PWR, VDD) and expected values.
- Explain Antenna circuit checks and common failure points.
- Include professional technician repair steps (e.g., reballing, jumpering, component replacement).

2. PCB ANALYSIS (Detailed Hardware Specifications):
- Comprehensive hardware specifications (similar to GSMArena but more technical).
- Detailed Chipset / CPU (e.g., Snapdragon 888), GPU, RAM type (LPDDR5), and Storage type (UFS 3.1).
- Network technology, specific bands supported, and modem details.
- Display specs (Type, Resolution, Refresh Rate), Camera sensor details, Battery capacity, and Charging protocols (PD, QC).

3. SOFTWARE ANALYSIS (Detailed Software Guide):
- Step-by-step software troubleshooting and firmware information.
- FIRMWARE DOWNLOAD LINKS: Provide direct or official search links for firmware (e.g., SamMobile, Mi Firmware, SamFW, etc.).
- SUPPORTED DONGLES & BOXES: List specific hardware tools that support this model (e.g., UMT Dongle, UnlockTool, Hydra Tool, Z3X Box, Chimera, Octopus).
- FRP SUPPORTING TOOLS: Detailed AI analysis of tools and methods specifically for FRP (Factory Reset Protection) bypass/reset for this model.
- Flashing tool names (e.g., Odin, SP Flash Tool, MiFlash) and driver requirements.
- Known software-related bugs or common OS issues for this specific model.

Return the data in JSON format with the following structure:
{
  "technical": "Step 1: ...\nStep 2: ...",
  "pcb": "1. Chipset: ...\n2. Memory: ...",
  "software": "Step 1: ...\nStep 2: ..."
}`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          technical: { type: Type.STRING },
          pcb: { type: Type.STRING },
          software: { type: Type.STRING },
        },
        required: ["technical", "pcb", "software"],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse unified analysis", e);
    return {
      technical: "Error generating analysis.",
      pcb: "Error generating analysis.",
      software: "Error generating analysis."
    };
  }
};

export const getDeepAnalysis = async (model: string, problem: string, query: string, language: string = 'Malayalam'): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [{ parts: [{ text: `As a master mobile technician, provide a deep technical analysis for ${model} with ${problem}. Specifically address: ${query}. Language: ${language}.` }] }],
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    }
  });
  return response.text || "Analysis unavailable.";
};

export const chatWithAssistant = async (history: { role: string, parts: { text: string }[] }[], message: string, language: string = 'Malayalam') => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: `You are an expert mobile phone repair assistant. Help technicians troubleshoot hardware and software issues. Provide technical details, IC names, and circuit paths where possible. Respond in ${language}.`,
    },
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};
