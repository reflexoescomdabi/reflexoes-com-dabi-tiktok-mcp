
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";

const PORT = Number(process.env.PORT || 3000);

function createServer() {
  const server = new McpServer({
    name: "reflexoes-com-dabi-tiktok-mcp",
    version: "0.1.0"
  });

  server.registerTool(
    "tiktok_mcp_status",
    {
      title: "Estado do TikTok MCP",
      description: "Verifica se o servidor TikTok MCP está ativo."
    },
    async () => ({
      content: [
        {
          type: "text",
          text: "O servidor TikTok MCP está ativo. A integração com as contas TikTok será adicionada nas próximas etapas."
        }
      ]
    })
  );

  return server;
}

const app = createMcpExpressApp({
  host: "0.0.0.0"
});

app.get("/", (_req, res) => {
  res.json({
    name: "REFLEXÕES COM DABI - TikTok MCP",
    status: "online",
    endpoint: "/mcp"
  });
});

app.post("/mcp", async (req, res) => {
  const server = createServer();

  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined
    });

    await server.connect(transport);

    await transport.handleRequest(req, res, req.body);

    res.on("close", () => {
      void transport.close();
      void server.close();
    });
  } catch (error) {
    console.error("Erro no servidor MCP:", error);

    if (!res.headersSent) {
      res.status(500).json({
        error: "Erro interno do servidor MCP"
      });
    }

    void server.close();
  }
});

app.get("/mcp", (_req, res) => {
  res.status(405).json({
    error: "Utiliza POST para comunicar com o servidor MCP."
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor TikTok MCP ativo na porta ${PORT}`);
});
