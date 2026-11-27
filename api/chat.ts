import { handleChatRequest } from '../src/server/chat.js'

export async function POST(request: Request): Promise<Response> {
  return handleChatRequest(request)
}
