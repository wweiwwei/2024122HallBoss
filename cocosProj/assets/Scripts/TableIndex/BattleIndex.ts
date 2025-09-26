import BattleParser, { BattleSkillInfo } from "../Helper/Battle/Parser/BattleParser";
import { BattleSkillTbl } from "../tblDataManager/BattleSkillTbl";
import ArrayTool from "../Utils/ArrayTool";

export class BattleIndex {

    readonly skillInfoMap: Map<number, BattleSkillInfo> = (() => {
        const bTbls: BattleSkillTbl[] = ArrayTool.ObjectToArray(GTable.getAllBattleSkillTbl())
        const res = new Map<number, BattleSkillInfo>()
        bTbls.forEach(t => res.set(t.id, BattleParser.parseSkillInfo(t)))
        return res
    })()

}

