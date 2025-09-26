import express from 'express';
import cors from 'cors';
import { BattleProcessor, BattleResult } from './Battle/BattleProcessor';
import BattleObject from './Battle/BattleObject';
import { LoadTable } from './LoadTable';
import { BattleCalculateTool } from './BattleCalculateTool';
import { log } from './Logger';
import fs from 'fs';

console.log(LoadTable)
const app = express()
// 解决跨域
app.use(cors());
const bodyParser = require('body-parser'); // 引入body-parser模块
const multipart = require('connect-multiparty');//引入connect-multiparty模块

app.use(bodyParser.json({ limit: '50mb' })); // 解析json数据格式
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' })); // 解析form表单提交的数据application/x-www-form-urlencoded
app.use(multipart());//解析form-data提交数据
app.post("/battle", (req, res) => {
    try {
        const now = Date.now()
        const body = req.body
        const { seed, attackTeam, defendTeam, uuid } = body
        const attack: BattleObject[] = attackTeam.map(o => new BattleObject(o))
        const defend: BattleObject[] = defendTeam.map(o => new BattleObject(o))
        // const attackBp = BattleCalculateTool.getBpByList(attack)
        // const defendBp = BattleCalculateTool.getBpByList(defend)
        const processor = new BattleProcessor(attack, defend, seed)
        const attackWin = processor.getBattleResult() === BattleResult.Win
        res.send({ attackWin, uuid })
        // const bpDistance = attackBp - defendBp
        // if (attackWin && bpDistance < -1000000) {
        //     log(`abnormal attackWin distance:${bpDistance} attackBp:${attackBp} defendBp:${defendBp}`)
        //     log(`1 json:${JSON.stringify(req.body)}`)
        // } else if (!attackWin && bpDistance > 1000000) {
        //     log(`abnormal defendWin distance:${bpDistance} attackBp:${attackBp} defendBp:${defendBp}}`)
        //     log(`2 json:${JSON.stringify(req.body)}`)
        // }
        log(`battleEnd seed:${seed} attackWin:${attackWin} timeCost:${Date.now() - now} uuid:${uuid}`)
    }
    catch (e) {
        const { uuid } = req.body
        res.send({ attackWin: false, uuid })
        log(`battleError info:${JSON.stringify(req.body)}`)
        console.log(e.stack)
    }
})

app.post("/reloadTbl", (req, res) => {
    const { version, data } = req.body
    try {
        GTable.loadTblByData(JSON.parse(data))
        log(`${version} reload ok`)
        fs.writeFileSync("./src/resources/table.json", data, "utf-8")
        log(`${version} reload and write ok`)
        res.send({ hasLoad: true })
    } catch (e) {
        log(`${version} reload fail`)
        console.log(e.stack)
        res.send({ hasLoad: false })
    }
})

let ctx = null
app.get("/shutdown", (req, res) => {
    ctx.server.close()
})

const server = app.listen(13001, () => {
    console.log('服务器成功启动,端口号13001');
})

ctx = { server }