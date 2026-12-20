import { mkdir } from 'node:fs/promises';
import app from './app.js';

const PORT = process.env.PORT || 3000;

await mkdir('./logs', { recursive: true });

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});