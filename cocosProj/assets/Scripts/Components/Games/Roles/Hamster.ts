import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import BattleManager from "../../../DataManager/BattleManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import OrderManager, { HamsterOrder } from "../../../DataManager/OrderManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp"
import WeakGuideHelper from "../../../Helper/WeakGuideHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";
import NodeHelper from "../../../Utils/NodeHelper";
const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Roles/Hamster")
export default class Hamster extends BaseComp {
    @property(cc.Sprite)
    formulaIcon: cc.Sprite = null;

    @property(cc.Node)
    finishNode: cc.Node = null;

    @property(cc.Node)
    bubbleNode: cc.Node = null;

    @property(sp.Skeleton)
    spine: sp.Skeleton = null;

    @property(cc.Node)
    newLabelNode: cc.Node = null;

    @property(cc.Node)
    refreshNode: cc.Node = null;

    @property(cc.Prefab)
    guidePrefab: cc.Prefab = null;

    private order: HamsterOrder = null;
    private isWalk: boolean = false;
    private speed: number = 0;
    private director: number = 1;
    // private maxPosX:number = 0;
    private showAnim: boolean;
    private guideNode: cc.Node = null;
    private floor: number;
    private minX: number;
    private maxX: number;

    init(order: HamsterOrder, showAnim: boolean, floor: number) {
        this.floor = floor;
        this.newLabelNode.active = false;
        this.order = order;
        this.showAnim = showAnim;
        let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(order.formulaId);
        Loader.loadMaterialImg(tbl.Image, (sp: cc.SpriteFrame) => {
            this.formulaIcon.spriteFrame = sp;
            this.formulaIcon.node.scale = 100 / sp.getOriginalSize().height;
        });
        this.refBubble();
        this.bubbleNode.active = false;
        this.scheduleOnce(() => {
            if (OrderManager.s_instance.getHamsterOrderTimes() < 1) {
                this.playIdle();
            } else {
                this.playWalk();
            }
            this.changeDirector();
        }, 95 / 30);
    }

    update(dt: number) {
        if (this.isWalk) {
            this.node.x += this.speed * dt * this.director;
            this.spine.node.scaleX = this.director > 0 ? -0.5 : 0.5;
            if (this.node.x > this.maxX) {
                this.director = -1;
            } else if (this.node.x < this.minX) {
                this.director = 1;
            }
        }
        NodeHelper.setPosInNodeSpace(this.bubbleNode, cc.v2(0, 120), this.node);
    }

    @message(EventName.ShowCaveOccupiedAnim)
    setMoveRange() {
        const xAvailable = this.floor < 2 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : (GameDef.SystemInclude.serverSettlement ? GModel.facility.getUnlockCave(this.floor) : BattleManager.s_instance.getUnlockCave(this.floor));
        this.minX = (Math.min(...xAvailable) - (GameDef.CaveColumn - 2) / 2 - 0.5) * GameDef.CaveWidth;
        this.maxX = (Math.max(...xAvailable) - (GameDef.CaveColumn - 2) / 2 - 0.5) * GameDef.CaveWidth;
    }

    playIdle() {
        this.spine.loop = true;
        this.spine.animation = "unit_idle";
        this.bubbleNode.active = true;
    }

    playWalk() {
        this.spine.loop = true;
        this.spine.animation = "unit_walk";
        this.setMoveRange();
        // this.maxPosX = this.node.parent.parent.width / 2 - GameDef.CaveWidth;
        this.speed = Math.random() * 50 + 50;
        this.bubbleNode.active = true;
        this.isWalk = true;
        if (this.showAnim) {
            // this.newLabelNode.active = true;
            this.refreshNode.active = true;
            // this.newLabelNode.getComponent(cc.Animation).on("stop",()=>{
            //     this.newLabelNode.active = false;
            // })
            this.refreshNode.getComponent(cc.Animation).on("stop", () => {
                this.refreshNode.active = false;
            })
        } else {
            this.newLabelNode.active = false;
            this.refreshNode.active = false;
        }
    }

    playBack() {
        this.spine.loop = false;
        this.isWalk = false;
        this.spine.animation = "unit_back";
    }

    changeDirector() {
        this.director = Math.random() > 0.5 ? 1 : -1;
    }

    onBubbleBtnClicked(event: cc.Event) {
        if (this.order) {
            let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.order.formulaId);
            let stock: number = KnapsackManager.s_instance.getGoodsById(tbl.id);
            if (stock >= this.order.count) {
                // OrderManager.s_instance.finishHamsterOrder(this.order.hamsterId);
                WindowHelper.s_instance.openWnd("HamsterOrderSum")
            } else {
                // WindowHelper.s_instance.openWnd(WindowName.HamsterOrder, null, [this.order]);
                WindowHelper.s_instance.openWnd("HamsterOrderSum")
            }
        } else {
            console.error("hamster order is null");
        }
        event.stopPropagation();
    }

    stopPropagation(event: cc.Event) {
        event.stopPropagation();
    }

    @message([EventName.refStorage, EventName.submitRatioChange])
    refBubble() {
        let ratio = OrderManager.s_instance.getSubmitRatio()
        const complete = KnapsackManager.s_instance.getGoodsById(this.order.formulaId) >= this.order.count * ratio;
        this.finishNode.active = complete;
        if (this.guideNode == null && WeakGuideHelper.s_instance.isOrderGuide()) {
            this.guideNode = cc.instantiate(this.guidePrefab);
            this.bubbleNode.addChild(this.guideNode);
        }
    }

    @message([EventName.finishHamsterOrder, EventName.giveupHamsterOrder])
    finishOrder(id: number) {
        if (id == this.order.hamsterId) {
            this.playBack();
            this.bubbleNode.active = false;
            this.scheduleOnce(() => {
                this.node.destroy();
            }, 50 / 30);
        }
    }

    releaseOnDestroy() {
        this.bubbleNode.destroy();
    }
}