import { validateRepository } from "./run";

const result = validateRepository();
if (result.code) console.error(result.message);
else console.log(result.message);
process.exitCode = result.code;
