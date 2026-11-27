import { handleRecognizeRequest } from '../src/server/recognize.js'

export async function POST(request: Request): Promise<Response> {
  return handleRecognizeRequest(request)
}
