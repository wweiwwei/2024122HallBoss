import EventName from "../../../Config/EventName";
import OrderManager from "../../../DataManager/OrderManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Global from "../../../Utils/Global";
const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Roles/DeliveryMan")
export default class DeliveryMan extends BaseComp {
    @property(cc.Node) bubbleNode: cc.Node = null;
    @property(cc.Node) finishNode: cc.Node = null;
    @property(sp.Skeleton) spine: sp.Skeleton = null;
    @property(cc.Node) weakGuide: cc.Node = null;
    private speed: number = 80;

    initOnLoad() {
        let worldPos = this.node.convertToWorldSpaceAR(cc.Vec2.ZERO);
        worldPos.x = -100
        this.node.setPosition(this.node.parent.convertToNodeSpaceAR(worldPos));
        this.bubbleNode.active = false;
        Global.s_instance.isDeliveryOpen = false;
        this.changeDirection();
        this.playWalk();
        cc.tween(this.node)
            .to(Math.abs(this.node.x) / this.speed, { x: 0 })
            .call(() => {
                this.playIdle();
            })
            .start();
    }

    onBubbleBtnClicked() {
        if (!this.bubbleNode.active) return;
        WindowHelper.s_instance.openWnd("TakeawayOrder");
    }

    @message(EventName.refStorage)
    refBubble() {
        this.finishNode.active = OrderManager.s_instance.checkTakeawayOrdersCondition();
    }

    @message(EventName.finishTakeawayOrder)
    finishOrder() {
        this.bubbleNode.active = false;
        Global.s_instance.isDeliveryOpen = false;
        let finalX = this.spine.node.scaleX > 0 ? 1000 : -1000;
        this.playWalk();
        cc.tween(this.node)
            .to((finalX - this.node.x) / this.speed, { x: finalX })
            .call(() => {
                this.node.destroy();
            })
            .start();
    }

    changeDirection() {
        this.spine.node.scaleX = this.node.x > 0 ? -0.6 : 0.6;
    }

    playWalk() {
        this.spine.animation = "Walk";
    }

    playIdle() {
        this.spine.animation = "idle";
        this.bubbleNode.active = true;
        Global.s_instance.isDeliveryOpen = true;
        this.refBubble();
    }
    @message([EventName.TakeawayOrderWeakGuide])
    showWeakGuideTime(time: number) {
        this.weakGuide.active = true
        this.scheduleOnce(() => {
            this.weakGuide.active = false
        }, time || 3)
    }
}