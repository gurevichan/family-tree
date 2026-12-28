// Builds index.html: the whole page and its data, encrypted with the family password.
// Usage: node tools/build.mjs            (uses private/password.txt, creating it if missing)
import {readFileSync as rd,writeFileSync as wr,existsSync as ex,readdirSync as ls} from 'node:fs';
import {randomBytes,randomInt,pbkdf2Sync,createCipheriv} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),p=(...a)=>path.join(root,...a);
if(!ex(p('private/data.json'))){console.error('private/data.json is missing. Copy the private folder next to tools/ first.');process.exit(1)}
if(!ex(p('private/password.txt'))){const A='abcdefghjkmnpqrstuvwxyz23456789';wr(p('private/password.txt'),Array.from({length:3},()=>Array.from({length:4},()=>A[randomInt(A.length)]).join('')).join('-')+'\n')}
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),shown=rd(p('private/password.txt'),'utf8').trim(),pw=norm(shown);
if(pw.length<12){console.error('The password needs at least 12 letters or digits (a-z, 0-9).');process.exit(1)}
const data=JSON.parse(rd(p('private/data.json'),'utf8')),ids=new Set(data.people.map(x=>x.id));
data.cfg=ex(p('private/config.json'))?JSON.parse(rd(p('private/config.json'),'utf8')):{};
if(data.cfg.answersUrl&&!/^https:\/\//.test(data.cfg.answersUrl)){console.error('answersUrl must start with https://');process.exit(1)}
data.photos={};const T={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
for(const f of ex(p('private/photos'))?ls(p('private/photos')):[]){const {name,ext}=path.parse(f),t=T[ext.toLowerCase()];if(!t)continue;if(!ids.has(name)){console.warn('Skipped photo '+f+': the file name must be a person id, such as I5.jpg');continue}data.photos[name]=`data:${t};base64,`+rd(p('private/photos',f)).toString('base64')}
const html=rd(p('private/app.html'),'utf8').replace('__DATA__',()=>JSON.stringify(data).replace(/</g,'\\u003c'));
const salt=randomBytes(16),iv=randomBytes(12),iter=600000,key=pbkdf2Sync(pw,salt,iter,32,'sha256'),c=createCipheriv('aes-256-gcm',key,iv);
const out=Buffer.concat([c.update(html,'utf8'),c.final(),c.getAuthTag()]),b=x=>x.toString('base64');
wr(p('index.html'),rd(p('tools/shell.html'),'utf8').replace('__PAYLOAD__',()=>JSON.stringify({iter,salt:b(salt),iv:b(iv),data:b(out)})));
console.log(`index.html built: ${data.people.length} people, ${Object.keys(data.photos).length} photos, answers ${data.cfg.answersUrl?'go to the sheet':'are sent by hand'}.`);
