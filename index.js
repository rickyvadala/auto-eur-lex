import {readFileSync} from 'fs';
import vm from 'vm';

async function runZapierBlock(filePath, inputData = {}) {
  const code = readFileSync(filePath, 'utf-8');
  // Simulate Zapier's coercion: all inputData values become strings
  const stringifiedData = Object.fromEntries(
    Object.entries(inputData).map(([k, v]) => [
      k,
      typeof v === 'string' ? v : JSON.stringify(v),
    ]),
  );
  const context = vm.createContext({
    inputData: stringifiedData,
    output: {},
    fetch: globalThis.fetch,
    URL: globalThis.URL,
    URLSearchParams: globalThis.URLSearchParams,
    JSON: globalThis.JSON,
    console: globalThis.console,
    RegExp: globalThis.RegExp,
    Error: globalThis.Error,
    Array: globalThis.Array,
    Set: globalThis.Set,
    Object: globalThis.Object,
    String: globalThis.String,
    Number: globalThis.Number,
  });
  const script = new vm.Script(`(async () => { ${code} })()`);
  await script.runInContext(context);
  return context.output;
}

try {
  const step1 = await runZapierBlock('./src/zapier/1-keywords.js');
  const step2 = await runZapierBlock('./src/zapier/2-sparql.js', step1);
  const step3 = await runZapierBlock('./src/zapier/3-email.js', step2);
  console.log({email: step3.email, line_items: step3.line_items});
} catch (error) {
  console.error('Pipeline error:', error);
}
