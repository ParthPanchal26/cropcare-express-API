import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

app.use(express.json());

app.post("/upload", async (req, res) => {
  try {

    const { text, imageBase64 } = req.body;
    const base64Image = imageBase64;

    let prompt = `
    You are an expert in plant health and crop disease management.
    The user said: ${text}.

    Provide a detailed, well-structured explanation in **clear sections** using Markdown format:

    ### 1. Disease Name and Identified Plant name
    State the identified disease name clearly with identified plant name.

    ### 2. About the Disease
    Explain what this disease is, what causes it, and why it occurs.

    ### 3. Other Symptoms to Watch For
    List other common symptoms that can help identify this disease.

    ### 4. Practical Solutions
    Provide clear, actionable steps farmers can follow:
    - Chemical control methods (with examples of safe fungicides/pesticides)
    - Organic or natural remedies
    - Preventive measures for future

    ### 5. Answer to User Query
    If the user asked any specific question, answer it in a simple and clear manner.

    Keep the language **farmer-friendly**, avoid unnecessary jargon, and make it **practical and easy to implement** and always answer in english by default.
    If you have asked in different language than always answer in their same language.`

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: `${prompt}` },
            {
              type: "input_image",
              image_url: base64Image,
            },
          ],
        },
      ],
    });

    res.json({ explanation: response.output_text });
  } catch (error) {
    console.error("Error processing image or OpenAI request:", error);
    res.status(500).json({ error: "Failed to process image or OpenAI request" });
  }
});

app.get('/', (req, res) => res.send("Hi"))

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
