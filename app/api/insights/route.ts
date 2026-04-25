// Insight generation is now handled client-side in lib/simulation.ts
// This route is kept as a stub for future API key integration
export async function POST() {
  return new Response("Use client-side generateInsight()", { status: 200 });
}
