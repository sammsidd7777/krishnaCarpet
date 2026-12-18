import { createAssistantHandler } from '../../server/index.js';

const handler = createAssistantHandler({ serveStatic: false });

export default function assistantStatus(req, res) {
  return handler(req, res);
}
