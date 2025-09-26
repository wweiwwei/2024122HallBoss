import BattleObject from "./Battle/BattleObject"
import { BattleProcessor, BattleResult } from "./Battle/BattleProcessor"
import { getDateStr } from "./DateUtil";
import { LoadTable } from './LoadTable';
import fs from 'fs';

console.log(LoadTable)
const json = fs.readFileSync("./src/resources/test.json", "utf-8")
const now = Date.now()
const { seed, attackTeam, defendTeam } = JSON.parse(json)
const processor = new BattleProcessor(attackTeam.map(o => new BattleObject(o)), defendTeam.map(o => new BattleObject(o)), seed)
BattleProcessor.debugLog = true
const attackWin = processor.getBattleResult() === BattleResult.Win
console.log(`${getDateStr()} seed:${seed} attackWin:${attackWin} timeCost:${Date.now() - now}`)

// const axios = require('axios').default;

// const instance = axios.create({
//     baseURL: 'http://127.0.0.1:13001/',
//     timeout: 10000,
//     headers: { 'Content-Type': 'application/json' }
// });


// instance.post("/battle", JSON.parse(json))