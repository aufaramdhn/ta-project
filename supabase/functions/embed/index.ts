// Deno Edge Function — deploy with `supabase functions deploy embed --use-api`
// (bundles server-side without needing local Docker).
//
// Per docs/PRD_AI_Tugas_Akhir.md section 15 Phase 5: replaces the external
// Hugging Face Inference API call (services/embedding/huggingFaceClient.ts)
// with an in-house embedding function, using transformers.js so the model
// runs inside Supabase's infrastructure instead of a third-party API.
//
// Xenova/all-MiniLM-L6-v2 is the ONNX port of
// sentence-transformers/all-MiniLM-L6-v2 that transformers.js requires —
// same architecture, same 384-dimensional output, so no schema/RPC changes
// are needed on the document_chunks.embedding column.
import { pipeline } from 'npm:@huggingface/transformers@3';

let embedderPromise: ReturnType<typeof pipeline> | null = null;

function getEmbedder() {
  if (!embedderPromise) {
    embedderPromise = pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  return embedderPromise;
}

Deno.serve(async (req: Request) => {
  let body: { texts?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Request body must be JSON.' }), { status: 400 });
  }

  if (!Array.isArray(body.texts) || body.texts.some((t) => typeof t !== 'string')) {
    return new Response(JSON.stringify({ error: '`texts` must be an array of strings.' }), { status: 400 });
  }

  const extractor = await getEmbedder();
  const output = await extractor(body.texts, { pooling: 'mean', normalize: true });
  const embeddings = output.tolist();

  return new Response(JSON.stringify(embeddings), {
    headers: { 'Content-Type': 'application/json' },
  });
});
