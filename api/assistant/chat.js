import { createAssistantHandler } from '../../server/index.js';

const handler = createAssistantHandler({ serveStatic: false });

export default function assistantChat(req, res) {
  return handler(req, res);
}
