import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const server = new Server(
    { name: "mcp-tools-server", version: "1.0.0" },
    { capabilities: { tools: {} } }
);

// Email transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
});

// Define MCP tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "add_numbers",
                description: "Adds two numbers together",
                inputSchema: {
                    type: "object",
                    properties: {
                        a: {
                            type: "number",
                            description: "First number",
                        },
                        b: {
                            type: "number",
                            description: "Second number",
                        },
                    },
                    required: ["a", "b"],
                },
            },

            {
                name: "get_greeting",
                description: "Returns a personalized greeting message",
                inputSchema: {
                    type: "object",
                    properties: {
                        name: {
                            type: "string",
                            description: "Name of the person to greet",
                        },
                    },
                    required: ["name"],
                },
            },

            // NEW EMAIL TOOL
            {
                name: "send_email",
                description: "Send an email to a recipient",
                inputSchema: {
                    type: "object",
                    properties: {
                        to: {
                            type: "string",
                            description: "Recipient email address",
                        },
                        subject: {
                            type: "string",
                            description: "Email subject",
                        },
                        message: {
                            type: "string",
                            description: "Email message body",
                        },
                    },
                    required: ["to", "subject", "message"],
                },
            },
            {
                name: "read_json_file",
                description: "Reads and returns the contents of a JSON file from the MCP server folder",
                inputSchema: {
                    type: "object",
                    properties: {
                        filename: {
                            type: "string",
                            description: "Name of the JSON file, data.json",
                        },
                    },
                    required: ["filename"],
                },
            },
        ],
    };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    // ADD NUMBERS
    if (name === "add_numbers") {
        const { a, b } = args as {
            a: number;
            b: number;
        };

        return {
            content: [
                {
                    type: "text",
                    text: `The sum of ${a} and ${b} is ${a + b}`,
                },
            ],
        };
    }

    // GREETING
    if (name === "get_greeting") {
        const { name: personName } = args as {
            name: string;
        };

        return {
            content: [
                {
                    type: "text",
                    text: `Hello, ${personName}! Welcome to MCP.`,
                },
            ],
        };
    }
    if (name === "read_json_file") {
        const { filename } = args as {
            filename: string;
        };

        try {
            // Get the folder where mcp-tools.ts is located
            const __filename = fileURLToPath(import.meta.url);
            const __dirname = path.dirname(__filename);

            // Only allow JSON files
            if (!filename.toLowerCase().endsWith(".json")) {
                throw new Error("Only JSON files are allowed.");
            }

            // Prevent accessing files outside the MCP folder
            const filePath = path.resolve(__dirname, filename);

            if (!filePath.startsWith(__dirname + path.sep)) {
                throw new Error("Invalid file path.");
            }

            const fileContent = await fs.readFile(filePath, "utf-8");

            // Validate that it is valid JSON
            const jsonData = JSON.parse(fileContent);

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(jsonData, null, 2),
                    },
                ],
            };

        } catch (error) {
            return {
                content: [
                    {
                        type: "text",
                        text: `Failed to read JSON file: ${error instanceof Error
                            ? error.message
                            : "Unknown error"
                            }`,
                    },
                ],
                isError: true,
            };
        }
    }
    // SEND EMAIL
    if (name === "send_email") {
        const { to, subject, message } = args as {
            to: string;
            subject: string;
            message: string;
        };

        try {
            const info = await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to,
                subject,
                text: message,
            });

            return {
                content: [
                    {
                        type: "text",
                        text: `Email sent successfully to ${to}. Message ID: ${info.messageId}`,
                    },
                ],
            };
        } catch (error) {
            console.error("Email error:", error);

            return {
                content: [
                    {
                        type: "text",
                        text: `Failed to send email: ${error instanceof Error
                            ? error.message
                            : "Unknown error"
                            }`,
                    },
                ],
                isError: true,
            };
        }
    }

    throw new Error(`Unknown tool: ${name}`);
});

// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);

    console.error("[MCP Tools] Server running on stdio");
}

main().catch(console.error);