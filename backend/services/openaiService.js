import client from "../config/openai.js";

export const getChatResponse = async (message) => {
  try {
    const response = await client.responses.create({
      model: "gpt-5-mini",
      input: [
        {
          role: "system",
          content: `
You are a tourism assistant for Sri Lanka.
Help users find hotels, vehicles, guides, and bookings.
Keep answers short and friendly.
          `,
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    return response.output_text;
  } catch (error) {
    console.error("OpenAI error:", error);
    return "Sorry, something went wrong.";
  }
};