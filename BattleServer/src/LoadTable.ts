import fs from 'fs';
import BattleParser, { BattleSkillInfo } from './Battle/Parser/BattleParser';
import { ConfigPool } from './tbl/ConfigPool';

declare global {
    const GTable: ConfigPool
    const GIndex: TableIndex
}
class TableIndex {
    battle = new BattleIndex();
}
class BattleIndex {

    readonly skillInfoMap: Map<number, BattleSkillInfo> = (() => {
        const bTbls = GTable.getBattleSkillTblList()
        const res = new Map<number, BattleSkillInfo>()
        bTbls.forEach(t => res.set(t.id, BattleParser.parseSkillInfo(t)))
        return res
    })()

}

const table = fs.readFileSync("./src/resources/table.json", "utf-8")
const config = new ConfigPool()
config.loadTblByData(JSON.parse(table))
// @ts-ignore
global["GTable"] = config
// @ts-ignore
global["GIndex"] = new TableIndex()

export const LoadTable = "Table has load"
