# Pipedrive Complete MCP Server

Your sales team is losing deals because CRM updates happen after the fact, not in the moment. This MCP server puts your entire Pipedrive pipeline directly inside your AI assistant, so every deal update, contact log, and activity happens in real time, without switching tabs.

## Tools

| Category | Tool | Description |
|----------|------|-------------|
| Deals | `create_deal` | Create a new deal |
| Deals | `get_deal` | Get a deal by ID |
| Deals | `update_deal` | Update deal fields |
| Deals | `delete_deal` | Delete a deal |
| Deals | `list_deals` | List deals with filters |
| Deals | `search_deals` | Search deals by term |
| Deals | `move_deal_stage` | Move a deal to a different stage |
| Contacts | `create_person` | Create a new contact |
| Contacts | `get_person` | Get a person by ID |
| Contacts | `update_person` | Update person fields |
| Contacts | `delete_person` | Delete a person |
| Contacts | `list_persons` | List all contacts |
| Contacts | `search_persons` | Search contacts by term |
| Organizations | `create_org` | Create an organization |
| Organizations | `get_org` | Get an organization by ID |
| Organizations | `update_org` | Update an organization |
| Organizations | `list_orgs` | List all organizations |
| Organizations | `search_orgs` | Search organizations |
| Activities | `create_activity` | Create a call, meeting, task, etc. |
| Activities | `list_activities` | List activities with filters |
| Activities | `update_activity` | Update an activity |
| Activities | `delete_activity` | Delete an activity |
| Activities | `mark_done` | Mark an activity as done |
| Pipelines | `list_pipelines` | List all pipelines |
| Pipelines | `get_pipeline` | Get a pipeline by ID |
| Pipelines | `list_stages` | List stages for a pipeline |
| Notes | `add_note` | Add a note to a deal, person, or org |
| Notes | `list_notes` | List notes with filters |
| Notes | `update_note` | Update a note |
| Notes | `delete_note` | Delete a note |
| Products | `create_product` | Create a product |
| Products | `list_products` | List all products |
| Products | `add_product_to_deal` | Add a product to a deal |
| Reports | `get_deal_analytics` | Deal summary and timeline analytics |
| Reports | `get_activity_stats` | Activity statistics by date range |
| Reports | `get_user_stats` | User deal and activity counts |

## Setup

### Required Environment Variables

| Variable | Description |
|----------|-------------|
| `PIPEDRIVE_API_TOKEN` | Your Pipedrive API token (Settings > Personal preferences > API) |
| `PIPEDRIVE_COMPANY_DOMAIN` | Your Pipedrive subdomain (e.g., `mycompany` from `mycompany.pipedrive.com`) |

### Running Locally

```bash
npm install
PIPEDRIVE_API_TOKEN=your_token PIPEDRIVE_COMPANY_DOMAIN=mycompany npm start
```

The server starts on port 8080 by default. Set `PORT` to change it.

Health check: `GET /health`
MCP endpoint: `POST /mcp`

## Deploy on MCPize

The fastest way to run this in production is via [MCPize](https://mcpize.com/mcp/pipedrive-complete). One-click deploy, managed hosting, no DevOps required.

---

Built for teams scaling with AI. Learn more at [mastermindshq.business](https://mastermindshq.business).
