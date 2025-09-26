import { RewardData } from "../../../Window/CongratulationWindow";
import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import BattleManager from "../../../DataManager/BattleManager";
import FacilityManager from "../../../DataManager/FacilityManager";
import FormulaManager from "../../../DataManager/FormulaManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import MineManager, { MineMapRewardType } from "../../../DataManager/MineManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import SDKManager from "../../../DataManager/SDKManager";
import { message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ActivityHelper from "../../../Helper/Activitys/ActivityHelper";
import BuffHelper from "../../../Helper/BuffHelper";
import GetRewardHelper from "../../../Helper/GetRewardHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import ArrayTool from "../../../Utils/ArrayTool";
import NodeHelper from "../../../Utils/NodeHelper";
import ProbabilityTool from "../../../Utils/ProbabilityTool";
import Cave from "../Cave";
import PlatformConfig from "../../../Config/PlatformConfig";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Roles/Thief")
export default class Thief extends BaseComp {

    @property(sp.Skeleton)
    spine: sp.Skeleton = null;

    @property({ type: cc.Float, tooltip: "下楼时起点的右偏移量" })
    o1: number = 90;

    @property({ type: cc.Float, tooltip: "上楼时起点的左偏移量" })
    o2: number = 50;

    @property({ type: cc.Float, tooltip: "上下楼x轴位移量" })
    o3: number = 140;

    @property(cc.ProgressBar)
    lifeBar: cc.ProgressBar = null;

    @property(cc.Button)
    ClickArea: cc.Button = null;

    @property(cc.Prefab)
    HitEffect: cc.Prefab = null;

    @property(cc.Node)
    EffectContainer: cc.Node = null;

    @property(cc.Prefab)
    GuidePrefab: cc.Prefab = null;

    private caveNode: cc.Node[][];
    private currentFloor = 0;
    private destinationFloor = 0;
    private speed = 0;
    private maxLife = 100;
    private life = 100;

    private initParent: cc.Node;

    private currentDes: cc.Vec2 = cc.v2();
    private DesCallBack: Function;

    private rewardList: RewardData[] = [];

    private HitByPlayer = false;

    init(caveNode: cc.Node[][]) {
        this.life = this.maxLife = ProbabilityTool.getRandomInt(GameDef.Thief.life[0], GameDef.Thief.life[1]);
        this.caveNode = caveNode;
        this.initParent = this.node.parent;
        this.node.setPosition(this.getInitPos());
        this.setEnter();
    }

    onClick() {
        if (!this.lifeBar.node.active) {
            this.setRun();
            this.lifeBar.node.active = true;
        }
        if (!this.HitByPlayer) {
            this.HitByPlayer = true;
            Dispatcher.dispatchEvent(EventName.thiefStart, [this.node]);
            Dispatcher.dispatchEvent(EventName.hideMainUI);
        }
        this.setHitEffect();
        this.getReward();
        this.life--;
        this.lifeBar.progress = this.life / this.maxLife;
        if (this.life <= 0) {
            this.setLeave();
        }
    }

    hitByEmployee() {
        if (!this.lifeBar.node.active) {
            this.setRun();
            this.lifeBar.node.active = true;
        }
        this.setHitEffect();
        this.getReward();
        // 活动道具
        let activity = ActivityHelper.s_instance.activityDailyGatherCount(6);
        if (activity) {
            activity.forEach((m) => {
                if (m.count > 0) {
                    KnapsackManager.s_instance.addGoods(m.id, m.count);
                    ActivityHelper.s_instance.saveActivityDailyGather(m.count, m.ActivityEnum);
                    if (m.count > 0) {
                        this.rewardList.push(new RewardData(m.id, m.count));
                    }
                }
            })
        }
        this.life--;
        this.lifeBar.progress = this.life / this.maxLife;
        if (this.life <= 0) {
            this.setLeave();
        }
    }

    setHitEffect() {
        const effect = cc.instantiate(this.HitEffect);
        effect.scale = 0.5;
        this.EffectContainer.addChild(effect);
        const angle = Math.random() * 1000;
        const initPos = cc.v2(10 * Math.cos(angle), 10 * Math.sin(angle));
        effect.setPosition(initPos);
        effect.angle = initPos.angle(cc.v2(0, 1)) * 360 / Math.PI;
    }

    getReward() {
        const tbl = BuffHelper.getRandomThiefRewardTbl();
        const rewardBuff = BuffHelper.getThiefRewardBuff(tbl.id);
        let count = ProbabilityTool.getRandomInt(tbl.Count[0] * rewardBuff, tbl.Count[1] * rewardBuff);
        const worldPos = this.node.convertToWorldSpaceAR(cc.v2());
        if (tbl.RewardType === MineMapRewardType.NULL) {

        } else if (tbl.RewardType === MineMapRewardType.COIN) {
            count = Math.round(FormulaManager.s_instance.getMostExpensivePrice() * count / 10000);
            this.rewardList.push(new RewardData(0, count));
            // PlayerManager.s_instance.addMoney(count);
            ToastHelper.showGoodsReward(0, count);
            ToastHelper.showObtainEffect(worldPos, 0, count);
        } else if (tbl.RewardType === MineMapRewardType.DIAMOND) {
            count = count * 10
            // PlayerManager.s_instance.addDiamond(count);
            this.rewardList.push(new RewardData(1, count));
            // PlayerManager.s_instance.addThiefDiamond(count);
            // PropertyManager.s_instance.change("thiefDiamond", count);
            ToastHelper.showGoodsReward(1, count);
            ToastHelper.showObtainEffect(worldPos, 1, count);
        } else if (tbl.RewardType === MineMapRewardType.POWER) {
            MineManager.s_instance.addPower(count);
            ToastHelper.showGoodsReward(3, count, true);
        } else if (tbl.RewardType === MineMapRewardType.ITEM) {
            // KnapsackManager.s_instance.addGoods(tbl.RewardId,count);
            this.rewardList.push(new RewardData(tbl.RewardId, count));
            if (tbl.RewardId == 30011) {
                PropertyManager.s_instance.change("thiefNail", count);
            }
            if (tbl.RewardId == 30012) {
                PropertyManager.s_instance.change("thiefHammer", count);
            }
            ToastHelper.showGoodsReward(tbl.RewardId, count);
            ToastHelper.showObtainEffect(worldPos, tbl.RewardId, count);
        } else if (tbl.RewardType === MineMapRewardType.MINE_ITEM) {
            MineManager.s_instance.addMineItem(tbl.RewardId, count);
            ToastHelper.showGoodsReward(tbl.RewardId, count, true);
        } else if (tbl.RewardType === MineMapRewardType.TROPHY) {
            // PlayerManager.s_instance.addTrophy(count);
            this.rewardList.push(new RewardData(2, count));
            ToastHelper.showGoodsReward(2, count);
            ToastHelper.showObtainEffect(worldPos, 2, count);
        } else if (tbl.RewardType === MineMapRewardType.VIDEO_COIN) {
            // PlayerManager.s_instance.addDiamond(count);
            this.rewardList.push(new RewardData(1, count));
            // PlayerManager.s_instance.addThiefDiamond(count);
            // PropertyManager.s_instance.change("thiefDiamond", count);

            ToastHelper.showGoodsReward(1, count);
            ToastHelper.showObtainEffect(worldPos, 1, count);
        }


    }

    @message(EventName.ThiefDiamondWindowClose)
    videoWindowClose(count: number) {
        const worldPos = this.node.convertToWorldSpaceAR(cc.v2());
        this.rewardList.push(new RewardData(1, count));
        ToastHelper.showObtainEffect(worldPos, 1, count);
    }

    setEnter() {
        // 设置入场动画
        this.spine.animation = "unit_come";
        this.ClickArea.enabled = false;
        this.spine.setCompleteListener(() => {
            this.spine.setCompleteListener(null);
            this.setWalk();
            this.nextAction();
        })
    }

    setWalk() {
        this.ClickArea.enabled = true;
        this.spine.animation = "unit_walk";
        this.speed = GameDef.Thief.normalSpeed;
    }

    setRun() {
        this.spine.animation = "unit_run";
        this.speed = GameDef.Thief.runSpeed;
    }

    setLeave() {
        this.spine.animation = "unit_back";
        this.speed = 0;
        this.lifeBar.node.active = false;
        this.ClickArea.enabled = false;
        this.spine.setCompleteListener(() => {
            this.spine.setCompleteListener(null);
            Dispatcher.dispatchEvent(EventName.ThiefRunaway);
            let totalDiamond = 0;
            this.rewardList.forEach(data => {
                if (data.id === 1) {
                    if (GSDK && PlatformConfig.miniGameType === "meituan") {
                        data.count *= 10;
                    }
                    totalDiamond += data.count;
                }
            })
            if (this.rewardList.length > 0) {
                if (!WindowHelper.s_instance.isOpenWindow()) {
                    if (totalDiamond > 0) {
                        if (GSDK && PlatformConfig.miniGameType === "meituan") {
                            WindowHelper.s_instance.openWnd("Congratulation",
                                null,
                                [{
                                    reward: this.rewardList,
                                    normalCb: () => PropertyManager.s_instance.change("thiefDiamond", totalDiamond)
                                }]);
                        } else {
                            WindowHelper.s_instance.openWnd("Congratulation", null, [{
                                reward: this.rewardList,
                                normalCb: () => {
                                    // PlayerManager.s_instance.addThiefDiamond(totalDiamond);
                                    PropertyManager.s_instance.change("thiefDiamond", totalDiamond);
                                },
                                videoCb: (cb: Function) => {
                                    SDKManager.s_instance.showRewardVedio(() => {
                                        // PlayerManager.s_instance.addThiefDiamond(totalDiamond);
                                        PropertyManager.s_instance.change("thiefDiamond", totalDiamond);

                                        if (cb) {
                                            cb();
                                        }
                                        setTimeout(() => {
                                            WindowHelper.s_instance.openWnd("Congratulation",
                                                null,
                                                [{
                                                    reward: [new RewardData(1, totalDiamond * 9)],
                                                    normalCb: () => PropertyManager.s_instance.change("thiefDiamond", totalDiamond * 9)
                                                }]);
                                        }, 1)
                                    }, null, "ThiefDiamond")
                                },
                                videoBtnLblStr: MultilingualAllCode.GameDef.TenTimesDiamond
                            }])
                        }

                    } else {
                        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: this.rewardList }]);
                    }
                } else {
                    GetRewardHelper.getItemRewardByList(this.rewardList);
                }

            }
            if (this.HitByPlayer) {
                Dispatcher.dispatchEvent(EventName.thiefEnd);
                Dispatcher.dispatchEvent(EventName.showMainUI);
            }
            this.node.destroy();

        })
    }

    nextAction() {
        if (Math.random() < GameDef.Thief.changeFloor) {
            this.changeFloor();
        } else {
            this.move();
        }
    }

    changeFloor() {
        let isNextFloor: boolean;
        const maxFloor = BattleManager.s_instance.getMaxFloor();
        if (this.currentFloor <= 0) {
            isNextFloor = true;
        } else if (this.currentFloor >= maxFloor - 1) {
            isNextFloor = false;
        } else {
            isNextFloor = ProbabilityTool.isHappend(0.5);
        }

        // 前往楼梯
        const floor = this.currentFloor;
        const res = this.getStairsIndex(isNextFloor);
        const col = res.index;
        const stairNode = res.node;
        let nextPos: cc.Vec2;
        if (isNextFloor) {
            nextPos = this.getCaveLocalPos(this.caveNode[floor + 1][col]);
            nextPos.y += 211;
            nextPos.x += this.o1;
        } else {
            nextPos = this.getCaveLocalPos(this.caveNode[floor][col]);
            nextPos.x -= this.o2;
        }
        this.changeDirection(nextPos);
        this.currentDes = nextPos;
        this.DesCallBack = () => {
            this.nextFloor(stairNode, isNextFloor);
        }
    }

    private nextFloor(stairNode: cc.Node, isNextFloor: boolean) {
        // 更换楼层
        const stairParentNode = stairNode.getComponent(Cave).entranceNodes[2];

        const floorChange = isNextFloor ? 1 : -1;
        const floor = this.currentFloor + floorChange;
        this.destinationFloor = floor;
        const nextPos = cc.v2(-1 * floorChange * this.o3, -211 * floorChange);
        if (isNextFloor) {
            this.turnLeft();
            NodeHelper.changeParent(this.node, stairParentNode);
            this.currentDes = this.node.getPosition().add(nextPos.mul(0.7));
            this.DesCallBack = () => {
                NodeHelper.changeParent(this.node, this.initParent);
                this.currentDes = this.node.getPosition().add(nextPos.mul(0.3));
                this.DesCallBack = () => {
                    this.currentFloor = this.destinationFloor;
                    this.move();
                }
            }
        } else {
            this.turnRight();
            this.currentDes = this.node.getPosition().add(nextPos.mul(0.3));
            this.DesCallBack = () => {
                NodeHelper.changeParent(this.node, stairParentNode);
                this.currentDes = this.node.getPosition().add(nextPos.mul(0.7));
                this.DesCallBack = () => {
                    NodeHelper.changeParent(this.node, this.initParent);
                    this.currentFloor = this.destinationFloor;
                    this.move();
                }
            }
        }
    }

    move() {
        const floor = this.currentFloor;
        const xAvailable = this.currentFloor < 2 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : (GameDef.SystemInclude.serverSettlement ? GModel.facility.getUnlockCave(floor) : BattleManager.s_instance.getUnlockCave(floor));
        const col = ArrayTool.getRandomElement(xAvailable);
        const randomCave = this.caveNode[floor][col];
        const nextPos = this.getCaveLocalPos(randomCave);
        this.changeDirection(nextPos);
        this.currentDes = nextPos;
        this.DesCallBack = () => { this.nextAction(); };
    }

    update(dt: number) {
        const forward = this.currentDes.sub(this.node.getPosition());
        const moveDistance = this.speed * dt;
        if (moveDistance >= forward.mag()) {
            this.node.setPosition(this.currentDes);
            if (this.DesCallBack) this.DesCallBack();
        } else {
            const move = forward.normalize().mul(moveDistance);
            this.node.x += move.x;
            this.node.y += move.y;
        }
    }

    private changeDirection(nextPos: cc.Vec2) {
        if (nextPos.x > this.node.x) {
            this.turnRight();
        } else {
            this.turnLeft();
        }
    }

    turnRight() {
        this.spine.node.scaleX = -0.5;
    }

    turnLeft() {
        this.spine.node.scaleX = 0.5;
    }

    private getInitPos() {
        const maxFloor = BattleManager.s_instance.getMaxFloor();
        const floor = ProbabilityTool.getRandomInt(0, maxFloor - 1);
        const xAvailable = this.currentFloor < 2 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : (GameDef.SystemInclude.serverSettlement ? GModel.facility.getUnlockCave(floor) : BattleManager.s_instance.getUnlockCave(floor));
        const col = ArrayTool.getRandomElement(xAvailable);
        const randomCave = this.caveNode[floor][col];
        this.currentFloor = floor;
        this.destinationFloor = floor;
        const pos = this.getCaveLocalPos(randomCave);
        return pos;
    }

    private getStairsIndex(isNextFloor: boolean) {
        const map = FacilityManager.s_instance.getMap();
        const nextFloor = isNextFloor ? 1 : 0;
        const stairIndex = map[this.currentFloor + nextFloor].findIndex(n => n === 3);
        const stairNode = this.caveNode[this.currentFloor + nextFloor][stairIndex];
        return {
            index: stairIndex,
            node: stairNode
        };
    }

    private getCaveLocalPos(node: cc.Node) {
        const pos = this.node.parent.convertToNodeSpaceAR(node.convertToWorldSpaceAR(cc.v2()));
        pos.y -= 80;
        return pos;
    }

    @message(EventName.gangsterKickOut)
    gangsterKickOut() {
        if (!this.node) return;

        let GuidePrefab = cc.instantiate(this.GuidePrefab);
        GuidePrefab.setPosition(cc.v2(0, 50));
        this.node.addChild(GuidePrefab);
        GuidePrefab.name = "caveNode"

        const cb = () => {
            if (this.node.getChildByName("caveNode")) {
                this.unschedule(cb);
                this.node.removeChild(this.node.getChildByName("caveNode"));
            }
        }
        this.schedule(cb, 10);
    }
}