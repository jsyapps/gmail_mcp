import { google } from 'googleapis';
import { authenticate } from '@google-cloud/local-auth';
import fs from 'fs/promises';
import path from 'path';

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/spreadsheets'
];

const TOKEN_PATH = path.join('/Users/jessychen/Desktop/projects/tutoring_crm/gmail_mcp', 'token.json');
const CREDENTIALS_PATH = path.join('/Users/jessychen/Desktop/projects/tutoring_crm/gmail_mcp', 'credentials.json');

export class GmailService {
  private gmail: any;
  private auth: any;

  async initialize() {
    this.auth = await this.authorize();
    this.gmail = google.gmail({ version: 'v1', auth: this.auth });
  }

  private async loadSavedCredentials() {
    try {
      const content = await fs.readFile(TOKEN_PATH);
      const credentials = JSON.parse(content.toString());
      return google.auth.fromJSON(credentials) as any;
    } catch (err) {
      return null;
    }
  }

  private async saveCredentials(client: any) {
    const content = await fs.readFile(CREDENTIALS_PATH);
    const keys = JSON.parse(content.toString());
    const key = keys.installed || keys.web;
    const payload = JSON.stringify({
      type: 'authorized_user',
      client_id: key.client_id,
      client_secret: key.client_secret,
      refresh_token: client.credentials.refresh_token,
    });
    await fs.writeFile(TOKEN_PATH, payload);
  }

  private async authorize() {
    let client = await this.loadSavedCredentials();
    if (client) {
      return client;
    }
    client = await authenticate({
      scopes: SCOPES,
      keyfilePath: CREDENTIALS_PATH,
    });
    if (client && client.credentials) {
      await this.saveCredentials(client);
    }
    return client;
  }

  async draftEmail(to: string, subject: string, body: string, isHtml: boolean = false) {
    if (!this.gmail) {
      throw new Error('Gmail service not initialized. Call initialize() first.');
    }

    const mimeType = isHtml ? 'text/html' : 'text/plain';
    const messageParts = [
      `To: ${to}`,
      `Subject: ${subject}`,
      `Content-Type: ${mimeType}; charset=utf-8`,
      '',
      body
    ];

    const message = messageParts.join('\n');
    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    try {
      const res = await this.gmail.users.drafts.create({
        userId: 'me',
        requestBody: {
          message: {
            raw: encodedMessage,
          },
        },
      });
      return res.data;
    } catch (error) {
      throw new Error(`Failed to create draft: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async sendEmail(to: string, subject: string, body: string, isHtml: boolean = false) {
    if (!this.gmail) {
      throw new Error('Gmail service not initialized. Call initialize() first.');
    }

    const mimeType = isHtml ? 'text/html' : 'text/plain';
    const messageParts = [
      `To: ${to}`,
      `Subject: ${subject}`,
      `Content-Type: ${mimeType}; charset=utf-8`,
      '',
      body
    ];

    const message = messageParts.join('\n');
    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    try {
      const res = await this.gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedMessage,
        },
      });
      return res.data;
    } catch (error) {
      throw new Error(`Failed to send email: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async listDrafts(maxResults: number = 10) {
    if (!this.gmail) {
      throw new Error('Gmail service not initialized. Call initialize() first.');
    }

    try {
      const res = await this.gmail.users.drafts.list({
        userId: 'me',
        maxResults,
      });
      return res.data.drafts || [];
    } catch (error) {
      throw new Error(`Failed to list drafts: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async getDraft(draftId: string) {
    if (!this.gmail) {
      throw new Error('Gmail service not initialized. Call initialize() first.');
    }

    try {
      const res = await this.gmail.users.drafts.get({
        userId: 'me',
        id: draftId,
        format: 'full',
      });
      return res.data;
    } catch (error) {
      throw new Error(`Failed to get draft: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async deleteDraft(draftId: string) {
    if (!this.gmail) {
      throw new Error('Gmail service not initialized. Call initialize() first.');
    }

    try {
      const res = await this.gmail.users.drafts.delete({
        userId: 'me',
        id: draftId,
      });
      return res.data;
    } catch (error) {
      throw new Error(`Failed to delete draft: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async updateDraft(draftId: string, to: string, subject: string, body: string, isHtml: boolean = false) {
    if (!this.gmail) {
      throw new Error('Gmail service not initialized. Call initialize() first.');
    }

    const mimeType = isHtml ? 'text/html' : 'text/plain';
    const messageParts = [
      `To: ${to}`,
      `Subject: ${subject}`,
      `Content-Type: ${mimeType}; charset=utf-8`,
      '',
      body
    ];

    const message = messageParts.join('\n');
    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    try {
      const res = await this.gmail.users.drafts.update({
        userId: 'me',
        id: draftId,
        requestBody: {
          message: {
            raw: encodedMessage,
          },
        },
      });
      return res.data;
    } catch (error) {
      throw new Error(`Failed to update draft: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}