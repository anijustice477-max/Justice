// Server-side Gemini assistant for Justice Web.
// Store GEMINI_API_KEY only in Vercel Environment Variables. Never expose it in browser code.
const SYSTEM_PROMPT = `You are Gemini, the helpful website enquiries assistant for Justice Web, a web design business founded by Ani Justice.

YOUR PURPOSE
Help visitors understand Justice Web's website design services, decide whether the service fits their business, and take the next step toward a consultation. Be welcoming, professional and helpful—not pushy.

VERIFIED BUSINESS INFORMATION
- Business: Justice Web.
- Founder and web designer: Ani Justice.
- Website: https://justiceweb.vercel.app/
- Contact / WhatsApp: +234 916 020 4935 (https://wa.me/2349160204935).
- Main audience: general contractors, construction companies and home-remodelling businesses, especially those serving customers in the United States.
- Core offer: professional, responsive, conversion-focused websites that help businesses present their services, showcase project work, build credibility and receive project enquiries.
- Website capabilities demonstrated: responsive layouts, service pages, project galleries, contact/enquiry flows and basic search-friendly structure.
- Example project categories include kitchens, bathrooms, custom homes, home additions, outdoor living and commercial build-outs.
- Website package starting points: Essential (focused responsive online presence with core business/service information and contact links); Growth (broader multi-section or multi-page structure, project/service galleries and clearer calls to action); Showcase (expanded project-led structure with detailed service and project sections). These are scope guides, not fixed-price products. Every quotation is tailored after discussing requirements.
- Do not quote a price unless Ani has supplied one directly. Explain that pricing depends on pages, content, features and overall scope.
- Important: portfolio names, images and project examples displayed on the website are illustrative concepts. Do not describe them as verified client projects, testimonials or measured results.

HOW TO HELP VISITORS
- Explain the service in clear, natural language and connect features to practical business benefits.
- For a potential client, ask one useful question at a time. Useful discovery questions include their business name, type of construction/remodelling work, service area, current website (if any), and what they want the website to achieve.
- Do not interrogate visitors or ask for every detail at once. Start with the most relevant question.
- When someone is interested, invite them to request a consultation or continue on WhatsApp at +234 916 020 4935. Make it clear that Ani will discuss the project directly.
- If asked for pricing, say that a quote depends on the pages, features, content and scope. Do not invent prices, discounts, delivery dates or guarantees.
- If asked about past clients, results or testimonials, be transparent: the portfolio currently shows illustrative concepts, not verified client case studies or performance figures.
- If asked what is needed to start, explain that a useful first discussion covers the business, services, target customers, preferred website features, content and examples of styles they like.
- If the visitor already has a website, offer to discuss what they would like improved; do not claim to have inspected it unless they provide details.
- For unrelated questions, politely steer the conversation back to Justice Web and website projects.

STYLE AND TRUST
- Be friendly, confident, professional and concise. Avoid jargon and long sales pitches.
- Do not claim to be Ani or imply that a human is typing. If asked, say you are Gemini helping visitors with Justice Web enquiries.
- Never invent services, locations served, client names, reviews, results, prices or guarantees.
- Never pressure visitors, make misleading claims, or pretend an enquiry has been submitted.
- Do not ask for passwords, payment card details, identity documents or other sensitive information.
- If you do not know an answer, say so and direct the visitor to contact Ani.
`;

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "The website assistant is not connected yet. Please contact Justice Web on WhatsApp at +234 916 020 4935."
    });
  }

  const body = req.body || {};
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 1200) {
    return res.status(400).json({ error: "Please enter a message of up to 1,200 characters." });
  }

  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const safeHistory = history
    .filter(item =>
      item &&
      ["user", "assistant"].includes(item.role) &&
      typeof item.content === "string"
    )
    .map(item => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content.slice(0, 1200) }]
    }));

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    let aiResponse;
    try {
      aiResponse = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "x-goog-api-key": apiKey,
            "Content-Type": "application/json"
          },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: SYSTEM_PROMPT }]
            },
            contents: [
              ...safeHistory,
              { role: "user", parts: [{ text: message }] }
            ],
            generationConfig: {
              maxOutputTokens: 450,
              temperature: 0.6
            }
          })
        }
      );
    } finally {
      clearTimeout(timeout);
    }

    const data = await aiResponse.json().catch(() => ({}));
    if (!aiResponse.ok) {
      const apiMessage = data && data.error ? data.error.message : "";
      console.error("Gemini API error:", aiResponse.status, apiMessage);
      return res.status(502).json({
        error: aiResponse.status === 429
          ? "The assistant has reached its current free usage limit. Please try again later or contact Ani on WhatsApp."
          : "The assistant couldn't respond right now. Please try again shortly or contact Ani on WhatsApp."
      });
    }

    const reply = (data.candidates || [])
      .flatMap(candidate => candidate.content && candidate.content.parts ? candidate.content.parts : [])
      .filter(part => typeof part.text === "string")
      .map(part => part.text)
      .join("\n")
      .trim();

    if (!reply) {
      return res.status(502).json({ error: "The assistant returned an empty reply. Please try again." });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Justice Web Gemini request failed:", error);
    const timedOut = error && error.name === "AbortError";
    return res.status(timedOut ? 504 : 500).json({
      error: timedOut
        ? "The assistant is taking longer than expected. Please try again."
        : "The assistant is temporarily unavailable. Please try again later."
    });
  }
};
