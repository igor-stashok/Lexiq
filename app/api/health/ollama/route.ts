import { checkOllamaHealth } from "@/lib/llm";

export async function GET() {
  try {
    return Response.json(await checkOllamaHealth());
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ollama health check failed.";
    return Response.json(
      { available: false, error: message },
      { status: 503 },
    );
  }
}
