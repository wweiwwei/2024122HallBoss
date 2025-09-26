import Test from "../../Test/Test";
import { SeedRand } from "../../Utils/SeedRand";
import { BattleEventBus } from "./BattleEventBus";
import BattleObject from "./BattleObject";
import { ReplayInfo, ReplayInfoType } from "./BattleReplay";
import BattleStaff from "./BattleStaff";

export class BattleProcessor {

    static debugLog = false

    private initAttackStaff: BattleObject[] = [];
    private initDefendStaff: BattleObject[] = [];
    private seed: number;

    private battleResult: BattleResult = null;

    private sr: SeedRand;
    public battleStaff: BattleStaff;
    public eventBus: BattleEventBus;

    public replayerInfoList: ReplayInfo[] = [];
    public needReplayerInfo: boolean = false;

    public roundCount = 0;

    constructor(attack: BattleObject[], defend: BattleObject[], seed?: number) {
        if (!seed) seed = Date.now() % 1000000;
        this.seed = seed;
        this.initAttackStaff = attack;
        this.initDefendStaff = defend;
        if (Test.isBattleDebug) {
            window["pb"] = this
            this.initAttackStaff[0].getInfo().skills = Test.debugSkill1
            this.initDefendStaff[0].getInfo().skills = Test.debugSkill2
        }
        this.eventBus = new BattleEventBus(this)
        this.init();
    }

    init(needReplay = false) {
        this.roundCount = 0;
        this.sr = new SeedRand(this.seed);
        this.battleStaff = new BattleStaff(
            this.initAttackStaff.map(obj => obj.getCopy()),
            this.initDefendStaff.map(obj => obj.getCopy()),
            -1, -1, RoundSide.Attack, this
        )
        this.needReplayerInfo = needReplay;
    }

    getRandom() {
        return this.sr.next();
    }

    beforeBattle() {
        if (BattleProcessor.debugLog) console.log("=========================战斗开始===========================")
        if (this.isDefendNothing()) {
            this.battleResult = BattleResult.Win;
            if (this.needReplayerInfo) {
                const info = new ReplayInfo(
                    ReplayInfoType.Battle_End,
                    null,
                    this.battleStaff.getAttackOnField(),
                    this.battleStaff.getDefendOnField()
                );
                this.insertReplay(info)
            }
            return;
        }
        this.battleStaff.attackStaff.forEach((obj, index) => {
            obj.init(this, index, RoundSide.Attack);
        })
        this.battleStaff.defendStaff.forEach((obj, index) => {
            obj.init(this, index, RoundSide.Defend);
        })
        this.eventBus.emit("battleBegin", null)
        this.bothEnter();
    }

    bothEnter() {
        if (this.isBattleEnd()) return
        this.battleStaff.actionSide = RoundSide.Attack;
        this.battleStaff.attackIndex += 1;
        this.battleStaff.defendIndex += 1;
        if (this.needReplayerInfo) {
            const info = new ReplayInfo(
                ReplayInfoType.Both_Enter,
                null,
                this.battleStaff.getAttackOnField(),
                this.battleStaff.getDefendOnField()
            );
            this.insertReplay(info)
        }
        const obj1 = this.battleStaff.getSelfOnField()
        obj1.enter()
        this.battleStaff.actionSide = RoundSide.Defend;
        const obj2 = this.battleStaff.getSelfOnField()
        obj2.enter()
    }

    bothQuit() {
        const obj1 = this.battleStaff.getSelfOnField()
        obj1.quit()
        const obj2 = this.battleStaff.getEnemyOnField()
        obj2.quit()
        if (this.needReplayerInfo) {
            const info = new ReplayInfo(
                ReplayInfoType.Both_Quit,
                null,
                this.battleStaff.getAttackOnField(),
                this.battleStaff.getDefendOnField()
            );
            this.insertReplay(info)
        }
        this.bothEnter();
    }

    nextRound() {
        if (this.isBattleEnd()) {
            if (BattleProcessor.debugLog) console.log("=====================战斗结束=========================")
            return true;
        }
        if (this.changePersonCheck()) return false;
        this.roundCount++;
        const obj = this.battleStaff.getSelfOnField()
        this.eventBus.emit("roundBegin", obj)
        obj.normalAttack();
        this.eventBus.emit("roundEnd", obj)
        if (this.changePersonCheck()) {

        } else {
            this.battleStaff.actionSide = this.battleStaff.actionSide === RoundSide.Attack ? RoundSide.Defend : RoundSide.Attack;
        }
        return false;
    }

    changePersonCheck() {
        if (!this.battleStaff.getAttackOnField().isALive() && !this.battleStaff.getDefendOnField().isALive()) {
            this.bothQuit();
            return true;
        } else if (!this.battleStaff.getAttackOnField().isALive()) {
            this.attackQuit();
            return true;
        } else if (!this.battleStaff.getDefendOnField().isALive()) {
            this.defendQuit();
            return true;
        }
        return false;
    }

    attackEnter() {
        if (this.isBattleEnd()) return
        this.battleStaff.attackIndex += 1;
        const obj = this.battleStaff.getAttackOnField()
        obj.enter()
        if (this.needReplayerInfo) {
            const info = new ReplayInfo(
                ReplayInfoType.Attack_Enter,
                null,
                this.battleStaff.getAttackOnField(),
                this.battleStaff.getDefendOnField()
            );
            this.insertReplay(info)
        }
    }

    attackQuit() {
        const obj = this.battleStaff.getAttackOnField()
        obj.quit()
        if (this.needReplayerInfo) {
            const info = new ReplayInfo(
                ReplayInfoType.Attack_Quit,
                null,
                this.battleStaff.getAttackOnField(),
                this.battleStaff.getDefendOnField()
            );
            this.insertReplay(info)
        }
        this.attackEnter();
    }

    defendEnter() {
        if (this.isBattleEnd()) return
        this.battleStaff.defendIndex += 1;
        const obj = this.battleStaff.getDefendOnField()
        obj.enter()
        if (this.needReplayerInfo) {
            const info = new ReplayInfo(
                ReplayInfoType.Defend_Enter,
                null,
                this.battleStaff.getAttackOnField(),
                this.battleStaff.getDefendOnField()
            );
            this.insertReplay(info)
        }
    }

    defendQuit() {
        const obj = this.battleStaff.getDefendOnField()
        obj.quit()
        if (this.needReplayerInfo) {
            const info = new ReplayInfo(
                ReplayInfoType.Defend_Quit,
                null,
                this.battleStaff.getAttackOnField(),
                this.battleStaff.getDefendOnField()
            );
            this.insertReplay(info)
        }
        this.defendEnter();
    }

    isBattleEnd() {
        const attackIndexOver = this.battleStaff.attackIndex >= this.battleStaff.attackStaff.length;
        const defendIndexOver = this.battleStaff.defendIndex >= this.battleStaff.defendStaff.length;
        const attackIsLastPerson = this.battleStaff.attackIndex == this.battleStaff.attackStaff.length - 1;
        const attackEnd = attackIsLastPerson && !this.battleStaff.getAttackOnField().isALive();
        const defendIsLastPerson = this.battleStaff.defendIndex == this.battleStaff.defendStaff.length - 1;
        const defendEnd = defendIsLastPerson && !this.battleStaff.getDefendOnField().isALive();
        if (attackIndexOver || attackEnd) {
            this.battleResult = BattleResult.Lost;
            if (this.needReplayerInfo) {
                const info = new ReplayInfo(
                    ReplayInfoType.Battle_End,
                    null,
                    this.battleStaff.getAttackOnField(),
                    this.battleStaff.getDefendOnField()
                );
                this.insertReplay(info)
            }
            return true;
        } else if (defendIndexOver || defendEnd) {
            this.battleResult = BattleResult.Win;
            if (this.needReplayerInfo) {
                const info = new ReplayInfo(
                    ReplayInfoType.Battle_End,
                    null,
                    this.battleStaff.getAttackOnField(),
                    this.battleStaff.getDefendOnField()
                );
                this.insertReplay(info)
            }
            return true;
        } else {
            return false;
        }
    }

    getBattleResult() {
        if (this.battleResult === null) {
            if (this.isDefendNothing()) {
                this.battleResult = BattleResult.Win;
            } else if (this.isAttackNothing()) {
                this.battleResult = BattleResult.Lost;
            } else {
                this.init(false);
                this.beforeBattle();
                while (!this.nextRound()) { }
            }
        }
        return this.battleResult;
    }

    isDefendNothing() {
        return this.initDefendStaff.length === 0;
    }

    isAttackNothing() {
        return this.initAttackStaff.length === 0;
    }

    insertReplay(info: ReplayInfo) {
        this.replayerInfoList.push(info);
    }

    getDefendLifeReduce() {
        if (this.battleResult === null) {
            if (this.isDefendNothing()) {
                this.battleResult = BattleResult.Win;
            } else {
                this.init(false);
                this.beforeBattle();
                while (!this.nextRound()) { }
            }
        }
        const originLife = this.battleStaff.defendStaff
            .map(obj => obj.getProperty("mhp"))
            .reduce((a, b) => a + b, 0);
        const currentLife = this.battleStaff.defendStaff
            .map(obj => obj.getProperty("hp"))
            .reduce((a, b) => a + b, 0);
        return originLife - currentLife;
    }

}

export enum BattleResult {
    Win = 1,
    Lost = 2
}

export enum RoundSide {
    Attack = 0,
    Defend = 1,
}
