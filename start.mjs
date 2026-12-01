// Preserve the original localhost:4173 launch command after migrating to Next.js.
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
const require=createRequire(import.meta.url);
const mode=existsSync('.next/BUILD_ID')?'start':'dev';
process.argv=[process.execPath,require.resolve('next/dist/bin/next'),mode,'-p',process.env.PORT||'4173'];
require('next/dist/bin/next');
