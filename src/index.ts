// @ts-nocheck
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import fetch from "node-fetch";
import { z } from "zod";

const PORT = parseInt(process.env.PORT || "8080", 10);
const PIPEDRIVE_API_TOKEN = process.env.PIPEDRIVE_API_TOKEN || "";
const PIPEDRIVE_COMPANY_DOMAIN = process.env.PIPEDRIVE_COMPANY_DOMAIN || "";

function apiUrl(path: string): string {
  return `https://${PIPEDRIVE_COMPANY_DOMAIN}.pipedrive.com/api/v1${path}`;
}

async function pipedriveRequest(
  method: string,
  path: string,
  body?: any
): Promise<any> {
  const url = new URL(apiUrl(path));
  url.searchParams.set("api_token", PIPEDRIVE_API_TOKEN);

  const opts: any = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) {
    opts.body = JSON.stringify(body);
  }

  const res = await fetch(url.toString(), opts);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      `Pipedrive API error ${res.status}: ${JSON.stringify(data)}`
    );
  }
  return data;
}

const server = new McpServer({
  name: "pipedrive-complete",
  version: "1.0.0",
});

// ─── DEALS ───────────────────────────────────────────────────────────────────

server.tool(
  "create_deal",
  "Create a new deal in Pipedrive",
  {
    title: z.string().describe("Deal title"),
    value: z.number().optional().describe("Deal value"),
    currency: z.string().optional().describe("Currency code (e.g. USD)"),
    person_id: z.number().optional().describe("Person ID to associate"),
    org_id: z.number().optional().describe("Organization ID to associate"),
    pipeline_id: z.number().optional().describe("Pipeline ID"),
    stage_id: z.number().optional().describe("Stage ID"),
    status: z.enum(["open", "won", "lost", "deleted"]).optional(),
    expected_close_date: z.string().optional().describe("Expected close date (YYYY-MM-DD)"),
  },
  async (args) => {
    const data = await pipedriveRequest("POST", "/deals", args);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "get_deal",
  "Get a deal by ID",
  { id: z.number().describe("Deal ID") },
  async ({ id }) => {
    const data = await pipedriveRequest("GET", `/deals/${id}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "update_deal",
  "Update an existing deal",
  {
    id: z.number().describe("Deal ID"),
    title: z.string().optional(),
    value: z.number().optional(),
    currency: z.string().optional(),
    person_id: z.number().optional(),
    org_id: z.number().optional(),
    stage_id: z.number().optional(),
    status: z.enum(["open", "won", "lost", "deleted"]).optional(),
    expected_close_date: z.string().optional(),
  },
  async ({ id, ...rest }) => {
    const data = await pipedriveRequest("PUT", `/deals/${id}`, rest);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "delete_deal",
  "Delete a deal by ID",
  { id: z.number().describe("Deal ID") },
  async ({ id }) => {
    const data = await pipedriveRequest("DELETE", `/deals/${id}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "list_deals",
  "List deals with optional filters",
  {
    status: z.enum(["open", "won", "lost", "deleted", "all_not_deleted"]).optional(),
    limit: z.number().optional().default(50),
    start: z.number().optional().default(0),
    sort: z.string().optional().describe("Field to sort by (e.g. add_time DESC)"),
  },
  async (args) => {
    const params = new URLSearchParams();
    if (args.status) params.set("status", args.status);
    params.set("limit", String(args.limit ?? 50));
    params.set("start", String(args.start ?? 0));
    if (args.sort) params.set("sort", args.sort);
    const data = await pipedriveRequest("GET", `/deals?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "search_deals",
  "Search for deals by term",
  {
    term: z.string().describe("Search term"),
    fields: z.string().optional().describe("Fields to search (e.g. title,notes)"),
    limit: z.number().optional().default(20),
  },
  async ({ term, fields, limit }) => {
    const params = new URLSearchParams({ term, limit: String(limit ?? 20) });
    if (fields) params.set("fields", fields);
    const data = await pipedriveRequest("GET", `/deals/search?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "move_deal_stage",
  "Move a deal to a different pipeline stage",
  {
    id: z.number().describe("Deal ID"),
    stage_id: z.number().describe("Target stage ID"),
  },
  async ({ id, stage_id }) => {
    const data = await pipedriveRequest("PUT", `/deals/${id}`, { stage_id });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ─── CONTACTS / PERSONS ──────────────────────────────────────────────────────

server.tool(
  "create_person",
  "Create a new person (contact) in Pipedrive",
  {
    name: z.string().describe("Full name"),
    email: z.array(z.string()).optional().describe("Email addresses"),
    phone: z.array(z.string()).optional().describe("Phone numbers"),
    org_id: z.number().optional().describe("Organization ID"),
  },
  async ({ name, email, phone, org_id }) => {
    const body: any = { name };
    if (email) body.email = email;
    if (phone) body.phone = phone;
    if (org_id) body.org_id = org_id;
    const data = await pipedriveRequest("POST", "/persons", body);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "get_person",
  "Get a person by ID",
  { id: z.number().describe("Person ID") },
  async ({ id }) => {
    const data = await pipedriveRequest("GET", `/persons/${id}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "update_person",
  "Update an existing person",
  {
    id: z.number().describe("Person ID"),
    name: z.string().optional(),
    email: z.array(z.string()).optional(),
    phone: z.array(z.string()).optional(),
    org_id: z.number().optional(),
  },
  async ({ id, ...rest }) => {
    const data = await pipedriveRequest("PUT", `/persons/${id}`, rest);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "delete_person",
  "Delete a person by ID",
  { id: z.number().describe("Person ID") },
  async ({ id }) => {
    const data = await pipedriveRequest("DELETE", `/persons/${id}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "list_persons",
  "List all persons (contacts)",
  {
    limit: z.number().optional().default(50),
    start: z.number().optional().default(0),
  },
  async ({ limit, start }) => {
    const params = new URLSearchParams({
      limit: String(limit ?? 50),
      start: String(start ?? 0),
    });
    const data = await pipedriveRequest("GET", `/persons?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "search_persons",
  "Search for persons by term",
  {
    term: z.string().describe("Search term"),
    limit: z.number().optional().default(20),
  },
  async ({ term, limit }) => {
    const params = new URLSearchParams({ term, limit: String(limit ?? 20) });
    const data = await pipedriveRequest("GET", `/persons/search?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ─── ORGANIZATIONS ────────────────────────────────────────────────────────────

server.tool(
  "create_org",
  "Create a new organization",
  {
    name: z.string().describe("Organization name"),
    address: z.string().optional(),
    owner_id: z.number().optional(),
  },
  async (args) => {
    const data = await pipedriveRequest("POST", "/organizations", args);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "get_org",
  "Get an organization by ID",
  { id: z.number().describe("Organization ID") },
  async ({ id }) => {
    const data = await pipedriveRequest("GET", `/organizations/${id}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "update_org",
  "Update an organization",
  {
    id: z.number().describe("Organization ID"),
    name: z.string().optional(),
    address: z.string().optional(),
  },
  async ({ id, ...rest }) => {
    const data = await pipedriveRequest("PUT", `/organizations/${id}`, rest);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "list_orgs",
  "List all organizations",
  {
    limit: z.number().optional().default(50),
    start: z.number().optional().default(0),
  },
  async ({ limit, start }) => {
    const params = new URLSearchParams({
      limit: String(limit ?? 50),
      start: String(start ?? 0),
    });
    const data = await pipedriveRequest("GET", `/organizations?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "search_orgs",
  "Search for organizations by term",
  {
    term: z.string().describe("Search term"),
    limit: z.number().optional().default(20),
  },
  async ({ term, limit }) => {
    const params = new URLSearchParams({ term, limit: String(limit ?? 20) });
    const data = await pipedriveRequest("GET", `/organizations/search?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ─── ACTIVITIES ───────────────────────────────────────────────────────────────

server.tool(
  "create_activity",
  "Create a new activity (call, meeting, task, etc.)",
  {
    subject: z.string().describe("Activity subject"),
    type: z.string().describe("Activity type (call, meeting, task, email, deadline)"),
    due_date: z.string().optional().describe("Due date (YYYY-MM-DD)"),
    due_time: z.string().optional().describe("Due time (HH:MM)"),
    duration: z.string().optional().describe("Duration (HH:MM)"),
    deal_id: z.number().optional(),
    person_id: z.number().optional(),
    org_id: z.number().optional(),
    note: z.string().optional(),
  },
  async (args) => {
    const data = await pipedriveRequest("POST", "/activities", args);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "list_activities",
  "List activities with optional filters",
  {
    type: z.string().optional(),
    start_date: z.string().optional().describe("Filter by start date (YYYY-MM-DD)"),
    end_date: z.string().optional().describe("Filter by end date (YYYY-MM-DD)"),
    done: z.number().optional().describe("0 = not done, 1 = done"),
    limit: z.number().optional().default(50),
    start: z.number().optional().default(0),
  },
  async (args) => {
    const params = new URLSearchParams();
    if (args.type) params.set("type", args.type);
    if (args.start_date) params.set("start_date", args.start_date);
    if (args.end_date) params.set("end_date", args.end_date);
    if (args.done !== undefined) params.set("done", String(args.done));
    params.set("limit", String(args.limit ?? 50));
    params.set("start", String(args.start ?? 0));
    const data = await pipedriveRequest("GET", `/activities?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "update_activity",
  "Update an existing activity",
  {
    id: z.number().describe("Activity ID"),
    subject: z.string().optional(),
    type: z.string().optional(),
    due_date: z.string().optional(),
    due_time: z.string().optional(),
    note: z.string().optional(),
    done: z.number().optional().describe("0 or 1"),
  },
  async ({ id, ...rest }) => {
    const data = await pipedriveRequest("PUT", `/activities/${id}`, rest);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "delete_activity",
  "Delete an activity by ID",
  { id: z.number().describe("Activity ID") },
  async ({ id }) => {
    const data = await pipedriveRequest("DELETE", `/activities/${id}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "mark_done",
  "Mark an activity as done",
  { id: z.number().describe("Activity ID") },
  async ({ id }) => {
    const data = await pipedriveRequest("PUT", `/activities/${id}`, { done: 1 });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ─── PIPELINES & STAGES ───────────────────────────────────────────────────────

server.tool(
  "list_pipelines",
  "List all pipelines",
  {},
  async () => {
    const data = await pipedriveRequest("GET", "/pipelines");
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "get_pipeline",
  "Get a pipeline by ID",
  { id: z.number().describe("Pipeline ID") },
  async ({ id }) => {
    const data = await pipedriveRequest("GET", `/pipelines/${id}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "list_stages",
  "List stages for a pipeline",
  { pipeline_id: z.number().optional().describe("Pipeline ID (omit for all stages)") },
  async ({ pipeline_id }) => {
    const params = new URLSearchParams();
    if (pipeline_id) params.set("pipeline_id", String(pipeline_id));
    const data = await pipedriveRequest("GET", `/stages?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ─── NOTES ────────────────────────────────────────────────────────────────────

server.tool(
  "add_note",
  "Add a note to a deal, person, or organization",
  {
    content: z.string().describe("Note content (HTML supported)"),
    deal_id: z.number().optional(),
    person_id: z.number().optional(),
    org_id: z.number().optional(),
  },
  async (args) => {
    const data = await pipedriveRequest("POST", "/notes", args);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "list_notes",
  "List notes with optional filters",
  {
    deal_id: z.number().optional(),
    person_id: z.number().optional(),
    org_id: z.number().optional(),
    limit: z.number().optional().default(50),
    start: z.number().optional().default(0),
  },
  async (args) => {
    const params = new URLSearchParams();
    if (args.deal_id) params.set("deal_id", String(args.deal_id));
    if (args.person_id) params.set("person_id", String(args.person_id));
    if (args.org_id) params.set("org_id", String(args.org_id));
    params.set("limit", String(args.limit ?? 50));
    params.set("start", String(args.start ?? 0));
    const data = await pipedriveRequest("GET", `/notes?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "update_note",
  "Update an existing note",
  {
    id: z.number().describe("Note ID"),
    content: z.string().describe("Updated note content"),
  },
  async ({ id, content }) => {
    const data = await pipedriveRequest("PUT", `/notes/${id}`, { content });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "delete_note",
  "Delete a note by ID",
  { id: z.number().describe("Note ID") },
  async ({ id }) => {
    const data = await pipedriveRequest("DELETE", `/notes/${id}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────

server.tool(
  "create_product",
  "Create a new product in Pipedrive",
  {
    name: z.string().describe("Product name"),
    code: z.string().optional().describe("Product code/SKU"),
    unit: z.string().optional(),
    tax: z.number().optional().describe("Tax percentage"),
    prices: z
      .array(
        z.object({
          price: z.number(),
          currency: z.string(),
        })
      )
      .optional(),
  },
  async (args) => {
    const data = await pipedriveRequest("POST", "/products", args);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "list_products",
  "List all products",
  {
    limit: z.number().optional().default(50),
    start: z.number().optional().default(0),
  },
  async ({ limit, start }) => {
    const params = new URLSearchParams({
      limit: String(limit ?? 50),
      start: String(start ?? 0),
    });
    const data = await pipedriveRequest("GET", `/products?${params}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "add_product_to_deal",
  "Add a product to a deal",
  {
    deal_id: z.number().describe("Deal ID"),
    product_id: z.number().describe("Product ID"),
    item_price: z.number().describe("Price per unit"),
    quantity: z.number().describe("Quantity"),
    discount_percentage: z.number().optional().describe("Discount percentage"),
  },
  async ({ deal_id, ...rest }) => {
    const data = await pipedriveRequest(
      "POST",
      `/deals/${deal_id}/products`,
      rest
    );
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ─── REPORTS ─────────────────────────────────────────────────────────────────

server.tool(
  "get_deal_analytics",
  "Get deal analytics and summary statistics",
  {
    pipeline_id: z.number().optional().describe("Filter by pipeline ID"),
    stage_id: z.number().optional().describe("Filter by stage ID"),
    filter_id: z.number().optional().describe("Filter by saved filter ID"),
  },
  async (args) => {
    const params = new URLSearchParams();
    if (args.pipeline_id) params.set("pipeline_id", String(args.pipeline_id));
    if (args.stage_id) params.set("stage_id", String(args.stage_id));
    if (args.filter_id) params.set("filter_id", String(args.filter_id));
    const [summary, timeline] = await Promise.all([
      pipedriveRequest("GET", `/deals/summary?${params}`),
      pipedriveRequest(
        "GET",
        `/deals/timeline?${new URLSearchParams({ ...Object.fromEntries(params), interval: "month", amount: "3", field_key: "close_time" })}`
      ),
    ]);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ summary, timeline }, null, 2),
        },
      ],
    };
  }
);

server.tool(
  "get_activity_stats",
  "Get activity statistics",
  {
    start_date: z.string().describe("Start date (YYYY-MM-DD)"),
    end_date: z.string().describe("End date (YYYY-MM-DD)"),
  },
  async ({ start_date, end_date }) => {
    const params = new URLSearchParams({ start_date, end_date });
    const data = await pipedriveRequest(
      "GET",
      `/activities/collection?${params}`
    );
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "get_user_stats",
  "Get users and their deal/activity counts",
  {},
  async () => {
    const data = await pipedriveRequest("GET", "/users");
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ─── HTTP SERVER ─────────────────────────────────────────────────────────────

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", server: "pipedrive-complete", version: "1.0.0" });
});

app.all("/mcp", async (req, res) => {
  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err: any) {
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
});

app.listen(PORT, () => {
  console.log(`pipedrive-complete MCP server listening on port ${PORT}`);
});
