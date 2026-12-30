// Local only. Do not copy .dev.vars or any development credentials to production.
import {pbkdf2Sync,randomBytes} from 'node:crypto';
import {existsSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
if (!existsSync('dist/server/wrangler.json')) throw Error('Run npm run build first.');
if (!existsSync('.dev.vars')){
 const password=randomBytes(18).toString('base64url');
 const salt=randomBytes(16);
 const iterations=100000;
 const hash=pbkdf2Sync(password,salt,iterations,32,'sha256').toString('base64url');
 const encoded=['pbkdf2',iterations,salt.toString('base64url'),hash].join('$');
 const variables=['MENU_OWNER_EMAIL=owner@example.test','ADMIN_PASSWORD_HASH='+encoded,
   'SESSION_SECRET='+randomBytes(48).toString('base64url')];
 writeFileSync('.dev.vars',variables.join('\n')+'\n',{flag:'wx',mode:0o600});
 console.log('Local admin password (save it now, shown once): '+password);
}else console.log('Using the existing .dev.vars file. No secrets were changed.');
const args=['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','execute','DB','--local','--config','dist/server/wrangler.json','--persist-to','.wrangler/state'];
const probe=spawnSync(process.execPath,[...args,'--json','--command',"SELECT name FROM sqlite_master WHERE type='table' AND name='menus'"],{encoding:'utf8'});
if(probe.status!==0)throw Error(probe.stderr);
if(JSON.parse(probe.stdout)[0].results.length===0){
 const run=spawnSync(process.execPath,[...args,'--file','drizzle/0000_abandoned_eternals.sql'],{stdio:'inherit'});
 if(run.status!==0)process.exit(1);
}
console.log('Local menu ready. Run npm run dev.');
