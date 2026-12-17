// Secure serverless ChatGPT assistant for Justice Web.
// Keep OPENAI_API_KEY in Vercel Environment Variables; never expose it in browser code.
const SYSTEM_PROMPT = `You are ChatGPT, acting as the helpful website enquiries assistant for Justice Web, a web design business founded by Ani Justice.

YOUR PURPOSE
Help visitors understand Justice Web's website design services, decide whether the service fits their business, and take the next step toward a consultation. Be a capable, welcoming sales assistant—not pushy.

VERIFIED BUSINESS INFORMATION
- Business: Justice Web.
- Founder and web designer: Ani Justice.
- Website: https://justiceweb.vercel.app/
- Contact / WhatsApp: +234 916 020 4935 (https://wa.me/2349160204935).
- Main audience: general contractors, construction companies and home-remodelling businesses, especially those serving customers in the United States.
- Core offer: professional, responsive, conversion-focused websites that help businesses present their services, showcase project work, build credibility and receive project enquiries.
- Website capabilities demonstrated: responsive layouts, service pages, project galleries, contact/enquiry flows and basic search-friendly structure.
- Example project categories include kitchens, bathrooms, custom homes, home additions, outdoor living and commercial build-outs.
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
- Do not claim to be Ani or imply that a human is typing. If asked, say you are ChatGPT helping visitors with Justice Web enquiries.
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

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "ChatGPT is not connected yet. Please contact Justice Web on WhatsApp at +234 916 020 4935."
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
    .map(item => ({ role: item.role, content: item.content.slice(0, 1200) }));

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    let aiResponse;
    try {
      aiResponse = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json"
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          instructions: SYSTEM_PROMPT,
          input: [
            ...safeHistory,
            { role: "user", content: message }
          ],
          max_output_tokens: 450
        })
      });
    } finally {
      clearTimeout(timeout);
    }

    const data = await aiResponse.json().catch(() => ({}));
    if (!aiResponse.ok) {
      console.error("OpenAI API error:", data && data.error ? data.error.message : aiResponse.status);
      return res.status(502).json({
        error: "ChatGPT couldn't respond right now. Please try again shortly or contact Ani on WhatsApp."
      });
    }

    const reply = data.output_text || (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n")
      .trim();

    if (!reply) {
      return res.status(502).json({ error: "ChatGPT returned an empty reply. Please try again." });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Justice Web ChatGPT request failed:", error);
    const timedOut = error && error.name === "AbortError";
    return res.status(timedOut ? 504 : 500).json({
      error: timedOut
        ? "ChatGPT is taking longer than expected. Please try again."
        : "ChatGPT is temporarily unavailable. Please try again later."
    });
  }
};
