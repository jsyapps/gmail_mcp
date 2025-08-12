#!/usr/bin/env node

import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { GmailService } from './gmail.js';

const gmailService = new GmailService();
let isInitialized = false;

const server = new Server(
  {
    name: 'gmail-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'gmail_draft_email',
        description: 'Create a draft email in Gmail',
        inputSchema: {
          type: 'object',
          properties: {
            to: {
              type: 'string',
              description: 'Recipient email address',
            },
            subject: {
              type: 'string',
              description: 'Email subject',
            },
            body: {
              type: 'string',
              description: 'Email body content',
            },
            isHtml: {
              type: 'boolean',
              description: 'Whether the body is HTML (default: false)',
            },
          },
          required: ['to', 'subject', 'body'],
        },
      },
      {
        name: 'gmail_send_email',
        description: 'Send an email through Gmail',
        inputSchema: {
          type: 'object',
          properties: {
            to: {
              type: 'string',
              description: 'Recipient email address',
            },
            subject: {
              type: 'string',
              description: 'Email subject',
            },
            body: {
              type: 'string',
              description: 'Email body content',
            },
            isHtml: {
              type: 'boolean',
              description: 'Whether the body is HTML (default: false)',
            },
          },
          required: ['to', 'subject', 'body'],
        },
      },
      {
        name: 'gmail_list_drafts',
        description: 'List Gmail drafts',
        inputSchema: {
          type: 'object',
          properties: {
            maxResults: {
              type: 'number',
              description: 'Maximum number of drafts to return (default: 10)',
            },
          },
        },
      },
      {
        name: 'gmail_get_draft',
        description: 'Get a specific Gmail draft',
        inputSchema: {
          type: 'object',
          properties: {
            draftId: {
              type: 'string',
              description: 'The ID of the draft to retrieve',
            },
          },
          required: ['draftId'],
        },
      },
      {
        name: 'gmail_delete_draft',
        description: 'Delete a Gmail draft',
        inputSchema: {
          type: 'object',
          properties: {
            draftId: {
              type: 'string',
              description: 'The ID of the draft to delete',
            },
          },
          required: ['draftId'],
        },
      },
      {
        name: 'gmail_update_draft',
        description: 'Update an existing Gmail draft',
        inputSchema: {
          type: 'object',
          properties: {
            draftId: {
              type: 'string',
              description: 'The ID of the draft to update',
            },
            to: {
              type: 'string',
              description: 'Recipient email address',
            },
            subject: {
              type: 'string',
              description: 'Email subject',
            },
            body: {
              type: 'string',
              description: 'Email body content',
            },
            isHtml: {
              type: 'boolean',
              description: 'Whether the body is HTML (default: false)',
            },
          },
          required: ['draftId', 'to', 'subject', 'body'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (!args) {
    throw new Error('Missing arguments');
  }

  if (!isInitialized) {
    throw new Error('Gmail service not initialized. Please check your credentials and authentication.');
  }

  const toolArgs = args as any;

  try {
    switch (name) {
      case 'gmail_draft_email': {
        const result = await gmailService.draftEmail(
          toolArgs.to,
          toolArgs.subject,
          toolArgs.body,
          toolArgs.isHtml || false
        );
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'gmail_send_email': {
        const result = await gmailService.sendEmail(
          toolArgs.to,
          toolArgs.subject,
          toolArgs.body,
          toolArgs.isHtml || false
        );
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'gmail_list_drafts': {
        const result = await gmailService.listDrafts(toolArgs.maxResults || 10);
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'gmail_get_draft': {
        const result = await gmailService.getDraft(toolArgs.draftId);
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'gmail_delete_draft': {
        const result = await gmailService.deleteDraft(toolArgs.draftId);
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'gmail_update_draft': {
        const result = await gmailService.updateDraft(
          toolArgs.draftId,
          toolArgs.to,
          toolArgs.subject,
          toolArgs.body,
          toolArgs.isHtml || false
        );
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  try {
    await gmailService.initialize();
    isInitialized = true;
    console.error('Gmail service initialized successfully');
  } catch (error) {
    console.error('Error: Gmail service initialization failed:', error);
    console.error('Please ensure credentials.json exists and token.json is valid');
    process.exit(1);
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);