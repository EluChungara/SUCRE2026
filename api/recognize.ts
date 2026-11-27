import { handleRecognizeRequest } from '../src/server/recognize.ts'

export async function POST(request: Request): Promise<Response> {
  return handleRecognizeRequest(request)
}
