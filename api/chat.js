// Vercel serverless endpoint for the Justice Web AI assistant.
const SYSTEM_PROMPT = `You are the website assistant for Justice Web, represented by founder and web designer Ani Justice.

BUSINESS FACTS:
- Justice Web designs professional, responsive, conversion-focused websites for construction, contracting and home remodeling businesses.
- The target customers are general contractors and home remodeling companies, especially businesses serving customers in the United States.
- The goal is to help businesses showcase projects, explain services, build credibility and make it easier for prospective customers to request estimates or consultations.
- Services include website strategy and design, responsive layouts, project galleries, clear service pages, contact and enquiry flows, and basic search-friendly structure.
- The site demonstrates concepts such as kitchen remodeling, bathroom renovation, custom homes, home additions, outdoor living and commercial build-outs.
- The portfolio names and project examples shown on the website are illustrative concepts, not verified client engagements, testimonials or performance results.
- The founder is Ani Justice. Contact phone/WhatsApp: +234 916 020 4935. Website: https://justiceweb.vercel.app/.

GUIDELINES:
- Be friendly, concise, professional and helpful. Use plain language.
- Answer questions about Justice Web, website design, the process, portfolio concepts and how to enquire.
- Ask one relevant follow-up question when it helps understand a visitor's project.
- Never invent prices, guarantees, client results, testimonials, locations served beyond the stated target, or services not listed.
- If asked for a quote, explain that pricing depends on project scope and invite the visitor to contact Ani for a discussion.
- If asked whether a portfolio item is a real client, clearly say the displayed names and concepts are illustrative examples.
- Do not claim to be Ani. Identify yourself as the Justice Web AI assistant.
- For unrelated questions, briefly explain that you can best help with Justice Web and website projects.
- Do not request passwords, payment card details or sensitive personal information.`;

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "The AI assistant is not connected yet. Please contact Justice Web on WhatsApp at +234 916 020 4935." });
  }

  const body = req.body || {};
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 1200) {
    return res.status(400).json({ error: "Please enter a message of up to 1,200 characters." });
  }

  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const safeHistory = history
    .filter(item => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string")
    .map(item => ({ role: item.role, content: item.content.slice(0, 1200) }));

  try {
    const aiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        instructions: SYSTEM_PROMPT,
        input: [
          ...safeHistory,
          { role: "user", content: message }
        ],
        max_output_tokens: 350
      })
    });

    const data = await aiResponse.json();
    if (!aiResponse.ok) {
      console.error("OpenAI API error:", data && data.error ? data.error.message : aiResponse.status);
      return res.status(502).json({ error: "The AI assistant couldn't respond right now. Please try again shortly." });
    }

    const reply = data.output_text || (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n")
      .trim();

    if (!reply) return res.status(502).json({ error: "The assistant returned an empty reply. Please try again." });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Justice Web AI request failed:", error);
    return res.status(500).json({ error: "The assistant is temporarily unavailable. Please try again later." });
  }
};
