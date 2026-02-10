# IMAP Email Scanner API

This API route scans Gmail IMAP for receipts, invoices, subscriptions, and renewal emails from the last 180 days.

## Endpoint

```
POST /api/scan/imap
```

## Setup Requirements

### 1. Gmail App Password

Since this API uses IMAP to access Gmail, you need to generate an **App Password**:

1. **Enable 2-Factor Authentication** on your Gmail account
2. Go to [Google App Passwords](https://myaccount.google.com/apppasswords)
3. Select "Mail" and your device
4. Copy the 16-character password generated
5. Use this App Password (not your regular Gmail password) in API calls

### 2. Dependencies

The following packages are required (already installed):

```bash
npm install imapflow mailparser
npm install --save-dev @types/mailparser
```

## Request Format

### Headers
```
Content-Type: application/json
```

### Body
```json
{
  "email": "your-email@gmail.com",
  "appPassword": "your-16-char-app-password"
}
```

## Response Format

### Success Response (200)
```json
{
  "success": true,
  "count": 25,
  "emails": [
    {
      "date": "2026-01-15T10:30:00.000Z",
      "from": "Amazon <no-reply@amazon.com>",
      "subject": "Your Amazon.com order #123-4567890-1234567",
      "textBody": "Thank you for your order..."
    },
    {
      "date": "2026-01-10T14:22:00.000Z",
      "from": "Netflix <info@netflix.com>",
      "subject": "Your Netflix subscription renewal",
      "textBody": "Your subscription has been renewed..."
    }
  ]
}
```

### Error Response (400/401/500/503)
```json
{
  "success": false,
  "error": "Authentication failed. Please check your email and app password."
}
```

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Missing email or appPassword |
| 401 | Unauthorized - Invalid credentials |
| 500 | Internal Server Error - General error |
| 503 | Service Unavailable - Cannot connect to Gmail IMAP |

## Search Criteria

The API searches for emails matching:
- **Subject contains**: `receipt`, `invoice`, `subscription`, or `renewal`
- **Date range**: Last 180 days from today
- **Mailbox**: INBOX only

## Implementation Details

### IMAP Configuration
```typescript
{
  host: 'imap.gmail.com',
  port: 993,
  secure: true,
  auth: {
    user: email,
    pass: appPassword
  }
}
```

### Gmail Search Syntax
```typescript
{
  gmraw: `subject:(receipt OR invoice OR subscription OR "renewal") after:YYYY/MM/DD`
}
```

### Connection Management
- The IMAP connection is properly locked during mailbox access
- Connection is **always** closed in a `finally` block to prevent hanging connections
- Mailbox lock is released before connection logout

## Usage Example

### Client-Side (React Component)
```typescript
async function handleScanEmails() {
  const response = await fetch('/api/scan/imap', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: 'user@gmail.com',
      appPassword: 'abcd efgh ijkl mnop', // App Password from Google
    }),
  });

  const data = await response.json();

  if (data.success) {
    console.log(`Found ${data.count} emails`);
    data.emails.forEach(email => {
      console.log(`${email.date}: ${email.subject}`);
    });
  } else {
    console.error('Error:', data.error);
  }
}
```

### Server-Side (API Route or Server Component)
```typescript
const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/scan/imap`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: userEmail,
    appPassword: userAppPassword,
  }),
});

const result = await response.json();
```

## Security Considerations

⚠️ **IMPORTANT SECURITY NOTES:**

1. **Never store App Passwords in code or version control**
2. **Never log App Passwords** (logging is disabled in the implementation)
3. **Use environment variables** for any default credentials (if needed)
4. **Consider rate limiting** to prevent abuse
5. **Validate and sanitize** user input
6. **Use HTTPS** in production to encrypt credentials in transit
7. **Consider implementing authentication** to protect this endpoint
8. **Store credentials securely** if caching (use encryption)

## Performance Notes

- Scanning can take several seconds depending on the number of emails
- Consider implementing:
  - Loading states in the UI
  - Timeout handling (default Next.js timeout is 60 seconds)
  - Pagination for large result sets
  - Background job processing for large scans

## Troubleshooting

### "Authentication failed"
- Verify 2FA is enabled on Gmail
- Ensure you're using an App Password, not your regular password
- Check that the App Password is correctly copied (no spaces)

### "Unable to connect to Gmail IMAP server"
- Check internet connection
- Verify Gmail IMAP is enabled in Gmail settings
- Check firewall settings (port 993 must be open)

### "Connection timeout"
- Large mailboxes may take longer to scan
- Consider reducing the date range
- Implement pagination or background processing

### No emails returned
- Verify emails exist matching the search criteria
- Check that emails are in INBOX (not archived or in other folders)
- Try adjusting the search criteria

## Future Enhancements

Potential improvements:
- [ ] Add pagination support
- [ ] Support custom date ranges
- [ ] Support multiple mailbox folders
- [ ] Add attachment detection and extraction
- [ ] Implement caching to avoid repeated scans
- [ ] Add webhook support for real-time scanning
- [ ] Support other email providers (Outlook, Yahoo, etc.)
- [ ] Add email categorization (receipt vs invoice vs subscription)
- [ ] Extract structured data (amounts, dates, vendors)
