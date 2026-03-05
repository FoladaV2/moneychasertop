import { ruleBasedAudit } from './ruleAudit';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Keep interfaces as they were for compatibility...
interface ParsedEmail {
    date: Date | undefined;
    from: string;
    subject: string | undefined;
    textBody: string | undefined;
}

interface Subscription {
    serviceName: string;
    amount: number;
    frequency: 'monthly' | 'yearly' | 'weekly';
    lastBilled: string;
    cancellationLink: string;
    isGhost: boolean;
    logo?: string;
    color?: string;
}

export async function auditEmails(emails: ParsedEmail[]): Promise<Subscription[]> {
    // 1. Try Rule-Based Audit first (FREE & FAST)
    const ruleBasedResults = await ruleBasedAudit(emails);

    // If we found everything we need or if there's no API key, return these
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey || ruleBasedResults.length > 0) {
        return ruleBasedResults;
    }

    // 2. Fallback to AI only if rules found nothing and API key is present
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const BATCH_SIZE = 15;
        const allSubscriptions: Subscription[] = [];

        for (let i = 0; i < emails.length; i += BATCH_SIZE) {
            const currentBatch = emails.slice(i, i + BATCH_SIZE);

            const emailDataForPrompt = currentBatch.map((email, idx) => ({
                id: i + idx,
                date: email.date ? new Date(email.date).toISOString() : 'Unknown',
                from: email.from,
                subject: email.subject,
                bodyFragment: email.textBody ? email.textBody.substring(0, 800) : 'No body',
            }));

            const prompt = `
          You are a high-level SaaS auditor. I will give you text from several emails.
          Identify which ones represent active, recurring subscriptions.

          Filter out one-time purchases like Uber rides, Amazon products, food delivery, etc.
          Only identify RECURRING subscriptions (e.g., Netflix, Spotify, AWS, GitHub, SaaS tools, Gym memberships).

          Here are the emails to analyze [Batch ${Math.floor(i / BATCH_SIZE) + 1}]:
          ${JSON.stringify(emailDataForPrompt, null, 2)}

          For each VALID subscription found, return a JSON object with these exact fields:
          - "serviceName": string (e.g. "Netflix")
          - "amount": number (extract the cost, e.g. 15.99)
          - "frequency": string (infer "monthly", "yearly", or "weekly" based on context or typical billing for the service)
          - "lastBilled": string (ISO 8601 Date string from the email date)
          - "cancellationLink": string (Find or infer the most DIRECT possible cancellation or account settings URL, e.g. "https://www.netflix.com/cancel", "https://github.com/settings/billing")
          - "isGhost": boolean (always set to true for now)
          - "logo": string (a high-quality emoji that represents the service, e.g. "🍿" for Netflix, "🎵" for Spotify, "🐦" for Twitter/X)
          - "color": string (the primary hex brand color, e.g. "#E50914" for Netflix)

          Return ONLY a valid JSON array of these objects.
          If no subscriptions are found, return an empty array [].
          Do not include any markdown formatting like \`\`\`json or explanation text. Just the raw JSON array.
        `;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            const jsonString = text.replace(/```json\n?|\n?```/g, '').trim();

            try {
                const batchSubscriptions: Subscription[] = JSON.parse(jsonString);
                allSubscriptions.push(...batchSubscriptions.map(s => ({
                    serviceName: s.serviceName,
                    amount: s.amount,
                    frequency: s.frequency as 'monthly' | 'yearly' | 'weekly',
                    lastBilled: s.lastBilled,
                    cancellationLink: s.cancellationLink,
                    isGhost: s.isGhost,
                    logo: s.logo,
                    color: s.color
                })));
            } catch (parseError) {
                console.error(`Failed to parse Gemini response for batch ${i}:`, parseError);
            }
        }
        return allSubscriptions;
    } catch (error) {
        console.error('AI Fallback failed:', error);
        return ruleBasedResults;
    }
}
