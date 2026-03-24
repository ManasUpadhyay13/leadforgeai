import { serve } from "inngest/next"
import { inngest } from "@/lib/inngest"
import { leadPipeline } from "@/lib/agents/pipeline"

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [leadPipeline],
})
