import type { Category, Transaction } from '../types'

const patterns: Array<{ words: string[]; category: Category }> = [
  { words: ['figma', 'notion', 'adobe', 'software', 'workspace'], category: 'SaaS' },
  { words: ['contractor', 'rhea design'], category: 'Contractors' },
  { words: ['delta', 'hotel', 'uber'], category: 'Travel' },
  { words: ['wework', 'equipment', 'office', 'supplies', 'insurance'], category: 'Home Office' },
  { words: ['owner distribution'], category: 'Owner Pay' },
  { words: ['tax reserve'], category: 'Tax Reserve' },
  { words: ['mercury'], category: 'Bank Fees' },
]

export function classifyTransaction(transaction: Pick<Transaction, 'description' | 'amountCents'>): { category: Category; confidence: number; reason: string } {
  const description = transaction.description.toLowerCase()
  if (description.includes('delta')) return { category: 'Travel', confidence: 1, reason: 'Matched a travel merchant pattern' }
  const match = patterns.find((pattern) => pattern.words.some((word) => description.includes(word)))
  if (match) return { category: match.category, confidence: 1, reason: `Matched ${match.category.toLowerCase()} merchant pattern` }
  if (transaction.amountCents > 0) return { category: 'Revenue', confidence: 1, reason: 'Positive deposit with no expense merchant pattern' }
  return { category: 'Uncategorized', confidence: 0.42, reason: 'No deterministic merchant pattern matched' }
}
