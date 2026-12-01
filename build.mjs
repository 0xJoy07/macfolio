// Compatibility entry point for the original JoyOS project.
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const result=spawnSync(process.execPath,[require.resolve('next/dist/bin/next'),'build','--webpack'],{stdio:'inherit'});
process.exitCode=result.status??1;
