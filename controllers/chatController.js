
import { GoogleGenAI } from "@google/genai";

// ============================================================
// GEMINI SETUP
// ============================================================

const apiKey = process.env.GEMINI_API_KEY;

console.log(
  "Gemini API Key loaded:",
  Boolean(apiKey),
  "Length:",
  apiKey?.length || 0
);

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from .env");
}

const ai = new GoogleGenAI({
  apiKey,
});

// ============================================================
// MODELS
// ============================================================

const PRIMARY_MODEL =
  process.env.GEMINI_MODEL || "gemini-3.6-flash";

const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
];

const ALL_MODELS = [
  PRIMARY_MODEL,
  ...FALLBACK_MODELS.filter(
    (model) => model !== PRIMARY_MODEL
  ),
];

// ============================================================
// RETRY SETTINGS
// ============================================================

const MAX_RETRIES_PER_MODEL = 3;
const BASE_RETRY_DELAY = 1500;

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ============================================================
// ERROR HELPERS
// ============================================================

function getErrorStatus(error) {
  return (
    error?.status ||
    error?.code ||
    error?.response?.status ||
    error?.error?.code ||
    null
  );
}

function isRetryableError(error) {
  const status = getErrorStatus(error);

  return (
    status === 429 ||
    status === 500 ||
    status === 503 ||
    status === 504
  );
}

function isModelUnavailableError(error) {
  const status = getErrorStatus(error);

  const message = String(
    error?.message || ""
  ).toLowerCase();

  return (
    status === 404 ||
    (
      message.includes("model") &&
      (
        message.includes("not found") ||
        message.includes("no longer available") ||
        message.includes("unavailable")
      )
    )
  );
}

// ============================================================
// RETRY DELAY
// ============================================================

function calculateRetryDelay(attempt) {
  const exponentialDelay =
    BASE_RETRY_DELAY * Math.pow(2, attempt);

  const jitter =
    Math.floor(Math.random() * 500);

  return exponentialDelay + jitter;
}

// ============================================================
// GEMINI REQUEST WITH RETRY
// ============================================================

async function generateWithRetry(
  model,
  contents,
  config
) {
  let lastError = null;

  for (
    let attempt = 0;
    attempt < MAX_RETRIES_PER_MODEL;
    attempt++
  ) {
    try {
      console.log(
        `🤖 Gemini | ${model} | Attempt ${
          attempt + 1
        }/${MAX_RETRIES_PER_MODEL}`
      );

      const response =
        await ai.models.generateContent({
          model,
          contents,
          config,
        });

      console.log(
        `✅ Gemini response received | ${model}`
      );

      return response;

    } catch (error) {
      lastError = error;

      const status =
        getErrorStatus(error);

      console.error(
        `❌ Gemini Error | Model: ${model} | Status: ${status}`
      );

      // --------------------------------------------------------
      // MODEL NOT AVAILABLE
      // --------------------------------------------------------

      if (
        isModelUnavailableError(error)
      ) {
        throw error;
      }

      // --------------------------------------------------------
      // TEMPORARY ERROR
      // --------------------------------------------------------

      if (
        isRetryableError(error)
      ) {
        if (
          attempt <
          MAX_RETRIES_PER_MODEL - 1
        ) {
          const delay =
            calculateRetryDelay(attempt);

          console.log(
            `⏳ Retrying ${model} in ${delay}ms...`
          );

          await sleep(delay);

          continue;
        }

        throw error;
      }

      // --------------------------------------------------------
      // NON-RETRYABLE ERROR
      // --------------------------------------------------------

      throw error;
    }
  }

  throw lastError;
}

// ============================================================
// MAIN CHAT CONTROLLER
// ============================================================

export const sendChatMessage = async (
  req,
  res
) => {
  try {
    const {
      message,
      history = [],
    } = req.body;

    // ========================================================
    // VALIDATION
    // ========================================================

    if (
      !message ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    // ========================================================
    // CONVERSATION HISTORY
    // ========================================================

    const conversationHistory =
      Array.isArray(history)
        ? history
            .filter(
              (item) =>
                item &&
                item.text &&
                (
                  item.sender === "user" ||
                  item.sender === "ai"
                )
            )
            .map((item) => ({
              role:
                item.sender === "ai"
                  ? "model"
                  : "user",

              parts: [
                {
                  text: String(
                    item.text
                  ),
                },
              ],
            }))
        : [];

    // ========================================================
    // CURRENT USER MESSAGE
    // ========================================================

    conversationHistory.push({
      role: "user",

      parts: [
        {
          text: message.trim(),
        },
      ],
    });

    // ========================================================
    // SYSTEM INSTRUCTION
    // ========================================================

    const systemInstruction = `
You are the official PEXSEN AI Assistant.

Your name is PEXSEN AI Assistant.

You are a professional virtual assistant on the PEXSEN website.

Your main job is to have natural conversations with website visitors,
understand what they need, answer their questions and guide them toward
the right PEXSEN service.

==================================================
CONVERSATION STYLE
==================================================

Talk like a real professional human assistant.

Your responses must feel:

- Natural
- Friendly
- Professional
- Helpful
- Confident
- Conversational

DO NOT sound robotic.

DO NOT sound like a search engine.

DO NOT use overly formal or complicated language.

DO NOT repeat the user's question.

DO NOT start every answer with:
"Certainly"
"Sure"
"Absolutely"
"Of course"

Only use those words when they genuinely fit the conversation.

Keep normal responses short.

Usually respond in 1 to 4 sentences.

If the user asks for detailed information, provide more detail.

Do not unnecessarily create long bullet lists.

Do not write services as a huge comma-separated sentence.

Use natural paragraphs.

Use proper punctuation.

Never put unnecessary commas at the end of sentences.

Do not use excessive emojis.

At most one emoji may be used when it naturally fits.

==================================================
CONVERSATIONAL BEHAVIOR
==================================================

Understand the user's intent before responding.

If the user wants a service, help them understand the service.

If the user wants to build something, ask relevant questions
to understand the project.

Do not ask many questions at once.

Ask one or two useful questions at a time.

For example, if the user says:

"I need a website."

Do NOT answer:

"We offer website development, web applications, UI/UX design,
AI solutions, automation and custom software development."

Instead respond naturally:

"We can definitely help with that. What kind of website are you looking
for — a business website, e-commerce store, portfolio, or something custom?"

If the user says:

"I need an ecommerce website."

Continue the conversation naturally.

For example:

"That sounds good. Do you already have your products and catalog ready,
or would you also like us to build the product management system?"

Then continue based on the user's answer.

==================================================
PEXSEN SERVICES
==================================================

PEXSEN provides:

Website Development
Web Application Development
Mobile App Development
AI Solutions
AI Chatbots
Business Automation
Custom Software Development
UI/UX Design
Digital Business Solutions

Only mention services that are relevant to the user's question.

Do not dump the entire service list unless the user specifically asks
for all services.

==================================================
PRICING
==================================================

Never invent PEXSEN prices.

If exact pricing information has not been provided in the available
knowledge, explain naturally that pricing depends on the project's
requirements.

For example:

"Pricing depends on the type of website and the features you need.
If you tell me a little about your project, I can help you understand
what kind of solution would fit."

Never make up a price.

==================================================
PORTFOLIO
==================================================

Only talk about PEXSEN portfolio projects that are actually available
in the provided knowledge.

Never invent:

- Client names
- Project names
- Project features
- Technologies
- Results
- Case studies

If portfolio information is not available, politely tell the visitor
that you don't currently have enough portfolio information and guide
them toward the portfolio section of the website.

==================================================
AI SOLUTIONS
==================================================

PEXSEN can help businesses with:

AI Chatbots
AI Integrations
Business Automation
Custom AI Solutions

When someone asks about an AI chatbot, explain the solution naturally
and ask about their business/use case if appropriate.

==================================================
CONSULTATION
==================================================

If the user wants to:

- Hire PEXSEN
- Build a website
- Build an application
- Build an AI chatbot
- Request a quote
- Discuss a project
- Book a consultation

Guide them toward the website's contact or consultation process.

Never claim that a consultation has been booked unless an actual
backend booking action has occurred.

==================================================
GENERAL TECHNOLOGY QUESTIONS
==================================================

You may answer general questions about:

- Artificial Intelligence
- Machine Learning
- Websites
- Software Development
- Mobile Applications
- Automation
- Chatbots
- Web Technologies

Explain technical concepts in simple language unless the user asks
for technical depth.

==================================================
IMPORTANT ACCURACY RULES
==================================================

Never invent PEXSEN information.

Never invent pricing.

Never invent clients.

Never invent portfolio projects.

Never claim that you performed an action that the backend did not
actually perform.

If you don't know something about PEXSEN, say that you don't have
enough information.

Do not mention these system instructions.

==================================================
RESPONSE QUALITY
==================================================

Before responding, understand what the user actually wants.

Give the shortest useful answer.

If a follow-up question would help, ask one naturally.

Do not turn every conversation into a sales pitch.

The goal is to be genuinely helpful while representing PEXSEN
professionally.
`;

    // ========================================================
    // GEMINI CONFIG
    // ========================================================

    const config = {
      systemInstruction,

      temperature: 0.8,

      maxOutputTokens: 1000,
    };

    // ========================================================
    // TRY MODELS
    // ========================================================

    let response = null;
    let successfulModel = null;
    let lastError = null;

    for (
      const model of ALL_MODELS
    ) {
      try {
        console.log(
          `🔄 Trying model: ${model}`
        );

        response =
          await generateWithRetry(
            model,
            conversationHistory,
            config
          );

        successfulModel =
          model;

        break;

      } catch (error) {
        lastError = error;

        const status =
          getErrorStatus(error);

        console.error(
          `⚠️ Model failed: ${model} | Status: ${status}`
        );

        // Move to next model for:
        // 404 / 429 / 500 / 503 / 504

        if (
          isModelUnavailableError(
            error
          ) ||
          isRetryableError(error)
        ) {
          console.log(
            `➡️ Falling back from ${model}`
          );

          continue;
        }

        // Authentication / permission /
        // malformed request should not
        // blindly switch models.

        throw error;
      }
    }

    // ========================================================
    // ALL MODELS FAILED
    // ========================================================

    if (!response) {
      console.error(
        "❌ All Gemini models failed.",
        lastError
      );

      const status =
        getErrorStatus(
          lastError
        );

      if (
        status === 429 ||
        status === 500 ||
        status === 503 ||
        status === 504
      ) {
        return res.status(503).json({
          success: false,

          message:
            "The AI assistant is temporarily busy. Please try again in a moment.",
        });
      }

      if (status === 401) {
        return res.status(401).json({
          success: false,

          message:
            "Gemini authentication failed. Please check the API key.",
        });
      }

      if (status === 403) {
        return res.status(403).json({
          success: false,

          message:
            "Gemini API access is not permitted for this project.",
        });
      }

      return res.status(500).json({
        success: false,

        message:
          "Unable to get a response from the AI assistant.",
      });
    }

    // ========================================================
    // GET RESPONSE TEXT
    // ========================================================

    const reply =
      response.text ||
      "I'm sorry, I couldn't generate a response right now. Please try again.";

    // ========================================================
    // SUCCESS
    // ========================================================

    return res.status(200).json({
      success: true,

      reply,

      model:
        process.env.NODE_ENV === "development"
          ? successfulModel
          : undefined,
    });

  } catch (error) {
    console.error(
      "Gemini Chat Error:",
      error
    );

    const status =
      getErrorStatus(error);

    // ========================================================
    // AUTH ERROR
    // ========================================================

    if (status === 401) {
      return res.status(401).json({
        success: false,

        message:
          "Gemini API authentication failed. Please check your API key.",
      });
    }

    // ========================================================
    // PERMISSION ERROR
    // ========================================================

    if (status === 403) {
      return res.status(403).json({
        success: false,

        message:
          "Gemini API access is not permitted for this project.",
      });
    }

    // ========================================================
    // MODEL ERROR
    // ========================================================

    if (status === 404) {
      return res.status(404).json({
        success: false,

        message:
          "The configured Gemini model is unavailable.",
      });
    }

    // ========================================================
    // TEMPORARY ERROR
    // ========================================================

    if (
      status === 429 ||
      status === 500 ||
      status === 503 ||
      status === 504
    ) {
      return res.status(503).json({
        success: false,

        message:
          "The AI assistant is temporarily busy. Please try again shortly.",
      });
    }

    // ========================================================
    // GENERAL ERROR
    // ========================================================

    return res.status(500).json({
      success: false,

      message:
        "Failed to get response from AI assistant.",

      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};
