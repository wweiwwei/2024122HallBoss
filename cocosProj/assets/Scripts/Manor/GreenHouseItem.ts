import { ManorWareHouseEnum } from "../../Scripts/aaa/GEnum";
import EventName from "../../Scripts/Config/EventName";
import ManorManager from "../../Scripts/DataManager/ManorManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";
import { Item } from "../Entity/Item";
import { message } from "../Framework/Decorator";
import CopyItem from "./CopyItem";
import PlantPrefab from "./PlantPrefab";
import GreenHouseDialog from "./Windows/GreenHouseDialog";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GreenHouseItem extends cc.Component {
    @property(cc.Label) countLabal: cc.Label = null;
    @property(cc.Label) nameLabal: cc.Label = null;
    @property(cc.Node) moneyNode: cc.Node = null;
    @property(cc.Sprite) iconSprite: cc.Sprite = null;
    @property(cc.Prefab) CopyItem: cc.Prefab = null;

    @property(cc.Node) moveNode: cc.Node = null;

    private tbl = null;

    private id: number = 0;
    private typeEnum: ManorWareHouseEnum = null;
    private greenHouseId: number;

    private copyNode: cc.Node = null; // 复制出来的节点
    private copyParent: cc.Node = null; // 复制出来的节点放置位置
    private isAddNode: boolean = false; // 是否添加节点完毕

    private GreenHouseDialogScript: GreenHouseDialog = null

    init(data: { id: number, count: number }, wareHouseEnum: ManorWareHouseEnum, greenHouseId: number) {
        // this.moveNode.on(cc.Node.EventType.TOUCH_START, this.touchStart, this);
        this.moveNode.on(cc.Node.EventType.TOUCH_MOVE, this.touchMove, this);
        this.moveNode.on(cc.Node.EventType.TOUCH_END, this.touchEnd, this);
        this.moveNode.on(cc.Node.EventType.TOUCH_CANCEL, this.touchEnd, this);
        this.copyParent = cc.find("Canvas/GreenHouseDialog/content");
        this.GreenHouseDialogScript = cc.find("Canvas/GreenHouseDialog").getComponent(GreenHouseDialog)

        // Dispatcher.addEventListener(EventName.GreenHouseItemLayUpSeed, (data) => {
        //     console.log("test- EventName.GreenHouseItemLayUpSeed =", data)
        //     this.clickFoster2(data[0], data[1])
        // }, this)

        console.log("WareHouseItem:", data);
        console.log("wareHouseEnum:", wareHouseEnum);
        this.id = Number(data.id);
        this.typeEnum = wareHouseEnum;
        this.greenHouseId = greenHouseId;
        this.tbl = ManorManager.s_instance.getTblById(this.id);
        console.log("this.tbl:", this.tbl);

        this.countLabal.string = "x" + data.count;
        this.nameLabal.string = this.tbl.Name;
        let Quality = this.tbl["Quality"];
        if ([ManorWareHouseEnum.SEED, ManorWareHouseEnum.SEEDLINGS, ManorWareHouseEnum.FLOWERS].includes(this.typeEnum)) {
            // 花
            Loader.loadRes("Manor/Textures/Icon/plant/" + this.tbl.Img, cc.SpriteFrame, (res) => {
                this.iconSprite.spriteFrame = res;
            })
        } else if ([ManorWareHouseEnum.PETEGGS, ManorWareHouseEnum.YOUNG, ManorWareHouseEnum.MATUREPETS].includes(this.typeEnum)) {
            // 宠物
            Loader.loadRes("Manor/Textures/Icon/animal/" + this.tbl.Img, cc.SpriteFrame, (res) => {
                this.iconSprite.spriteFrame = res;
            })
        }
        this.nameLabal.node.color = new cc.Color().fromHEX(ManorManager.colorArr[(Quality && Quality - 1 >= 0) ? Quality - 1 : 0]);

        if (this.tbl.CostGold > 0) {
            this.moneyNode.active = true;
            this.moneyNode.getChildByName("moneyLabel").getComponent(cc.Label).string = numToString.s_instance.getNumString(this.tbl.CostGold);
        } else {
            this.moneyNode.active = false;
        }
    }

    //放置种子  花盆和蛋
    layUpSeed() {
        this.onClickItem()
    }

    clickFoster(greenHouseId) {
        // 生成花
        Dispatcher.dispatchEvent(EventName.showFlowerpot, [this.id, greenHouseId]);
    }

    // @message(EventName.GreenHouseItemLayUpSeed)
    // clickFoster2(id, greenHouseId) {
    //     console.log("test- clickFoster2 id=", id, "greenHouseId =", greenHouseId)
    //     // 生成花
    //     Dispatcher.dispatchEvent(EventName.showFlowerpot, [id, greenHouseId]);
    // }

    onClickItem() {
        // if (this.typeEnum == ManorWareHouseEnum.SEED || this.typeEnum == ManorWareHouseEnum.PETEGGS) {
        //     return
        // }
        console.log("点击了Item", this.id, this.greenHouseId);
        // 生成花
        Dispatcher.dispatchEvent(EventName.showFlowerpot, [this.id, this.greenHouseId]);
    }

    detailHandle() {
        WindowHelper.s_instance.openWnd("ManorDetailsWindow", null, [this.typeEnum, this.id]);
    }


    touchStart(event) {
        if (this.typeEnum == ManorWareHouseEnum.SEED || this.typeEnum == ManorWareHouseEnum.PETEGGS) {
            // Dispatcher.dispatchEvent(EventName.hideGreenHouse)
            Zoom.switchState("addPlant");
            this.isMove = false;
            this.createCopyItem(event);
            this.copyNode.getComponent(CopyItem).setCount(0, false)
        }
    }

    private onceTouchStart = false
    touchMove(event: cc.Event.EventTouch) {
        if (!this.onceTouchStart) {
            this.onceTouchStart = true
            Zoom.switchState("addPlant");
            this.isMove = false;
            this.createCopyItem(event);
            this.copyNode.getComponent(CopyItem).setCount(0, false)
        }
        if (this.typeEnum == ManorWareHouseEnum.SEED || this.typeEnum == ManorWareHouseEnum.PETEGGS) {
            this.moveCopyItem(event);
            if (this.GreenHouseDialogScript.scroll.enabled) {
                this.GreenHouseDialogScript.scroll.enabled = false;
                this.GreenHouseDialogScript.scroll.node.parent.opacity = 0;
            }
        }
    }

    touchEnd(event) {
        this.onceTouchStart = false
        if (this.typeEnum == ManorWareHouseEnum.SEED || this.typeEnum == ManorWareHouseEnum.PETEGGS) {
            // console.log("TOUCH_END");
            this.isMove = false;
            this.destroyCopyItem();
            Zoom.switchState("base");
        }
        Dispatcher.dispatchEvent(EventName.showGreenHouse)
        this.GreenHouseDialogScript.scroll.enabled = true;
        this.GreenHouseDialogScript.scroll.node.parent.opacity = 255;
    }

    /**创建复制节点 */
    private createCopyItem(event) {
        let item = cc.instantiate(this.CopyItem);
        item.getComponent(CopyItem).init(this.iconSprite.spriteFrame);
        this.copyNode = item;
    }

    /**移动复制节点 */
    private moveCopyItem(event: cc.Event.EventTouch) {
        if (!this.isAddNode) { this.copyParent.addChild(this.copyNode); this.isAddNode = true };
        let touchPos = event.getLocation();
        this.copyNode.setPosition(this.copyParent.convertToNodeSpaceAR(touchPos));

        if (this.typeEnum == ManorWareHouseEnum.SEED || this.typeEnum == ManorWareHouseEnum.PETEGGS) {
            //监听开启扫描是在
            Dispatcher.dispatchEvent(EventName.IsHaveFlowerpot, [touchPos, this.id])
            return
        }
    }

    isMove: boolean = false;
    dir: number = -1;
    update(dt: number): void {
        if ((this.typeEnum == ManorWareHouseEnum.SEEDLINGS || this.typeEnum == ManorWareHouseEnum.YOUNG) && this.isMove) {
            Zoom.mainNode.x += 10 * this.dir;
            this.restrictPic();
        }
    }

    /**删除复制节点 */
    private destroyCopyItem() {
        if (this.copyNode) this.copyNode.destroy();
        this.copyNode = null;
        this.isAddNode = false;
        Zoom.switchState("base");
        if (Item.getStorage(this.id) <= 0) this.node.destroy()
    }

    restrictPic() {
        // 限制移动，放置出现黑边
        let picWidth = Zoom.mainNode.getBoundingBox().width;
        let picHeight = Zoom.mainNode.getBoundingBox().height;
        if (Zoom.mainNode.x > 0 && Zoom.mainNode.x - 0 > picWidth / 2 - Zoom.maskNode.width / 2)
            Zoom.mainNode.x = picWidth / 2 - Zoom.maskNode.width / 2;
        if (Zoom.mainNode.x < 0 && Zoom.mainNode.x - 0 < Zoom.maskNode.width / 2 - picWidth / 2)
            Zoom.mainNode.x = Zoom.maskNode.width / 2 - picWidth / 2;
        if (Zoom.mainNode.y > 0 && Zoom.mainNode.y - 0 > picHeight / 2 - Zoom.maskNode.height / 2)
            Zoom.mainNode.y = picHeight / 2 - Zoom.maskNode.height / 2;
        if (Zoom.mainNode.y < 0 && Zoom.mainNode.y - 0 < Zoom.maskNode.height / 2 - picHeight / 2)
            Zoom.mainNode.y = Zoom.maskNode.height / 2 - picHeight / 2;
    }

}
