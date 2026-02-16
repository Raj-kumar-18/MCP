import { executeTool } from "./tools";

export async function handleToolCalls(
  aiResponse: any,
  sendMessageFn: (messages: any[]) => Promise<any>,
  toolExecutor: (name: string, input: any) => Promise<any> = executeTool, // default
  options?: { strictDisplayOnly?: boolean }
) {
  const toolsUsed: any[] = [];
  let loop = 0;

  while (loop++ < 5) {
    const calls = aiResponse?.response?.functionCalls?.() || [];
    if (!calls?.length) break;

    for (const call of calls) {
      const result = await toolExecutor(call.name, call.args);

      toolsUsed.push({ name: call.name, input: call.args, result });

      let responseToSend: any = result;
      if (options?.strictDisplayOnly) {
        responseToSend = { display: result.display }; // send only display if strict mode
      }

      aiResponse = await sendMessageFn([{ functionResponse: { name: call.name, response: responseToSend } }]);
    }
  }

  return { aiResponse, toolsUsed };
}

