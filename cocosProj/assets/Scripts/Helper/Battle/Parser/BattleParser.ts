import { BattleSkillTbl } from "../../../tblDataManager/BattleSkillTbl"
import BattleObject from "../BattleObject"
import BattleSkill from "../BattleSkill"
import BattleParseEvent from "./BattleParseEvent"
import BattleParsePredicate from "./BattleParsePredicate"
import BattleParseSkillEffect from "./BattleParseSkillEffect"
import BattleParseTargetSelect from "./BattleParseTargetSelect"

export type BattleSkillInfo = {
    id: number,
    event: { target: string, key: string }[],
    predicate: (s: BattleSkill) => boolean,
    targetSelect: (s: BattleSkill) => BattleObject[],
    skillEffect: (s: BattleSkill) => void,
}

const parseSkillInfo: (tbl: BattleSkillTbl) => BattleSkillInfo = (tbl: BattleSkillTbl) => {
    // try {
    console.log(`战斗技能解析 ${tbl.id}`)
    const event = BattleParseEvent.parse(tbl.triggerEvent)
    const predicate = BattleParsePredicate.parse(tbl.triggerPredicate)
    const targetSelect = BattleParseTargetSelect.parse(tbl.targetSelect)
    const skillEffect = BattleParseSkillEffect.parse(tbl.skillEffect)
    return { id: tbl.id, event, predicate, targetSelect, skillEffect }
    // } catch (e) {
    //     console.log(tbl.id)
    //     console.log(e)
    // }

}

export default { parseSkillInfo }
