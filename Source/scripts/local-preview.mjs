// Keep Wrangler's local config beside .dev.vars so the built preview can use
// the same login as the dev server. Never copy private settings into dist.
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
const server = 'dist/server';
const config = JSON.parse(readFileSync(join(server,'wrangler.json'),'utf8'));
config.main = join(server,config.main);
config.assets.directory = join(server,config.assets.directory);
writeFileSync('.wrangler-local.json', JSON.stringify(config,null,2));
