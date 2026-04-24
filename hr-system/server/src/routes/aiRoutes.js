const express = require("express");
const router = express.Router();
const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post("/generate-bio", async (req, res, next) => {
  try {
    const { first_name, last_name, role, department, skills } = req.body;

    const prompt = `
Write a short, professional employee bio for an HR profile page.
Keep it clear, friendly, and easy to understand.
Name: ${first_name || ""}
Last name: ${last_name || ""}
Role: ${role || ""}
Department: ${department || ""}
Skills: ${skills || ""}
Limit to 2-3 sentences.
`;

    const response = await client.responses.create({
      model: "gpt-5.4",
      input: prompt,
    });

    res.json({ bio: response.output_text });
    } catch (error) {
    console.error("AI ERROR:", error.message);

    const fallbackBio = `${req.body.first_name} ${req.body.last_name} is a valued member of the ${req.body.department} department with skills in ${req.body.skills}. This employee contributes to the team through their role as ${req.body.role} and supports the organization’s goals.`;

    res.json({
      bio: fallbackBio,
      note: "Fallback bio used because AI quota was unavailable."
    });
  }
});

module.exports = router;