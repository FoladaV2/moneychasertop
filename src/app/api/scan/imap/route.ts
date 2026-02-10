import { NextRequest, NextResponse } from 'next/server';
import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';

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

    try {
        // Parse request body
        const body: RequestBody = await request.json();
        const { email, appPassword } = body;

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
        console.log('Connected to Gmail IMAP');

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
                        console.warn(`No source for message ${message.seq}`);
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
                    console.error(`Error parsing message ${message.seq}:`, parseError);
                    // Continue processing other messages
                }
            }


            console.log(`Successfully parsed ${emailData.length} emails`);

            // Audit emails using Gemini to find subscriptions
            let subscriptions: any[] = [];
            try {
                console.log('Auditing emails with Gemini...');
                // Dynamically import to avoid circular dependency issues if any, though standard import is fine
                const { auditEmails } = await import('@/services/auditEmails');
                subscriptions = await auditEmails(emailData);
                console.log(`Found ${subscriptions.length} subscriptions`);
            } catch (auditError) {
                console.error('Error auditing emails:', auditError);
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
    } catch (error) {
        console.error('Error scanning IMAP:', error);

        // Provide more specific error messages
        let errorMessage = 'Failed to scan emails';
        let statusCode = 500;

        if (error instanceof Error) {
            if (error.message.includes('authentication') || error.message.includes('Invalid credentials')) {
                errorMessage = 'Authentication failed. Please check your email and app password.';
                statusCode = 401;
            } else if (error.message.includes('ENOTFOUND') || error.message.includes('ETIMEDOUT')) {
                errorMessage = 'Unable to connect to Gmail IMAP server. Please check your internet connection.';
                statusCode = 503;
            } else {
                errorMessage = error.message;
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
                console.log('IMAP connection closed');
            } catch (logoutError) {
                console.error('Error during logout:', logoutError);
            }
        }
    }
}
