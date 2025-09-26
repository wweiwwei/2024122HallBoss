
import { BattleActionResult } from "./BattleActions/BattleAction";
import BattleObject from "./BattleObject";

export class ReplayInfo {
    constructor(
        public type: ReplayInfoType,
        public actionResult: BattleActionResult,
        public attackObj: BattleObject,
        public defendObj: BattleObject,
    ) { }
}

export enum ReplayInfoType {
    Both_Enter,
    Both_Quit,
    Attack_Enter,
    Defend_Enter,
    Attack_Quit,
    Defend_Quit,
    Attack_Damage,
    Defend_Damage,
    // Attack_After_Damage, //攻方后一个人受到伤害
    // Defend_After_Damage, //守方后一个人受到伤害
    // Attack_Recover,
    // Defend_Recover,
    Battle_End,
}