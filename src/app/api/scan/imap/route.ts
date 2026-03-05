import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';

interface EmailData {
    date: Date | undefined;
    from: string;
    subject: string | undefined;
    textBody: string | undefined;
}

interface RequestBody {
    email: string;
    appPassword: string;
}

export async function POST(request: NextRequest) {
    let client: ImapFlow | null = null;
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        return NextResponse.json(
            { error: 'Unauthorized' },
            { status: 401 }
        );
    }
    let body: RequestBody | null = null;
    try {
        // Parse request body
        body = await request.json();
        const { email, appPassword } = body as RequestBody;

        // Validate input
        if (!email || !appPassword) {
            return NextResponse.json(
                { error: 'Email and appPassword are required' },
                { status: 400 }
            );
        }

        // Initialize IMAP client
        client = new ImapFlow({
            host: 'imap.gmail.com',
            port: 993,
            secure: true,
            auth: {
                user: email,
                pass: appPassword,
            },
            logger: false, // Set to true for debugging
        });

        // Connect to Gmail
        await client.connect();
        logger.info('Connected to Gmail IMAP', { user_id: user.id, email });

        // Lock the INBOX mailbox
        const lock = await client.getMailboxLock('INBOX');

        try {
            // Calculate date 180 days ago
            const date180DaysAgo = new Date();
            date180DaysAgo.setDate(date180DaysAgo.getDate() - 180);

            // Format date for Gmail search (YYYY/MM/DD)
            const formattedDate = date180DaysAgo.toISOString().split('T')[0].replace(/-/g, '/');

            // Search for emails with receipts, invoices, subscriptions, or renewals in the subject
            // Using Gmail's advanced search syntax
            const searchCriteria = {
                gmraw: `subject:(receipt OR invoice OR subscription OR "renewal") after:${formattedDate}`,
            };

            console.log('Searching for emails with criteria:', searchCriteria);

            // Perform search
            const messages = [];
            for await (const message of client.fetch(searchCriteria, {
                envelope: true,
                source: true, // Get raw email source
            })) {
                messages.push(message);
            }

            console.log(`Found ${messages.length} messages`);

            // Process each message
            const emailData: EmailData[] = [];

            for (const message of messages) {
                try {
                    // Download raw email source
                    const source = message.source;

                    if (!source) {
                        logger.warn(`No source for message`, { seq: message.seq });
                        continue;
                    }

                    // Parse email using mailparser
                    const parsed = await simpleParser(source);

                    // Extract required fields
                    const emailObject: EmailData = {
                        date: parsed.date,
                        from: parsed.from?.text || 'Unknown',
                        subject: parsed.subject,
                        textBody: parsed.text,
                    };

                    emailData.push(emailObject);
                } catch (parseError) {
                    logger.error(`Error parsing message`, { seq: message.seq }, parseError);
                    // Continue processing other messages
                }
            }


            logger.info(`Successfully parsed emails`, { count: emailData.length, user_id: user.id });

            // Audit emails using Gemini to find subscriptions
            let subscriptions: unknown[] = [];
            try {
                logger.info('Auditing emails with Gemini', { user_id: user.id, email: body?.email });
                // Dynamically import to avoid circular dependency issues if any, though standard import is fine
                const { auditEmails } = await import('@/services/auditEmails');
                subscriptions = await auditEmails(emailData);
                logger.info(`Found subscriptions`, { user_id: user.id, email: body?.email, subscriptionCount: subscriptions.length });
            } catch (err) {
                logger.error('Error auditing emails', { user_id: user.id, email: body?.email }, err);
                // We still return success but with empty subscriptions if audit fails
            }

            // Return the email data and subscriptions
            return NextResponse.json({
                success: true,
                count: emailData.length,
                emails: emailData,
                subscriptionCount: subscriptions.length,
                subscriptions: subscriptions,
            });
        } finally {
            // Release the mailbox lock
            lock.release();
        }
    } catch (err) {
        // This catch block handles errors during request parsing, IMAP connection, or fetching
        logger.error('IMAP scan error: Authentication or connection failed', { user_id: user.id, email: body?.email }, err);

        let errorMessage = 'Failed to scan emails';
        let statusCode = 500;

        if (err instanceof Error) {
            if (err.message.includes('authentication') || err.message.includes('Invalid credentials')) {
                errorMessage = 'Authentication failed. Please check your email and app password.';
                statusCode = 401;
            } else if (err.message.includes('ENOTFOUND') || err.message.includes('ETIMEDOUT')) {
                errorMessage = 'Unable to connect to Gmail IMAP server. Please check your internet connection.';
                statusCode = 503;
            } else {
                errorMessage = err.message;
            }
        }

        return NextResponse.json(
            {
                success: false,
                error: errorMessage,
            },
            { status: statusCode }
        );
    } finally {
        // Ensure IMAP connection is properly closed
        if (client) {
            try {
                await client.logout();
                logger.info('IMAP connection closed', { user_id: user.id, email: body?.email });
            } catch (logoutError) {
                logger.error('Error during logout', { user_id: user.id, email: body?.email }, logoutError);
            }
        }
    }
}
