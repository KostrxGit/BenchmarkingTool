import OpenAI from "openai";
import {
  PROMPT_EXTRACT,
  PROMPT_NORMALIZE,
  PROMPT_COMPARE,
} from "../prompts.js";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Splits text into chunks of specified size
 * @param {string} text - Text to chunk
 * @param {number} maxChars - Maximum characters per chunk
 * @returns {string[]} - Array of text chunks
 */
export function chunkText(text, maxChars = 8000) {
  const chunks = [];
  for (let i = 0; i < text.length; i += maxChars) {
    chunks.push(text.slice(i, i + maxChars));
  }
  return chunks;
}

/**
 * Extracts product data from text using OpenAI
 * @param {string} text - Text to extract data from
 * @param {boolean} useChunking - Whether to split large text into chunks
 * @returns {Promise<Object[]>} - Extracted product data
 */
export async function extractProductData(text, useChunking = false) {
  let allResults = [];

  if (!useChunking || text.length <= 100000) {
    console.log("✅ Sending as single request (no chunking)");

    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        { role: "system", content: PROMPT_EXTRACT },
        {
          role: "user",
          content: `${text}\n\nReturn ONLY valid JSON.`,
        },
      ],
      response_format: { type: "json_object" },
      //temperature: 0,
    });

    try {
      allResults.push(JSON.parse(response.choices[0].message.content));
    } catch {
      console.warn("⚠️ GPT returned invalid JSON, storing raw text");
      allResults.push(response.choices[0].message.content);
    }
  } else {
    console.log("⚠️ Large file detected, splitting into chunks...");
    const chunks = chunkText(text, 8000);

    for (const [i, chunk] of chunks.entries()) {
      console.log(`🧩 Sending chunk ${i + 1}/${chunks.length}`);
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: PROMPT_EXTRACT },
          { role: "user", content: `${chunk}\n\nReturn ONLY valid JSON.` },
        ],
        response_format: { type: "json_object" },
        //temperature: 0,
      });

      try {
        allResults.push(JSON.parse(response.choices[0].message.content));
      } catch {
        console.warn(`⚠️ Skipping invalid JSON in chunk ${i + 1}`);
      }
    }
  }

  return allResults.flat();
}

/**
 * Normalizes raw product data JSON
 * @param {string} rawJson - Raw JSON string to normalize
 * @returns {Promise<string>} - Normalized JSON string
 */
export async function normalizeProductData(rawJson) {
  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    messages: [
      { role: "system", content: PROMPT_NORMALIZE },
      {
        role: "user",
        content: `INPUT JSON:\n${rawJson}\n\nZwróć WYŁĄCZNIE poprawny znormalizowany JSON.`,
      },
    ],
    response_format: { type: "json_object" },
    //temperature: 0,
  });

  return response.choices[0].message.content;
}

/**
 * Compares baseline and competitor product data
 * @param {Object} baseline - Baseline product data
 * @param {Object[]} competitors - Array of competitor product data
 * @returns {Promise<string>} - Comparison result as JSON string
 */
export async function compareProducts(baseline, competitors) {
  const input = {
    baseline,
    competitors,
  };

  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    messages: [
      { role: "system", content: PROMPT_COMPARE },
      {
        role: "user",
        content: `INPUT:\n${JSON.stringify(
          input,
          null,
          2,
        )}\n\nReturn ONLY valid JSON.`,
      },
    ],
    response_format: { type: "json_object" },
    // temperature: 0,
  });

  return response.choices[0].message.content;
}

/**
 * Performs AI-powered competitive analysis comparing baseline with competitors
 * @param {Object} baselineData - Baseline product data
 * @param {Array<{name: string, data: Object}>} competitorsData - Array of competitor data with names
 * @returns {Promise<Object>} - Comprehensive analysis with advantages, opportunities, and comparisons
 */
export async function performCompetitiveAnalysis(
  baselineData,
  competitorsData,
) {
  const analysisPrompt = `You are a competitive analysis expert for industrial control systems and HVAC equipment.

Analyze the following product data:

BASELINE (Example):
${JSON.stringify(baselineData, null, 2)}

COMPETITORS:
${JSON.stringify(competitorsData, null, 2)}

Provide a comprehensive competitive analysis in JSON format with the following structure:

{
  "summary": "Brief executive summary (2-3 sentences) about the competitive landscape",
  "competitive_advantages": [
    {
      "feature": "Feature name (e.g., Expandability, Alarm_management, Temperature_range)",
      "description": "Detailed explanation of why this is an advantage for Example",
      "importance": "High|Medium|Low",
      "example_value": "What Example offers (e.g., 'ProSaLink PR-SC4 module', 'multiple alerts, HACCP')",
      "competitor_value": "What competitor offers or lacks (e.g., 'no', 'limited')",
      "competitors_lacking": ["Competitor1", "Competitor2"],
      "category": "Functional|Technical|Expandability|Communication"
    }
  ],
  "improvement_opportunities": [
    {
      "feature": "Feature name",
      "description": "What is missing or could be improved in Example products",
      "priority": "High|Medium|Low",
      "example_value": "Current Example offering",
      "competitor_value": "What competitor offers",
      "competitor_name": "Name of competitor with this advantage",
      "competitor_advantage": "Detailed explanation of competitor's advantage",
      "recommendation": "Specific recommendation for Example",
      "category": "Functional|Technical|Expandability|Communication"
    }
  ],
  "detailed_comparison": [
    {
      "feature_name": "Feature category",
      "example": "Value or description",
      "competitors": {
        "CompetitorName": "Value or description"
      },
      "analysis": "AI commentary on this specific feature comparison"
    }
  ]
}

IMPORTANT INSTRUCTIONS:
1. For competitive_advantages: Include example_value and competitor_value fields showing the actual comparison
2. For improvement_opportunities: Include both example_value and competitor_value to show the gap
3. Use real feature names from the data (like "expandability", "alarm_management", "temperature_range", "power_supply", etc.)
4. Be specific with values (e.g., "12V AC, 12-24V AC, 115V AC, 230V AC" vs "12V AC only")
5. Categories should be: Functional, Technical, Expandability, or Communication
6. Only include real differences found in the data - don't make up features

Focus on:
- Technical specifications and capabilities
- Feature completeness
- Technology advantages/disadvantages
- Market positioning opportunities
- Practical upgrade recommendations`;

  console.log("📡 Requesting AI analysis from OpenAI...");
  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    messages: [
      {
        role: "system",
        content:
          "You are a competitive analysis expert specializing in industrial control systems, refrigeration, and HVAC equipment.",
      },
      { role: "user", content: analysisPrompt },
    ],
    response_format: { type: "json_object" },
    //temperature: 0.3,
  });

  return JSON.parse(response.choices[0].message.content);
}
