# Gmail MCP Server

A dedicated Model Context Protocol (MCP) server for Gmail integration that provides tools for drafting, sending, and managing emails.

## Features

- **Email Drafting**: Create email drafts in your Gmail account
- **Email Sending**: Send emails directly through Gmail
- **Draft Management**: List, get, update, and delete email drafts
- **HTML Support**: Send both plain text and HTML emails
- **OAuth 2.0 Authentication**: Secure authentication with Gmail API

## Available Tools

- `gmail_draft_email` - Create a new email draft
- `gmail_send_email` - Send an email immediately
- `gmail_list_drafts` - List existing drafts
- `gmail_get_draft` - Get details of a specific draft
- `gmail_update_draft` - Update an existing draft
- `gmail_delete_draft` - Delete a draft

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Gmail API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gmail API
4. Configure OAuth consent screen
5. Create OAuth 2.0 credentials for desktop application
6. Download the credentials JSON file

### 3. Configure Credentials

1. Rename the downloaded file to `credentials.json`
2. Place it in the root directory of this server
3. The file should contain your OAuth 2.0 client credentials

### 4. Build and Run

```bash
# Build the server
npm run build

# Run in development mode
npm run dev

# Run in production mode
npm start
```

### 5. First-time Authentication

When you first run the server, it will:
1. Open a browser window for OAuth authentication
2. Prompt you to grant Gmail access permissions
3. Save authentication tokens locally for future use

## Usage with Claude

Add this server to your Claude MCP configuration:

```json
{
  "mcpServers": {
    "gmail": {
      "command": "node",
      "args": ["/path/to/gmail_mcp_server/dist/index.js"]
    }
  }
}
```

## Example Usage

### Draft an Email
```javascript
{
  "tool": "gmail_draft_email",
  "arguments": {
    "to": "recipient@example.com",
    "subject": "Meeting Reminder",
    "body": "Don't forget about our meeting tomorrow at 2 PM.",
    "isHtml": false
  }
}
```

### Send an Email
```javascript
{
  "tool": "gmail_send_email",
  "arguments": {
    "to": "recipient@example.com",
    "subject": "Project Update",
    "body": "<h1>Project Status</h1><p>Everything is on track!</p>",
    "isHtml": true
  }
}
```

## Security Notes

- Keep your `credentials.json` file secure and never commit it to version control
- The `token.json` file will be created automatically after first authentication
- Consider using service account credentials for production environments
- Regularly review and rotate your API credentials

## Troubleshooting

- **Authentication Error**: Delete `token.json` and re-authenticate
- **Permission Denied**: Ensure Gmail API is enabled and proper scopes are configured
- **Build Errors**: Make sure all dependencies are installed with `npm install`

## API Scopes

This server requires the following Gmail API scopes:
- `https://www.googleapis.com/auth/gmail.compose` - Create, read, update, and delete drafts. Send messages and drafts
- `https://www.googleapis.com/auth/gmail.modify` - All read/write operations except immediate, permanent deletion