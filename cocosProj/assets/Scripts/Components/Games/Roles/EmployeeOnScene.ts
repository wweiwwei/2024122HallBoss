
import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import BattleManager from "../../../DataManager/BattleManager";
import FacilityManager from "../../../DataManager/FacilityManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp"
import BuffHelper from "../../../Helper/BuffHelper";
import { EmployeeTbl } from "../../../tblDataManager/EmployeeTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import Loader from "../../../Utils/Loader";
import NodeHelper from "../../../Utils/NodeHelper";
import ProbabilityTool from "../../../Utils/ProbabilityTool";
import Cave from "../Cave";

export enum EmployeeOnSceneState {
    IN_RECRUIT,
    GO_TO_UNDERGROUND,
    HANG_OUT,
    CHANGE_FLOOR,
    MOVE,
    TALKING,
    IDLE,
    PICK_RUBBISH
}

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Roles/EmployeeOnScene")
export default class EmployeeOnScene extends BaseComp {

    @property(sp.Skeleton)
    spine: sp.Skeleton = null;

    @property([cc.SpriteFrame])
    expressionImgs: cc.SpriteFrame[] = [];

    @property(cc.Prefab)
    expressionPrefab: cc.Prefab = null;

    @property(cc.Node)
    expressionNode: cc.Node = null;

    @property(cc.ProgressBar)
    workingProgress: cc.ProgressBar = null;

    @property({ type: cc.Float, tooltip: "下楼时起点的右偏移量" })
    o1: number = 90;

    @property({ type: cc.Float, tooltip: "上楼时起点的左偏移量" })
    o2: number = 50;

    @property({ type: cc.Float, tooltip: "上下楼x轴位移量" })
    o3: number = 140;


    private caveNode: cc.Node[][];
    private currentFloor = 0;
    private destinationFloor = 0;
    private tbl: EmployeeTbl;

    private state: EmployeeOnSceneState;
    private lastTalkingTime: number = 0;

    private initParent: cc.Node;

    private lastPickRubbishTime: number = 0;
    private lastHitThiefTime: number = 0;
    private employeeId: number = 0;

    init(id: number, caveNode: cc.Node[][], recruitNode?: cc.Node, newEmployeeIndex?: number) {
        this.employeeId = id;
        this.caveNode = caveNode;
        const tbl = GTable.getEmployeeTblById(id);
        this.tbl = tbl;
        this.initParent = this.node.parent;
        Loader.loadEmployeeSpine(tbl.Img, (img: sp.SkeletonData) => {
            if (!this.spine) return;
            this.spine.skeletonData = img;
            if (recruitNode) {
                this.state = EmployeeOnSceneState.IN_RECRUIT;
                this.currentFloor = -1;
                this.destinationFloor = -1;
                const pos = this.node.parent.convertToNodeSpaceAR(recruitNode.convertToWorldSpaceAR(cc.v2(newEmployeeIndex ? 75 : -75, -75)));
                if (newEmployeeIndex) {
                    this.turnLeft();
                } else {
                    this.turnRight();
                }
                this.node.setPosition(pos);
                this.setIdle();
            } else {
                this.node.setPosition(this.getInitPos());
                this.setWalk();
                this.nextAction();
            }
        })

    }

    @message(EventName.refEmploySkin)
    refEmploySkin(id: number) {
        if (this.employeeId == GameDef.changebleEmployee.id1 ||
            this.employeeId == GameDef.changebleEmployee.id2 ||
            this.employeeId == GameDef.changebleEmployee.id3) {
            const tbl = GTable.getEmployeeTblById(id);
            this.tbl = tbl;
            Loader.loadEmployeeSpine(tbl.Img, (img: sp.SkeletonData) => {
                if (!this.spine) return;
                this.spine.skeletonData = img;
            })
        }
    }

    showExpression(offset: cc.Vec2) {
        const expression = cc.instantiate(this.expressionPrefab);
        this.expressionNode.addChild(expression);
        expression.setPosition(offset);
        const iconSp = expression.getChildByName("Qipao").getChildByName("icon").getComponent(cc.Sprite);
        iconSp.spriteFrame = ArrayTool.getRandomElement(this.expressionImgs);
        this.scheduleOnce(() => {
            expression.destroy();
        }, 3)
    }

    setIdle() {
        this.spine.animation = "idle";
    }

    setSpecialIdle() {
        this.spine.animation = "idle_s";
    }

    setWalk() {
        this.spine.animation = "walk";
    }

    nextAction() {
        if (Math.random() < GameDef.employeeOnScene.changeFloor) {
            this.changeFloor();
        } else if (Math.random() < GameDef.employeeOnScene.changeFloor + GameDef.employeeOnScene.idle) {
            this.idle();
        } else {
            this.move();
        }
    }

    goToUnderground() {
        if (this.state !== EmployeeOnSceneState.IN_RECRUIT) return;
        this.state = EmployeeOnSceneState.GO_TO_UNDERGROUND;
    }

    @message(EventName.closeNewEmployeeDetailWindow)
    beginMoveToUnderground() {
        if (this.state !== EmployeeOnSceneState.GO_TO_UNDERGROUND) return;
        this.changeFloor();
    }

    idle() {
        this.state = EmployeeOnSceneState.IDLE;
        this.setIdle();
        this.scheduleOnce(() => {
            this.nextAction();
        }, GameDef.employeeOnScene.idleDuration);
    }

    changeFloor() {
        // 判断上楼或下楼
        this.state = EmployeeOnSceneState.CHANGE_FLOOR;
        this.setWalk();
        let isNextFloor: boolean;
        const maxFloor = GameDef.SystemInclude.serverSettlement ? GModel.facility.getMaxFloor() : BattleManager.s_instance.getMaxFloor();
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
        const duration = this.node.getPosition().sub(nextPos).mag() / GameDef.employeeOnScene.moveSpeed;
        this.changeDirection(nextPos);
        cc.tween(this.node)
            .to(duration, { x: nextPos.x, y: nextPos.y })
            .call(() => {
                // 更换楼层
                this.nextFloor(stairNode, isNextFloor);
            })
            .start();
    }

    private nextFloor(stairNode: cc.Node, isNextFloor: boolean) {
        // 更换楼层
        const stairParentNode = stairNode.getComponent(Cave).entranceNodes[2];

        const floorChange = isNextFloor ? 1 : -1;
        const floor = this.currentFloor + floorChange;
        // const col = this.currentPos[1];
        this.destinationFloor = floor;
        const nextPos = cc.v2(-1 * floorChange * this.o3, -211 * floorChange);
        const duration = nextPos.mag() / GameDef.employeeOnScene.moveSpeed;
        if (isNextFloor) {
            this.turnLeft();
            NodeHelper.changeParent(this.node, stairParentNode);
            cc.tween(this.node)
                .by(duration * 0.7, { x: nextPos.x * 0.7, y: nextPos.y * 0.7 })
                .call(() => {
                    NodeHelper.changeParent(this.node, this.initParent);
                    cc.tween(this.node)
                        .by(duration * 0.3, { x: nextPos.x * 0.3, y: nextPos.y * 0.3 })
                        .call(() => {
                            this.currentFloor = this.destinationFloor;
                            this.move();
                        }).start()
                })
                .start()
        } else {
            this.turnRight();
            cc.tween(this.node)
                .by(duration * 0.3, { x: nextPos.x * 0.3, y: nextPos.y * 0.3 })
                .call(() => {
                    NodeHelper.changeParent(this.node, stairParentNode);
                    cc.tween(this.node)
                        .by(duration * 0.7, { x: nextPos.x * 0.7, y: nextPos.y * 0.7 })
                        .call(() => {
                            NodeHelper.changeParent(this.node, this.initParent);
                            this.currentFloor = this.destinationFloor;
                            this.move();
                        }).start()
                })
                .start()
        }
    }

    move() {
        this.state = EmployeeOnSceneState.MOVE;
        this.setWalk();
        const floor = this.currentFloor;
        const xAvailable = this.currentFloor < 2 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : (GameDef.SystemInclude.serverSettlement ? GModel.facility.getUnlockCave(floor) : BattleManager.s_instance.getUnlockCave(floor));
        const col = ArrayTool.getRandomElement(xAvailable);
        const randomCave = this.caveNode[floor][col];
        const nextPos = this.getCaveLocalPos(randomCave);
        const duration = this.node.getPosition().sub(nextPos).mag() / GameDef.employeeOnScene.moveSpeed;
        this.changeDirection(nextPos);
        cc.tween(this.node)
            .to(duration, { x: nextPos.x, y: nextPos.y })
            .call(() => {
                if (Number(this.caveNode[floor][col].name)) {
                    this.PlaySpecial();
                } else {
                    this.nextAction();
                }
            })
            .start();
    }

    PlaySpecial(idle = false) {
        this.state = EmployeeOnSceneState.HANG_OUT;
        this.showExpression(cc.v2());
        this.setSpecialIdle();
        this.spine.setCompleteListener(() => {
            this.spine.setCompleteListener(null);
            if (idle) {
                this.setIdle();
            } else {
                this.setWalk();
                this.nextAction();
            }
        })
    }

    CanTalk() {
        if ((this.state === EmployeeOnSceneState.MOVE
            || this.state === EmployeeOnSceneState.IDLE)
            && Date.now() - this.lastTalkingTime > GameDef.employeeOnScene.talkColdDown * 1000) {
            return true;
        } else {
            return false;
        }
    }

    Talk(isTalk: boolean, needAjustDistance: boolean, isTurnLeft: boolean, talkFirst: boolean) {
        this.lastTalkingTime = Date.now();
        if (!isTalk) return;
        this.state = EmployeeOnSceneState.TALKING;
        this.node.stopAllActions();
        this.unscheduleAllCallbacks();
        this.setIdle();
        if (isTurnLeft) {
            this.turnLeft();
        } else {
            this.turnRight();
        }
        const talk = () => {
            this.scheduleOnce(() => {
                this.PlaySpecial(true);
            }, talkFirst ? 5 : 0)
            this.scheduleOnce(() => {
                this.setWalk();
                this.nextAction();
            }, 10)
        }
        if (needAjustDistance) {
            cc.tween(this.node).by(0.5, { x: isTurnLeft ? 50 : -50 }).call(talk).start();
        } else {
            talk();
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
        if (this.tbl.Img === "role_7") {
            this.spine.node.scaleX = -0.6;
            this.spine.node.scaleY = 0.6;
        } else {
            this.spine.node.scaleX = -0.5;
        }
    }

    turnLeft() {
        if (this.tbl.Img === "role_7") {
            this.spine.node.scaleX = 0.6;
            this.spine.node.scaleY = 0.6;
        } else {
            this.spine.node.scaleX = 0.5;
        }
    }

    isCanPickRubbish() {
        if ((this.state === EmployeeOnSceneState.MOVE
            || this.state === EmployeeOnSceneState.IDLE) &&
            Date.now() - this.lastPickRubbishTime > GameDef.rubbish.pickColdDown * 1000) {
            return true;
        }
        return false;
    }

    isCanHitThief() {
        if ((this.state === EmployeeOnSceneState.MOVE
            || this.state === EmployeeOnSceneState.IDLE) &&
            Date.now() - this.lastHitThiefTime > GameDef.Thief.hitColdDown * 1000) {
            return true;
        }
        return false;
    }

    hitThief() {
        this.lastHitThiefTime = Date.now();
        if (BuffHelper.IsEmployeeHitThief()) {
            return true;
        } else {
            return false;
        }
    }

    pickRubbish() {
        this.lastPickRubbishTime = Date.now();
        if (BuffHelper.IsEmployeePickRubbish()) {
            this.state = EmployeeOnSceneState.PICK_RUBBISH;
            this.setIdle();
            this.node.stopAllActions();
            this.unscheduleAllCallbacks();
            this.workingProgress.node.active = true;
            cc.tween(this.workingProgress.node).by(GameDef.rubbish.pickTime, { x: 0 }, {
                progress: (start, end, current, ratio) => {
                    this.workingProgress.progress = ratio;
                    return current;
                }
            }).call(() => {
                this.workingProgress.node.active = false;
                this.move();
            }).start();
            return true;
        } else {
            return false;
        }
    }

    private getInitPos() {
        const maxFloor = GameDef.SystemInclude.serverSettlement ? GModel.facility.getMaxFloor() : BattleManager.s_instance.getMaxFloor();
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
        const map = GameDef.SystemInclude.serverSettlement ? GModel.facility.map : FacilityManager.s_instance.getMap();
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

}