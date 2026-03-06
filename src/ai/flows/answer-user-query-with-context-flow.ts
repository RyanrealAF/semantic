'use server';
/**
 * @fileOverview An AI agent that answers natural language questions based on provided document snippets.
 *
 * - answerUserQueryWithContext - A function that handles the contextual question answering process.
 * - AnswerUserQueryWithContextInput - The input type for the answerUserQueryWithContext function.
 * - AnswerUserQueryWithContextOutput - The return type for the answerUserQueryWithContext function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DocumentSnippetSchema = z.object({
  doc_id: z.string().describe('The unique identifier of the document chunk.'),
  score: z.number().describe('The relevance score of the document chunk to the query.'),
  text: z.string().describe('The text content of the document chunk.'),
});

const AnswerUserQueryWithContextInputSchema = z.object({
  userQuery: z.string().describe('The natural language question posed by the user.'),
  semanticMatches: z.array(DocumentSnippetSchema).describe('A list of relevant document snippets retrieved from the knowledge base.'),
});
export type AnswerUserQueryWithContextInput = z.infer<typeof AnswerUserQueryWithContextInputSchema>;

const AnswerUserQueryWithContextOutputSchema = z.object({
  answer: z.string().describe('The AI-generated concise answer to the user\'s question, including embedded citations.'),
  retrievedSnippets: z.array(DocumentSnippetSchema).describe('The raw document snippets that were used as context for generating the answer.'),
});
export type AnswerUserQueryWithContextOutput = z.infer<typeof AnswerUserQueryWithContextOutputSchema>;

export async function answerUserQueryWithContext(
  input: AnswerUserQueryWithContextInput
): Promise<AnswerUserQueryWithContextOutput> {
  return answerUserQueryWithContextFlow(input);
}

const answerUserQueryWithContextPrompt = ai.definePrompt({
  name: 'answerUserQueryWithContextPrompt',
  model: 'googleai/gemini-1.5-flash',
  input: {schema: AnswerUserQueryWithContextInputSchema},
  output: {
    schema: z.object({
      answer: z.string().describe('The AI-generated concise answer with embedded citations in the format [ID:<doc_id>].')
    })
  },
  prompt: `You are an AI assistant designed to answer user questions based solely on the provided document snippets.
Your goal is to provide a concise, coherent, and natural language answer.
For each piece of factual information in your answer, explicitly cite the 'Document ID' from the snippet it came from using the exact format [ID:<doc_id>].
If the provided snippets do not contain enough information to answer the entire question, state that clearly and answer what you can with citations.
Do not use any outside knowledge or make up information.

User Question: {{{userQuery}}}

Relevant Document Snippets:
{{#each semanticMatches}}
--- ID: {{{doc_id}}} ---
{{{text}}}
---
{{/each}}

Please provide your answer:`
});

const answerUserQueryWithContextFlow = ai.defineFlow(
  {
    name: 'answerUserQueryWithContextFlow',
    inputSchema: AnswerUserQueryWithContextInputSchema,
    outputSchema: AnswerUserQueryWithContextOutputSchema,
  },
  async (input) => {
    const {output} = await answerUserQueryWithContextPrompt(input);
    return {
      answer: output?.answer || 'No answer could be generated based on the provided context.',
      retrievedSnippets: input.semanticMatches,
    };
  }
);
