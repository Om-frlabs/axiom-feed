import OpenAI from 'openai';

let _openai: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!_openai) {
    _openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'placeholder',
    });
  }
  return _openai;
}

/**
 * Generate an embedding vector for the given text using OpenAI text-embedding-3-small
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const truncated = text.slice(0, 8000); // API limit safety
  const response = await getOpenAI().embeddings.create({
    model: 'text-embedding-3-small',
    input: truncated,
  });
  return response.data[0].embedding;
}

/**
 * Generate embeddings for multiple texts in a batch
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const truncated = texts.map((t) => t.slice(0, 8000));
  const response = await getOpenAI().embeddings.create({
    model: 'text-embedding-3-small',
    input: truncated,
  });
  return response.data.map((d) => d.embedding);
}

/**
 * Compute cosine similarity between two vectors
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;
  return dotProduct / denominator;
}

/**
 * Normalize a vector to unit length
 */
export function normalizeVector(vector: number[]): number[] {
  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  if (norm === 0) return vector;
  return vector.map((v) => v / norm);
}

/**
 * Compute weighted update of interest vector using exponential moving average
 */
export function updateVector(
  currentVector: number[],
  articleEmbedding: number[],
  weight: number,
  alpha: number = 0.15,
  decay: number = 0.85
): number[] {
  const updated = currentVector.map(
    (v, i) => v * decay + articleEmbedding[i] * alpha * weight
  );
  return normalizeVector(updated);
}

/**
 * Compute centroid (mean) of multiple vectors
 */
export function computeCentroid(vectors: number[][]): number[] {
  if (vectors.length === 0) return [];
  const dim = vectors[0].length;
  const sum = new Array(dim).fill(0);
  for (const vec of vectors) {
    for (let i = 0; i < dim; i++) {
      sum[i] += vec[i];
    }
  }
  const mean = sum.map((v) => v / vectors.length);
  return normalizeVector(mean);
}

/**
 * Build text for embedding from article fields
 */
export function buildEmbeddingText(
  title: string,
  description: string | null,
  content: string | null
): string {
  const parts = [title];
  if (description) parts.push(description);
  if (content) parts.push(content.slice(0, 1500));
  return parts.join(' ');
}

/**
 * Convert a number array to a PostgreSQL vector literal string
 */
export function vectorToSql(vector: number[]): string {
  return `[${vector.join(',')}]`;
}
