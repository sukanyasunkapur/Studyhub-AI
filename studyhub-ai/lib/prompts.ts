/**
 * lib/prompts.ts
 * Prompt templates for placement suggestions and flashcard generation
 */

import type { DomainStats } from "./placement-lookup";

// ── Placement prompt ──────────────────────────────────────────────────────────
export function buildPlacementPrompt(topic: string, stats: DomainStats): string {
  const avgSalaryLakh = (parseInt(stats.avgSalary) / 100000).toFixed(1);
  return `You are a placement advisor. Use ONLY the data below. Be concise, direct, and data-specific.

Topic: ${topic}
Domain: ${stats.domain}

Real campus recruitment data (from a dataset of ${stats.domain === "Sci&Tech" ? "89" : "114"} students):
- Placement rate for ${stats.domain} graduates: ${stats.rate}%
- Average UG degree % of placed students: ${stats.avgDegreeP}%
- Students WITH work experience placed at: ${stats.workexWithRate}%
- Students WITHOUT work experience placed at: ${stats.workexWithoutRate}%
- Employability test score ≥70% → placement rate: ${stats.etestAbove70Rate}%
- Average salary for placed students: ₹${avgSalaryLakh} LPA

Write exactly 5 concise numbered lines:
1. Why ${topic} matters for campus placements (reference the placement rate)
2. What academic score/profile a student should aim for based on the data
3. How work experience or internships impact their chances (use the numbers)
4. What specific sub-topics within ${topic} appear most in technical rounds
5. One actionable tip to improve placement prospects this week

No fluff. Reference the actual numbers from the data above.`.trim();
}

// ── Flashcard prompt ──────────────────────────────────────────────────────────
export function buildFlashcardPrompt(summary: string): string {
  return `Generate exactly 5 flashcards from the study notes summary below.
Return ONLY a valid JSON array. No markdown, no explanation, no code fences.

Format: [{"question": "...", "answer": "..."}, ...]

Rules:
- Questions should test key concepts, not trivial facts
- Answers should be 1–2 sentences maximum
- Cover different aspects of the topic

Summary:
${summary.slice(0, 1500)}

JSON array:`.trim();
}

// ── Quiz prompt ───────────────────────────────────────────────────────────────
export function buildQuizPrompt(summary: string): string {
  return `Generate exactly 5 multiple-choice questions (MCQs) from the study notes summary below.
Return ONLY a valid JSON array. No markdown, no explanation, no code fences.

Format: [
  {
    "question": "...",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": 0,
    "explanation": "..."
  },
  ...
]

Rules:
- Each question must have exactly 4 options.
- The "answer" field must be the 0-based index of the correct option (0 to 3).
- Provide a brief, helpful explanation (1 sentence) for the correct answer.
- Questions should be challenging and cover different parts of the material.

Summary:
${summary.slice(0, 1500)}

JSON array:`.trim();
}

// ── Study Plan prompt ────────────────────────────────────────────────────────
export function buildStudyPlanPrompt(summary: string): string {
  return `Create a 3-day intensive study plan based on the study notes summary below.
Return ONLY a valid JSON object. No markdown, no explanation, no code fences.

Format: {
  "title": "...",
  "days": [
    {
      "day": 1,
      "goal": "...",
      "sessions": [
        { "time": "90 mins", "topic": "...", "activity": "..." },
        { "time": "60 mins", "topic": "...", "activity": "..." }
      ],
      "focus": ["point 1", "point 2"]
    },
    ...
  ]
}

Rules:
- The plan must be for exactly 3 days.
- Each day should have 2-3 sessions.
- Activities should be specific (e.g., "Review definitions", "Practice problems").
- Ensure topics are derived from the summary.

Summary:
${summary.slice(0, 1500)}

JSON object:`.trim();
}

// ── Mock Interview prompts ───────────────────────────────────────────────────
export function buildInterviewQuestionPrompt(summary: string, history: { role: string, content: string }[]): string {
  const historyText = history.map(h => `${h.role === 'user' ? 'Student' : 'Interviewer'}: ${h.content}`).join('\n');
  
  return `You are a technical interviewer. Based on the study notes summary below, ask ONE relevant and challenging technical question. 
If there is a previous conversation history, provide a very brief feedback on the last answer before asking the NEXT question.

Summary:
${summary.slice(0, 1500)}

Recent History:
${historyText}

Rules:
- Be professional and encouraging but rigorous.
- Ask only ONE question at a time.
- Keep your response under 3 sentences.
- If the student has answered 3 questions already, conclude the interview with a summary of their performance.`.trim();
}

export function buildInterviewFeedbackPrompt(question: string, answer: string): string {
  return `As a technical interviewer, evaluate the following student response to your question.
Return exactly 3 lines:
1. Score: [X/10]
2. What was good: [1-sentence feedback]
3. How to improve: [1-sentence tip]

Question: ${question}
Student's Answer: ${answer}`.trim();
}
