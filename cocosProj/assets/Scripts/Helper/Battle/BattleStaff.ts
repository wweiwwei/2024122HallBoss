import ArrayTool from "../../Utils/ArrayTool";
import BattleObject from "./BattleObject";
import { BattleProcessor, RoundSide } from "./BattleProcessor";

export default class BattleStaff {

    public attackStaff: BattleObject[];
    public defendStaff: BattleObject[];
    public attackIndex: number;
    public defendIndex: number;
    public actionSide: RoundSide;
    public battleProcessor: BattleProcessor;

    constructor(attackStaff: BattleObject[],
        defendStaff: BattleObject[],
        attackIndex: number,
        defendIndex: number,
        actionSide: RoundSide,
        battleProcessor: BattleProcessor,
    ) {
        this.attackStaff = attackStaff;
        this.defendStaff = defendStaff;
        this.attackIndex = attackIndex;
        this.defendIndex = defendIndex;
        this.actionSide = actionSide;
        this.battleProcessor = battleProcessor;
    }

    getSelfOnField(side: RoundSide = this.actionSide): BattleObject {
        if (side === RoundSide.Attack) {
            // 服务器逻辑同步，数组越界错误规避
            if (this.attackIndex < 0 || this.attackIndex >= this.attackStaff.length) {
                return null;
            }
            return this.attackStaff[this.attackIndex];
        } else {
            if (this.defendIndex < 0 || this.defendIndex >= this.defendStaff.length) {
                return null;
            }
            return this.defendStaff[this.defendIndex];
        }
    }

    getEnemyOnField(side: RoundSide = this.actionSide): BattleObject {
        if (side === RoundSide.Defend) {
            // 服务器逻辑同步，数组越界错误规避
            if (this.attackIndex < 0 || this.attackIndex >= this.attackStaff.length) {
                return null;
            }
            return this.attackStaff[this.attackIndex];
        } else {
            if (this.defendIndex < 0 || this.defendIndex >= this.defendStaff.length) {
                return null;
            }
            return this.defendStaff[this.defendIndex];
        }
    }

    getAllSelf(side: RoundSide = this.actionSide): BattleObject[] {
        if (side === RoundSide.Attack) {
            return this.attackStaff;
        } else {
            return this.defendStaff;
        }
    }

    getAllEnemy(side: RoundSide = this.actionSide): BattleObject[] {
        if (side === RoundSide.Defend) {
            return this.attackStaff;
        } else {
            return this.defendStaff;
        }
    }

    getAttackOnField() {
        return this.attackStaff[this.attackIndex];
    }

    getDefendOnField() {
        return this.defendStaff[this.defendIndex];
    }

}