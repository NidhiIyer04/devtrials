// Reads a GitHub issue from stdin and prints the trials in it that really clear, as JSON.
// This runs code written by strangers. Only ever run it in the locked container that
// .github/workflows/leaderboard.yml starts: no network, no secrets, nothing to write to.
import { unpackSubmission } from '../../src/board/submission';
import { verify } from '../../src/board/verify';

let text = '';
process.stdin.setEncoding('utf8');
for await (const part of process.stdin) text += part;
const print = process.stdout.write.bind(process.stdout);
const result = await verify(await unpackSubmission(text));
print(JSON.stringify(result), () => process.exit(0));
