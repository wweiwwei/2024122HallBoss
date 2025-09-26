import EventName from "../../Config/EventName";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
import BattleObject from "../../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import Loader from "../../Utils/Loader";
import CongraGodWindow from "../../Window/CongraGodWindow";
const { ccclass, property, menu } = cc._decorator;
@ccclass
export default class RacePreviewIcon extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Sprite)
    frameSp: cc.Sprite = null;

    @property(cc.Sprite)
    quality: cc.Sprite = null;

    @property([cc.Node])
    stars: cc.Node[] = [];

    @property(cc.Label)
    nego: cc.Label = null;

    public index: number = -1
    private initPos: any = null
    // public Idx: number = -1

    // start() {
    //     console.log("onEnable")
    //     this.initPos = this.node.position
    // }

    getItemData() {
        return { pos: this.initPos, index: this.index }
    }

    updataItem(pos, num: number) {
        this.index = num
        this.initPos = pos
        this.node.position = pos
        this.node.zIndex = num
    }

    protected update(dt: number): void {
        if (!this.initPos && this.node.position.x != 0 && this.node.position.y != 0) {
            this.saveInitPos()
        }
    }

    saveInitPos() {
        this.initPos = this.node.position
    }

    init(obj: BattleObject) {
        this.nego.string = BattleCalculateHelper.getBattlePoint(obj).toString();
        // if (obj.getUnit().maxLife === 0) {
        //     this.nego.node.parent.active = false;
        // }
        this.frameSp.node.color = cc.Color.WHITE;
        this.iconSp.node.opacity = 255;
        this.frameSp.spriteFrame = GlobalResource.getEmployeeFrameByQuality(obj.quality);
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(obj.quality);
        Loader.loadEmployeeIconImg(obj.img, (sp: cc.SpriteFrame) => {
            if (this.iconSp) {
                this.iconSp.spriteFrame = sp;
            }
        });
        this.stars.forEach((node, index) => {
            node.active = obj.star > index;
        })

        // this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        // this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        // this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        // this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    }

    onTouchStart(even: any) {
        console.log("onTouchStart =", this.index)
        Dispatcher.dispatchEvent(EventName.RacePreviewIconMoveNode, [false])
        // this.moveCopyItem(even)
        // this.node.scale = 0.8
        this.node.zIndex = 100
        // this.initPos = this.node.position
        this.moveCopyItemIndex = -1
    }

    onTouchMove(even: any) {
        Dispatcher.dispatchEvent(EventName.RacePreviewIconMoveNode, [false])
        this.moveCopyItem(even)
        this.node.zIndex = 100
    }

    onTouchEnd() {
        // Dispatcher.dispatchEvent(EventName.RacePreviewIconMoveNode, [true])

        console.log("touchMoveEnd moveCopyItemIndex=", this.moveCopyItemIndex)
        this.node.scale = 0.75;
        this.node.zIndex = this.index;
        this.node.position = this.initPos
        // setTimeout(() => {
        if (this.moveCopyItemIndex > -1) {
            // setTimeout(() => {
            Dispatcher.dispatchEvent(EventName.RacePreviewIconUpdateData, [this.index, this.moveCopyItemIndex])
            // }, 0.5)
        }
        // }, 0.5)
    }

    onTouchCancel() {
        // Dispatcher.dispatchEvent(EventName.RacePreviewIconMoveNode, [true])
        this.node.scale = 0.75
        this.node.zIndex = this.index
        this.node.position = this.initPos
        if (this.moveCopyItemIndex > -1) {
            setTimeout(() => {
                Dispatcher.dispatchEvent(EventName.RacePreviewIconUpdateData, [this.index, this.moveCopyItemIndex])
            }, 0.5)
        }
    }

    private moveCopyItemIndex: number = -1
    /**移动复制节点 */
    private moveCopyItem(event: cc.Event.EventTouch) {
        // if (!this.isAddNode) { this.copyParent.addChild(this.copyNode); this.isAddNode = true };
        let touchPos = event.getLocation();
        this.node.setPosition(this.node.parent.convertToNodeSpaceAR(touchPos));

        for (let i = 0; i < this.node.parent.children.length; i++) {
            const element = this.node.parent.children[i];
            var rect = element.getBoundingBoxToWorld()
            if (rect.contains(touchPos)) {// 在组件内的操作
                // var greenHouseId = element.getComponent(GreenHouseVaseItem).greenHouseId
                // Dispatcher.dispatchEvent(EventName.showFlowerpot, [id, greenHouseId])
                console.log("在组件内的操作 ", i)
                if (i != this.index) {
                    this.moveCopyItemIndex = i
                    console.log(this.index, "  移动物体停留在 第[", this.moveCopyItemIndex, "]上")
                }
                else {
                    this.moveCopyItemIndex = -1
                    // console.log("在自己上 第[", i, "]上")
                }
                break
            }
        }
    }

    hideNego() {
        this.nego.node.parent.active = false;
    }

    limestone() {
        this.iconSp.setMaterial(0, GlobalResource.getGreyMaterial());
    }


}