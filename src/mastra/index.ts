import { Mastra } from "@mastra/core/mastra";
import { PinoLogger } from "@mastra/loggers";
import { LibSQLStore } from "@mastra/libsql";
import { emailWorkflow } from "./workflows/email-workflow";
import { emailAgent } from "./agents/email-agent";

export const mastra = new Mastra({
  workflows: { emailWorkflow },
  agents: { emailAgent },
  storage: new LibSQLStore({
    url: ":memory:",
  }),
  logger: new PinoLogger({
    name: "Mastra",
    level: "info",
  }),
  observability: {
    default: { enabled: true },
  },
});
