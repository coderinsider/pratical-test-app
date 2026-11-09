const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

export async function extractLessons(book) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "OpenAI API key is not configured. Add VITE_OPENAI_API_KEY to your .env file.",
    );
  }

  const prompt = `You are a book lesson extractor. Given the book "${book.title}" by ${book.author}, generate exactly 7 practical daily lessons a reader can apply over one week.

Return a JSON array of 7 objects with these fields:
- id (number, 1-7)
- title (string, short lesson title)
- description (string, 2-3 sentences explaining the lesson)
- actionStep (string, one concrete action the reader can take today)
- category (string, a short category label like "Habits", "Focus", "Mindset", etc.)
- dayOfWeek (number, 1-7 for Monday-Sunday)

Return ONLY the JSON array, no markdown fences or extra text.`;

  const res = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(
      errorData.error?.message || `OpenAI API error: ${res.status}`,
    );
  }

  const data = await res.json();
  const content = data.choices[0].message.content.trim();

  let lessons;
  try {
    lessons = JSON.parse(content);
  } catch {
    const match = content.match(/\[[\s\S]*\]/);
    if (match) {
      lessons = JSON.parse(match[0]);
    } else {
      throw new Error("Failed to parse lessons from AI response.");
    }
  }

  return { book, lessons };
}
