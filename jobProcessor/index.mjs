import fetch from "node-fetch";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const handler = async (event) => {
  for (const record of event.Records) {
    const { jobId } = JSON.parse(record.body);

    // 1. Fetch job data from backend
    const res = await fetch(`${process.env.BACKEND_URL}/jobs/${jobId}`);
    if (!res.ok) throw new Error(`Failed to fetch job ${jobId}`);
    const job = await res.json();

    // 2. Call OpenAI
    const embedding = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: job.description,
    });

    // 3. Update backend with result
    await fetch(`${process.env.BACKEND_URL}/jobs/${jobId}/embedding`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ embedding: embedding.data[0].embedding }),
    });

    console.log(`Processed job ${jobId}`);
  }

  return { statusCode: 200 };
};
