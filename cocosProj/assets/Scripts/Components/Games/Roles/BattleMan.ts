
import GameDef from "../../../Config/GameDef";
import BaseComp from "../../../Framework/UI/BaseComp"
import { ReplayInfo, ReplayInfoType } from "../../../Helper/Battle/BattleReplay";
import Loader from "../../../Utils/Loader";
import DamageText from "../../UI/DamageText";

enum BattleManState {
    MoveIn = 0,
    MoveOut = 1,
    Attacking = 2,
    Defending = 3,
    Waiting = 4
}

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Roles/BattleMan")
export default class BattleMan extends BaseComp {

    @property(sp.Skeleton)
    spine: sp.Skeleton = null;

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property(cc.Label)
    lvLabel: cc.Label = null;

    @property(cc.ProgressBar)
    progressBar: cc.ProgressBar = null;

    @property(cc.Label)
    progressLabel: cc.Label = null;

    @property(cc.Sprite)
    qualitySp: cc.Sprite = null;

    @property(cc.Node)
    qualityBg: cc.Node = null;

    @property(cc.Node)
    infoNode: cc.Node = null;

    @property(cc.Prefab)
    damageTxt: cc.Prefab = null;

    private isLeft = false;
    private enterSpeed = GameDef.Battle.enterSpeed;
    private leaveSpeed = GameDef.Battle.leaveSpeed;
    private battleProgressPerSecond = 1 / GameDef.Battle.battleDuration;
    private initOffset = GameDef.Battle.initOffset;
    private maxScaleY = GameDef.Battle.maxScaleY;
    private minScaleY = GameDef.Battle.minScaleY;
    private ScaleChangePerSecond = 2 * (GameDef.Battle.maxScaleY - GameDef.Battle.minScaleY) / GameDef.Battle.cycle;
    private ScaleDirection = 1;

    private BattleManState: BattleManState = BattleManState.Waiting;

    private currentImg = "";
    private cb: Function;
    private currentInfo: ReplayInfo;

    init(isLeft: boolean) {
        if (isLeft) {
            if (this.spine.node.scaleX > 0) {
                this.spine.node.scaleX *= -1;
            }
        } else {
            if (this.spine.node.scaleX < 0) {
                this.spine.node.scaleX *= -1;
            }
        }
        this.spine.node.scaleX = isLeft ? -2.75 : 2.75;
        this.infoNode.x = isLeft ? -150 : 150;
        this.node.x = isLeft ? -this.initOffset : this.initOffset;
        this.isLeft = isLeft;
    }

    stop() {
        this.BattleManState = BattleManState.Waiting;
    }

    replay(replayInfo: ReplayInfo, cb: Function) {
        const obj = this.isLeft ? replayInfo.attackObj : replayInfo.defendObj;
        if (replayInfo.type === ReplayInfoType.Attack_Enter ||
            replayInfo.type === ReplayInfoType.Defend_Enter ||
            replayInfo.type === ReplayInfoType.Both_Enter) {
            this.currentImg = obj.img;
            Loader.loadEmployeeSpine(obj.img, (img: sp.SkeletonData) => {
                if (!this.spine) return;
                this.spine.skeletonData = img;
                this.setIdle();
            })
            this.nameLabel.string = obj.name;
            this.qualitySp.node.active = true;
            this.qualityBg.active = obj.quality >= 3;
            this.qualitySp.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(obj.quality);
            this.progressBar.progress = obj.getProperty("hp") / obj.getProperty("mhp");
            this.progressLabel.string = obj.getProperty("hp").toString();
            this.lvLabel.node.parent.active = false;
        }
        this.currentInfo = replayInfo;
        this.cb = cb;
        switch (replayInfo.type) {
            case ReplayInfoType.Both_Enter:
                this.BattleManState = BattleManState.MoveIn;
                break;
            case ReplayInfoType.Both_Quit:
                this.BattleManState = BattleManState.MoveOut;
                break;
            case ReplayInfoType.Attack_Enter:
                if (this.isLeft) {
                    this.BattleManState = BattleManState.MoveIn;
                } else {
                    this.BattleManState = BattleManState.Waiting;
                    if (this.cb) cb();
                }
                break;
            case ReplayInfoType.Defend_Enter:
                if (!this.isLeft) {
                    this.BattleManState = BattleManState.MoveIn;
                } else {
                    this.BattleManState = BattleManState.Waiting;
                    if (this.cb) cb();
                }
                break;
            case ReplayInfoType.Attack_Quit:
                if (this.isLeft) {
                    this.BattleManState = BattleManState.MoveOut;
                } else {
                    this.BattleManState = BattleManState.Waiting;
                    if (this.cb) cb();
                }
                break;
            case ReplayInfoType.Defend_Quit:
                if (!this.isLeft) {
                    this.BattleManState = BattleManState.MoveOut;
                } else {
                    this.BattleManState = BattleManState.Waiting;
                    if (this.cb) cb();
                }
                break;
            case ReplayInfoType.Defend_Damage:
                if (this.isLeft) {
                    this.BattleManState = BattleManState.Attacking;
                } else {
                    this.BattleManState = BattleManState.Defending;
                    this.showDamage();
                }
                this.battleTime = 0;
                break;
            case ReplayInfoType.Attack_Damage:
                if (this.isLeft) {
                    this.BattleManState = BattleManState.Defending;
                    this.showDamage();
                } else {
                    this.BattleManState = BattleManState.Attacking;
                }
                this.battleTime = 0;
                break;
            // case ReplayInfoType.Attack_Recover:
            //     if (this.isLeft) {
            //         this.BattleManState = BattleManState.Defending;
            //         this.showDamage();
            //     } else {
            //         this.BattleManState = BattleManState.Attacking;
            //     }
            //     this.battleTime = 0;
            //     break;
            // case ReplayInfoType.Defend_Recover:
            //     if (this.isLeft) {
            //         this.BattleManState = BattleManState.Attacking;
            //     } else {
            //         this.BattleManState = BattleManState.Defending;
            //         this.showDamage();
            //     }
            //     this.battleTime = 0;
            //     break;
            case ReplayInfoType.Battle_End:
                this.BattleManState = BattleManState.Waiting;
                break;
        }
    }

    showDamage() {
        const node = cc.instantiate(this.damageTxt);
        node.getComponent(DamageText).setData(this.currentInfo.actionResult);
        node.y = 400;
        this.node.addChild(node);
    }

    update(dt: number) {
        if (this.BattleManState === BattleManState.MoveIn) {
            this.moveInUpdate(dt);
        } else if (this.BattleManState === BattleManState.MoveOut) {
            this.moveOutUpdate(dt);
        } else if (this.BattleManState === BattleManState.Attacking) {
            this.attackingUpdate(dt);
        } else if (this.BattleManState === BattleManState.Defending) {
            this.defendingUpdate(dt);
        }
    }

    setIdle() {
        this.spine.animation = "idle";
    }

    setWalk() {
        this.spine.animation = "walk";
    }

    playSpecialIdle() {
        this.spine.animation = "idle_s";
        this.spine.setCompleteListener(() => {
            this.spine.setCompleteListener(null);
            this.spine.animation = "idle";
        })
    }

    scaleChange(dt: number) {
        this.spine.node.scaleY += this.ScaleDirection * this.ScaleChangePerSecond * dt;
        if (this.spine.node.scaleY > this.maxScaleY) {
            this.ScaleDirection = -1;
        } else if (this.spine.node.scaleY < this.minScaleY) {
            this.ScaleDirection = 1;
        }
    }

    attackingUpdate(dt: number) {
        this.battleTime += dt;
        this.scaleChange(dt);
        let percent = this.battleTime / GameDef.Battle.battleDuration;
        if (percent >= 1) {
            this.BattleManState = BattleManState.Waiting;
            if (this.cb) this.cb();
        }
    }

    private battleTime = 0;

    defendingUpdate(dt: number) {
        this.battleTime += dt;
        const obj = this.isLeft ? this.currentInfo.attackObj : this.currentInfo.defendObj;
        let percent = this.battleTime / GameDef.Battle.battleDuration;
        if (percent >= 1) {
            percent = 1;
        }
        const showLife = Math.round(this.currentInfo.actionResult.originLife - (this.currentInfo.actionResult.originLife - this.currentInfo.actionResult.finalLife) * percent);
        this.progressBar.progress = showLife / obj.getProperty("mhp");
        this.progressLabel.string = showLife.toString();
        this.scaleChange(dt);
        if (percent >= 1) {
            this.BattleManState = BattleManState.Waiting;
            if (this.cb) this.cb();
        }
    }

    moveInUpdate(dt: number) {
        const offset = dt * this.enterSpeed;
        this.node.x += this.isLeft ? offset : -offset;
        if ((this.isLeft && this.node.x > 0) || (!this.isLeft && this.node.x < 0)) {
            this.node.x = 0;
            this.BattleManState = BattleManState.Waiting;
            if (this.cb) this.cb();
        }
    }

    moveOutUpdate(dt: number) {
        const offset = dt * this.leaveSpeed;
        this.node.x += this.isLeft ? -offset : offset;
        if (this.isLeft && this.node.x < -this.initOffset) {
            this.node.x = -this.initOffset;
            this.BattleManState = BattleManState.Waiting;
            if (this.cb) this.cb();
        } else if (!this.isLeft && this.node.x > this.initOffset) {
            this.node.x = this.initOffset;
            this.BattleManState = BattleManState.Waiting;
            if (this.cb) this.cb();
        }
    }


}