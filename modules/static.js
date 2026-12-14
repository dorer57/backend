import { readFile } from 'node:fs/promises';

export async function sendFile(res, filePath, contentType) {
  const content = await readFile(filePath);
  res.writeHead(200, { 'Content-Type': contentType });
  res.end(content);
}