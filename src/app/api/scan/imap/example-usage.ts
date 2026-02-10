/**
 * Example usage of the /api/scan/imap endpoint
 * 
 * This file demonstrates how to call the IMAP scanning API route
 * to fetch receipts, invoices, subscriptions, and renewals from Gmail.
 * 
 * IMPORTANT: Before using this API:
 * 1. Enable 2-Factor Authentication on your Gmail account
 * 2. Generate an App Password at: https://myaccount.google.com/apppasswords
 * 3. Use the App Password (not your regular Gmail password) in the API call
 */

interface ScanImapResponse {
    success: boolean;
    count?: number;
    emails?: Array<{
        date: string;
        from: string;
        subject: string;
        textBody: string;
    }>;
    error?: string;
}

/**
 * Scan Gmail IMAP for receipts and invoices
 */
async function scanGmailForReceipts(email: string, appPassword: string): Promise<ScanImapResponse> {
    try {
        const response = await fetch('/api/scan/imap', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email,
                appPassword,
            }),
        });

        const data: ScanImapResponse = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to scan emails');
        }

        return data;
    } catch (error) {
        console.error('Error scanning Gmail:', error);
        throw error;
    }
}

/**
 * Example usage in a React component or client-side code
 */
export async function exampleUsage() {
    // IMPORTANT: Never hardcode credentials in production!
    // This is just an example. In production, get these from user input or secure storage.
    const email = 'your-email@gmail.com';
    const appPassword = 'your-app-password'; // 16-character app password from Google

    try {
        console.log('Scanning Gmail for receipts and invoices...');

        const result = await scanGmailForReceipts(email, appPassword);

        if (result.success && result.emails) {
            console.log(`Found ${result.count} emails:`);

            result.emails.forEach((email, index) => {
                console.log(`\n--- Email ${index + 1} ---`);
                console.log(`Date: ${email.date}`);
                console.log(`From: ${email.from}`);
                console.log(`Subject: ${email.subject}`);
                console.log(`Body Preview: ${email.textBody?.substring(0, 100)}...`);
            });

            return result.emails;
        } else {
            console.error('Scan failed:', result.error);
            return [];
        }
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

/**
 * Example usage in a server component or API route
 */
export async function serverSideExample(email: string, appPassword: string) {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

    const response = await fetch(`${baseUrl}/api/scan/imap`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email,
            appPassword,
        }),
    });

    return response.json();
}

export { scanGmailForReceipts };
