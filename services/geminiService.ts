
export const generateLegalDraft = async (
  docType: string,
  details: string,
  context: { userName: string; state: string }
): Promise<string> => {
  try {
    const response = await fetch('/api/gemini/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docType, details, context }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Neural link unstable. Please retry.');
    }

    return data.text || "Neural core returned an empty response. Please try again.";
  } catch (error: any) {
    console.error("Neural Drafting Error:", error);
    throw new Error("Neural link unstable. Please retry.");
  }
};

export const compareLawSections = async (query: string): Promise<string> => {
  try {
    const response = await fetch('/api/gemini/compare-law', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Law Bridge Offline.');
    }

    return data.text || "No mapping found.";
  } catch (err) {
    console.error("Law Bridge Error:", err);
    throw new Error("Law Bridge Offline.");
  }
};
