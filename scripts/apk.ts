#!/usr/bin/env node
/**
 * specs/079. Genera la APK de pruebas: compila la web, la copia al proyecto Android y la empaqueta.
 * Usa `JAVA_HOME` y `ANDROID_HOME` si existen; si no, la carpeta `android-dev` del usuario.
 *
 *   npm run apk
 */
import { execSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const tools = join(homedir(), 'android-dev')
const javaDir = join(tools, 'java')
const jdk = existsSync(javaDir) ? readdirSync(javaDir).find((name) => name.startsWith('jdk-21')) : undefined
const env = {
  ...process.env,
  JAVA_HOME: process.env.JAVA_HOME_21 ?? (jdk ? join(javaDir, jdk) : process.env.JAVA_HOME),
  ANDROID_HOME: process.env.ANDROID_HOME ?? join(tools, 'sdk'),
}
const run = (command: string, cwd = '.') => execSync(command, { cwd, env, stdio: 'inherit' })

run('npm run build')
run('npx cap sync android')
run(process.platform === 'win32' ? '.\\gradlew.bat assembleDebug' : './gradlew assembleDebug', 'android')

mkdirSync('apk', { recursive: true })
copyFileSync('android/app/build/outputs/apk/debug/app-debug.apk', 'apk/battle-cats-web.apk')
console.log('· apk/battle-cats-web.apk')
