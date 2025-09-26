import typescript from 'rollup-plugin-typescript2';
// import pkg from "./package.json"
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import { defineConfig } from 'rollup';
import dts from 'rollup-plugin-dts';

const mode = process.env.MODE;
const isProd = mode === 'prod';

export default defineConfig([
    {
        input: `main.ts`,
        output: [
            {
                file: "bundle.js",
                format: 'cjs',
                sourcemap: true
            }],
        plugins: [
            commonjs({
                include: /node_modules/
            }),
            typescript({
                useTsconfigDeclarationDir: true,
                tsconfigOverride: { compilerOptions: { sourceMap: true } }
            }),
            resolve()
        ]
    },
    /* 单独生成声明文件 */
    // {
    //     input: `main.ts`,
    //     plugins: [dts()],
    //     output: {
    //         format: 'esm',
    //         file: 'main.d.ts',
    //     },
    // },
]) 