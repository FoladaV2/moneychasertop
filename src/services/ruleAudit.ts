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

interface Rule {
    name: string;
    patterns: string[]; // domains or keywords in 'from'
    subjectKeywords: string[];
    logo: string;
    color: string;
    cancellationLink: string;
    defaultFrequency?: 'monthly' | 'yearly' | 'weekly';
}

const RULES: Rule[] = [
    {
        name: 'Netflix',
        patterns: ['netflix.com'],
        subjectKeywords: ['receipt', 'billing', 'your plan'],
        logo: '🍿',
        color: '#E50914',
        cancellationLink: 'https://www.netflix.com/cancel',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Spotify',
        patterns: ['spotify.com'],
        subjectKeywords: ['receipt', 'subscription'],
        logo: '🎵',
        color: '#1DB954',
        cancellationLink: 'https://www.spotify.com/account/subscription/cancel/',
        defaultFrequency: 'monthly'
    },
    {
        name: 'YouTube Premium',
        patterns: ['youtube.com', 'google.com'],
        subjectKeywords: ['YouTube Premium', 'membership'],
        logo: '📺',
        color: '#FF0000',
        cancellationLink: 'https://www.youtube.com/paid_memberships',
        defaultFrequency: 'monthly'
    },
    {
        name: 'ChatGPT Plus',
        patterns: ['openai.com'],
        subjectKeywords: ['invoice', 'receipt', 'ChatGPT'],
        logo: '🤖',
        color: '#10a37f',
        cancellationLink: 'https://chatgpt.com/#settings/billing',
        defaultFrequency: 'monthly'
    },
    {
        name: 'GitHub',
        patterns: ['github.com'],
        subjectKeywords: ['receipt', 'payment', 'subscription'],
        logo: '🐙',
        color: '#24292e',
        cancellationLink: 'https://github.com/settings/billing',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Vercel',
        patterns: ['vercel.com'],
        subjectKeywords: ['invoice', 'pro'],
        logo: '▲',
        color: '#000000',
        cancellationLink: 'https://vercel.com/dashboard/settings/billing',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Discord Nitro',
        patterns: ['discord.com', 'discordapp.com'],
        subjectKeywords: ['receipt', 'nitro'],
        logo: '🎮',
        color: '#5865F2',
        cancellationLink: 'https://discord.com/settings/billing',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Amazon Prime',
        patterns: ['amazon.com', 'amazon.co.uk'],
        subjectKeywords: ['prime', 'membership'],
        logo: '📦',
        color: '#FF9900',
        cancellationLink: 'https://www.amazon.com/gp/primecentral',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Google One',
        patterns: ['google.com'],
        subjectKeywords: ['Google One', 'storage', 'subscription'],
        logo: '☁️',
        color: '#4285F4',
        cancellationLink: 'https://one.google.com/settings',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Apple Services',
        patterns: ['apple.com'],
        subjectKeywords: ['receipt from apple', 'subscription'],
        logo: '🍎',
        color: '#000000',
        cancellationLink: 'https://buy.itunes.apple.com/WebObjects/MZFinance.woa/wa/manageSubscriptions',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Disney+',
        patterns: ['disneyplus.com'],
        subjectKeywords: ['subscription', 'receipt'],
        logo: '🏰',
        color: '#113CCF',
        cancellationLink: 'https://www.disneyplus.com/account/subscription',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Slack',
        patterns: ['slack.com'],
        subjectKeywords: ['invoice', 'receipt'],
        logo: '💬',
        color: '#4A154B',
        cancellationLink: 'https://slack.com/help/articles/204061886-Cancel-a-paid-plan',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Notion',
        patterns: ['notion.so'],
        subjectKeywords: ['invoice', 'subscription'],
        logo: '📝',
        color: '#000000',
        cancellationLink: 'https://www.notion.so/settings/billing',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Canva',
        patterns: ['canva.com'],
        subjectKeywords: ['receipt', 'subscription'],
        logo: '🎨',
        color: '#00C4CC',
        cancellationLink: 'https://www.canva.com/settings/billing-and-plans',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Claude Pro',
        patterns: ['anthropic.com'],
        subjectKeywords: ['subscription', 'payment'],
        logo: '🧠',
        color: '#D97757',
        cancellationLink: 'https://claude.ai/settings/billing',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Adobe Creative Cloud',
        patterns: ['adobe.com'],
        subjectKeywords: ['invoice', 'receipt', 'membership'],
        logo: '🖌️',
        color: '#FF0000',
        cancellationLink: 'https://account.adobe.com/plans',
        defaultFrequency: 'monthly'
    },
    {
        name: 'LinkedIn Premium',
        patterns: ['linkedin.com'],
        subjectKeywords: ['receipt', 'subscription'],
        logo: '💼',
        color: '#0077B5',
        cancellationLink: 'https://www.linkedin.com/premium/manage',
        defaultFrequency: 'monthly'
    },
    {
        name: 'X Premium',
        patterns: ['x.com', 'twitter.com'],
        subjectKeywords: ['receipt', 'subscription'],
        logo: '𝕏',
        color: '#000000',
        cancellationLink: 'https://twitter.com/settings/premium',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Dropbox',
        patterns: ['dropbox.com'],
        subjectKeywords: ['receipt', 'subscription'],
        logo: '📂',
        color: '#0061FF',
        cancellationLink: 'https://www.dropbox.com/account/plan',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Zoom',
        patterns: ['zoom.us'],
        subjectKeywords: ['invoice', 'receipt'],
        logo: '📹',
        color: '#2D8CFF',
        cancellationLink: 'https://zoom.us/billing',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Hulu',
        patterns: ['hulu.com'],
        subjectKeywords: ['subscription', 'receipt'],
        logo: '📺',
        color: '#1CE783',
        cancellationLink: 'https://help.hulu.com/s/article/cancel-hulu-subscription',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Audible',
        patterns: ['audible.com'],
        subjectKeywords: ['membership', 'subscription'],
        logo: '🎧',
        color: '#F5D130',
        cancellationLink: 'https://www.audible.com/account/overview',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Duolingo',
        patterns: ['duolingo.com'],
        subjectKeywords: ['subscription', 'super'],
        logo: '🦉',
        color: '#58CC02',
        cancellationLink: 'https://www.duolingo.com/settings/plus',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Midjourney',
        patterns: ['midjourney.com'],
        subjectKeywords: ['invoice', 'subscription'],
        logo: '🖼️',
        color: '#000000',
        cancellationLink: 'https://www.midjourney.com/account/',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Supabase',
        patterns: ['supabase.com', 'supabase.io'],
        subjectKeywords: ['invoice', 'pro plan'],
        logo: '⚡',
        color: '#3ECF8E',
        cancellationLink: 'https://supabase.com/dashboard/project/_/settings/billing',
        defaultFrequency: 'monthly'
    },
    {
        name: 'DigitalOcean',
        patterns: ['digitalocean.com'],
        subjectKeywords: ['invoice'],
        logo: '🌊',
        color: '#0080FF',
        cancellationLink: 'https://cloud.digitalocean.com/account/billing',
        defaultFrequency: 'monthly'
    },
    {
        name: 'Cloudflare',
        patterns: ['cloudflare.com'],
        subjectKeywords: ['invoice', 'subscription'],
        logo: '☁️',
        color: '#F38020',
        cancellationLink: 'https://dash.cloudflare.com/?to=/:account/billing',
        defaultFrequency: 'monthly'
    }
];

function extractAmount(text: string): number {
    // Look for currency patterns like $10.00, 10.00 USD, etc.
    const regex = /(?:\$|£|€|USD|EUR)\s?(\d+(?:\.\d{2})?)|(\d+(?:\.\d{2})?)\s?(?:USD|EUR|GBP|\$|£|€)/i;
    const match = text.match(regex);
    if (match) {
        return parseFloat(match[1] || match[2]);
    }
    return 0;
}

function detectFrequency(text: string, defaultFreq: 'monthly' | 'yearly' | 'weekly' = 'monthly'): 'monthly' | 'yearly' | 'weekly' {
    const lowText = text.toLowerCase();
    if (lowText.includes('yearly') || lowText.includes('annual')) return 'yearly';
    if (lowText.includes('weekly')) return 'weekly';
    if (lowText.includes('monthly')) return 'monthly';
    return defaultFreq;
}

export async function ruleBasedAudit(emails: ParsedEmail[]): Promise<Subscription[]> {
    const subscriptions: Subscription[] = [];

    for (const email of emails) {
        const from = email.from.toLowerCase();
        const subject = (email.subject || '').toLowerCase();
        const body = (email.textBody || '').toLowerCase();

        // 1. Check against known rules
        const matchedRule = RULES.find(rule =>
            rule.patterns.some(p => from.includes(p)) &&
            rule.subjectKeywords.some(k => subject.includes(k.toLowerCase()))
        );

        if (matchedRule) {
            const amount = extractAmount(email.textBody || '');
            if (amount > 0) {
                subscriptions.push({
                    serviceName: matchedRule.name,
                    amount: amount,
                    frequency: detectFrequency(email.textBody || '', matchedRule.defaultFrequency),
                    lastBilled: email.date ? new Date(email.date).toISOString() : new Date().toISOString(),
                    cancellationLink: matchedRule.cancellationLink,
                    isGhost: true,
                    logo: matchedRule.logo,
                    color: matchedRule.color
                });
                continue; // Move to next email
            }
        }

        // 2. Generic detection for unknown services
        // If it looks like a receipt and has recurring keywords
        const isReceipt = subject.includes('receipt') || subject.includes('invoice') || subject.includes('bill');
        const isRecurring = body.includes('subscription') || body.includes('recurring') || body.includes('renew') || body.includes('monthly') || body.includes('yearly');

        if (isReceipt && isRecurring) {
            const amount = extractAmount(email.textBody || '');
            if (amount > 0) {
                // Try to extract a name from 'From' field (e.g. "Github <noreply@github.com>" -> "Github")
                let name = email.from.split('<')[0].trim().replace(/"/g, '');
                if (!name || name.includes('@')) {
                    name = email.from.split('@')[0].split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
                }

                subscriptions.push({
                    serviceName: name || 'Unknown Service',
                    amount: amount,
                    frequency: detectFrequency(email.textBody || ''),
                    lastBilled: email.date ? new Date(email.date).toISOString() : new Date().toISOString(),
                    cancellationLink: `https://www.google.com/search?q=how+to+cancel+${encodeURIComponent(name || '')}+subscription`,
                    isGhost: true,
                    logo: '💳',
                    color: '#333333'
                });
            }
        }
    }

    // Deduplicate: If we have multiple receipts for the same service, take the latest one
    const uniqueMap = new Map<string, Subscription>();
    for (const sub of subscriptions) {
        const existing = uniqueMap.get(sub.serviceName);
        if (!existing || new Date(sub.lastBilled) > new Date(existing.lastBilled)) {
            uniqueMap.set(sub.serviceName, sub);
        }
    }

    return Array.from(uniqueMap.values());
}
