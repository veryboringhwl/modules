const GITHUB_MARKDOWN_URL = "https://api.github.com/markdown";

export const renderMarkdown = async (text: string): Promise<string> => {
  const response = await fetch(GITHUB_MARKDOWN_URL, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ text, mode: "gfm" })
  });

  if (!response.ok) {
    throw new Error(`GitHub markdown request failed: ${response.status}`);
  }

  return response.text();
};
