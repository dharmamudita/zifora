import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleCloudinarySignRequest } from './_lib/cloudinarySign';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleCloudinarySignRequest(req, res, process.env);
}
