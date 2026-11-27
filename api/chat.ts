import { handleChatRequest } from '../src/server/chat.ts'

export async function POST(request: Request): Promise<Response> {
  return handleChatRequest(request)
}
