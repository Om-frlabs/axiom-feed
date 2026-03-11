import prisma from './prisma';
import { normalizeVector, vectorToSql, computeCentroid, generateEmbedding } from './embeddings';
import { INTERACTION_WEIGHTS, type InteractionType } from '@/types';

/**
 * Update user's interest vector based on an interaction
 */
export async function updateInterestVector(
  userId: string,
  articleId: string,
  interactionType: InteractionType,
  value?: number
): Promise<void> {
  // Get article embedding
  const articleEmbedding = await prisma.$queryRawUnsafe<
    Array<{ embedding: string }>
  >(
    `SELECT embedding::text FROM articles WHERE id = $1 AND embedding IS NOT NULL`,
    articleId
  );

  if (!articleEmbedding.length) return;

  const embeddingStr = articleEmbedding[0].embedding;
  const embedding = embeddingStr
    .replace(/[\[\]]/g, '')
    .split(',')
    .map(Number);

  // Calculate weight
  let weight = INTERACTION_WEIGHTS[interactionType] || 0;

  // Special handling for read percentage
  if (interactionType === 'read_pct' && value !== undefined) {
    if (value >= 60) {
      weight = 2.0;
    } else if (value >= 25) {
      weight = 1.0;
    } else {
      weight = 0.3;
    }
  }

  // Get current user interest vector
  const userVector = await prisma.$queryRawUnsafe<
    Array<{ interest_vector: string | null }>
  >(
    `SELECT interest_vector::text FROM users WHERE id = $1`,
    userId
  );

  if (!userVector.length) return;

  if (!userVector[0].interest_vector) {
    // First interaction — set directly
    await prisma.$executeRawUnsafe(
      `UPDATE users SET interest_vector = $1::vector, updated_at = NOW() WHERE id = $2`,
      vectorToSql(embedding),
      userId
    );
    return;
  }

  const currentVector = userVector[0].interest_vector
    .replace(/[\[\]]/g, '')
    .split(',')
    .map(Number);

  // Exponential moving average update
  const alpha = 0.15; // learning rate
  const decay = 0.85; // memory decay

  const updated = currentVector.map(
    (v: number, i: number) => v * decay + embedding[i] * alpha * weight
  );

  const normalized = normalizeVector(updated);

  await prisma.$executeRawUnsafe(
    `UPDATE users SET interest_vector = $1::vector, updated_at = NOW() WHERE id = $2`,
    vectorToSql(normalized),
    userId
  );
}

/**
 * Record an interaction and update the interest vector
 */
export async function recordInteraction(
  userId: string,
  articleId: string,
  type: InteractionType,
  value?: number
): Promise<void> {
  const weight = INTERACTION_WEIGHTS[type] || 0;

  // Record the interaction
  await prisma.interaction.create({
    data: {
      userId,
      articleId,
      type,
      value: value ?? null,
      weight,
    },
  });

  // Update engagement score on article
  if (['bookmark', 'share', 'upvote'].includes(type)) {
    await prisma.article.update({
      where: { id: articleId },
      data: {
        engagementScore: {
          increment: Math.abs(weight),
        },
      },
    });
  }

  // Update interest vector
  await updateInterestVector(userId, articleId, type, value);
}

/**
 * Seed user's interest vector from selected onboarding topics
 */
export async function seedFromTopics(
  userId: string,
  topics: string[]
): Promise<void> {
  // Get representative articles for selected topics
  const articles = await prisma.$queryRawUnsafe<Array<{ embedding: string }>>(
    `SELECT embedding::text FROM articles 
     WHERE tags && $1::text[] 
       AND embedding IS NOT NULL
     ORDER BY engagement_score DESC 
     LIMIT $2`,
    topics,
    topics.length * 10
  );

  let interestVector: number[];

  if (articles.length > 0) {
    const vectors = articles.map((a: { embedding: string }) =>
      a.embedding
        .replace(/[\[\]]/g, '')
        .split(',')
        .map(Number)
    );
    interestVector = computeCentroid(vectors);
  } else {
    // No articles yet — generate a synthetic vector from topic names
    try {
      const topicText = topics.join(', ');
      interestVector = await generateEmbedding(
        `I am interested in: ${topicText}`
      );
    } catch {
      // If embedding fails, we'll just skip
      return;
    }
  }

  await prisma.$executeRawUnsafe(
    `UPDATE users SET interest_vector = $1::vector, onboarded = true, selected_topics = $2, updated_at = NOW() WHERE id = $3`,
    vectorToSql(interestVector),
    topics,
    userId
  );
}

/**
 * Get user's interest vector as a number array
 */
export async function getUserInterestVector(
  userId: string
): Promise<number[] | null> {
  const result = await prisma.$queryRawUnsafe<
    Array<{ interest_vector: string | null }>
  >(
    `SELECT interest_vector::text FROM users WHERE id = $1`,
    userId
  );

  if (!result.length || !result[0].interest_vector) return null;

  return result[0].interest_vector
    .replace(/[\[\]]/g, '')
    .split(',')
    .map(Number);
}
