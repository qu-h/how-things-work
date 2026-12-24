import { validateRepository } from "./run";

const result = validateRepository(undefined, process.argv.slice(2));
if (result.code) console.error(result.message);
else console.log(result.message);
process.exitCode = result.code;
