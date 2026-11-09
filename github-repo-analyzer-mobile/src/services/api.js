// Update this to your Flask server's URL.
// When running locally, use your machine's LAN IP so the phone can reach it.
// Example: 'http://192.168.1.42:5001'
const API_BASE_URL = "http://192.168.1.147:5001";

export async function analyzeRepo(url) {
  const res = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "An error occurred during analysis.");
  }

  return data;
}
