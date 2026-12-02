import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createTriageMcpServer } from "@/features/mcp-integration/server/mcp-server-instance";

function isAuthorized(request: Request): boolean {
  const expectedSecret = process.env.MCP_INTERNAL_SECRET?.trim();
  if (!expectedSecret) {
    return false;
  }
  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return false;
  }
  const [scheme, token] = authHeader.split(" ");
  return scheme?.toLowerCase() === "bearer" && token === expectedSecret;
}

async function handleMcpRequest(request: Request): Promise<Response> {
  if (!isAuthorized(request)) {
    return Response.json(
      {
        jsonrpc: "2.0",
        error: { code: -32001, message: "Unauthorized MCP request." },
        id: null,
      },
      { status: 401 }
    );
  }

  const server = createTriageMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  await server.connect(transport);

  // Don't close the server/transport here. `handleRequest` returns a
  // streaming `Response`; closing them before the body is consumed aborts the
  // stream, so MCP clients time out waiting for the initialize result. In
  // stateless mode the per-request server is released once the response is
  // fully read.
  return transport.handleRequest(request);
}

export async function POST(request: Request): Promise<Response> {
  return handleMcpRequest(request);
}

export async function GET(request: Request): Promise<Response> {
  return handleMcpRequest(request);
}

export async function DELETE(request: Request): Promise<Response> {
  return handleMcpRequest(request);
}
