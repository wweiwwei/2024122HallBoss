import ManorManager from "../../Scripts/DataManager/ManorManager";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";
import CopyItem from "./CopyItem";
import { ManorWareHouseEnum } from "../../Scripts/aaa/GEnum";
import PlantPrefab from "./PlantPrefab";
import { Item } from "../../Scripts/Entity/Item";
import BaseComp from "../../Scripts/Framework/UI/BaseComp";
import EventName from "../../Scripts/Config/EventName";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import Global from "../Utils/Global";

const { ccclass, property } = cc._decorator;

@ccclass
export default class WareHouseItem extends BaseComp {
    @property(cc.Node) nodePlaceHolder: cc.Node = null;

    @property(cc.Label) countLabal: cc.Label = null;
    @property(cc.Label) nameLabal: cc.Label = null;
    @property(cc.Sprite) iconSprite: cc.Sprite = null;
    @property(cc.Prefab) CopyItem: cc.Prefab = null;
    @property(cc.Button) itembtn: cc.Button = null;
    @property(cc.Node) checkNode: cc.Node = null;
    @property(cc.Label) stateLabal: cc.Label = null;
    @property(cc.Node) redTip: cc.Node = null;
    private tbl = null;
    private copyNode: cc.Node = null; // 复制出来的节点
    private copyParent: cc.Node = null; // 复制出来的节点放置位置
    private isAddNode: boolean = false; // 是否添加节点完毕
    private itemNumLabel: cc.Label = null;

    private id: number = 0;
    private typeEnum: ManorWareHouseEnum = null;

    @message([EventName.sellPet, EventName.sellBouquet])
    checkSell(uniqueId: number) {
        if (this.uniqueId === uniqueId) this.node.destroy()
    }

    @message(EventName.refManorStorage)
    refreshCount(id: number) {
        if (this.id === id) {
            this.countLabal.string = "x" + Item.getStorage(this.id);
        }
    }

    protected start(): void {
        if (!this.itemNumLabel)
            this.itemNumLabel = this.node.getChildByName("itemNum").children[0].getComponent(cc.Label)
    }

    onDisable() {
        this.nodePlaceHolder.off(cc.Node.EventType.TOUCH_START, this.touchStart, this);
        this.nodePlaceHolder.off(cc.Node.EventType.TOUCH_MOVE, this.touchMove, this);
        this.nodePlaceHolder.off(cc.Node.EventType.TOUCH_END, this.touchEnd, this);
        this.nodePlaceHolder.off(cc.Node.EventType.TOUCH_CANCEL, this.touchEnd, this);
    }

    init(data: { id: number, count: number, quality?: number }, wareHouseEnum: ManorWareHouseEnum) {
        // console.log("WareHouseItem:", data);
        // console.log("wareHouseEnum:", wareHouseEnum);

        if (!this.itemNumLabel)
            this.itemNumLabel = this.node.getChildByName("itemNum").children[0].getComponent(cc.Label)
        this.id = Number(data.id);
        this.typeEnum = wareHouseEnum;

        this.tbl = ManorManager.s_instance.getTblById(this.id);
        // console.log("this.tbl:", this.tbl);
        if (data["count"]) {
            this.countLabal.string = "x" + data.count;
        } else {
            this.countLabal.string = "";
        }

        let Quality = this.tbl["Quality"];
        this.nameLabal.string = this.tbl.Name;

        if ([ManorWareHouseEnum.SEED, ManorWareHouseEnum.SEEDLINGS, ManorWareHouseEnum.FLOWERS].includes(this.typeEnum)) {
            // 花
            Loader.loadRes("Manor/Textures/Icon/plant/" + this.tbl.Img, cc.SpriteFrame, (res) => {
                this.iconSprite.spriteFrame = res;
            })
        } else if ([ManorWareHouseEnum.PETEGGS, ManorWareHouseEnum.YOUNG].includes(this.typeEnum)) {
            // 宠物
            Loader.loadRes("Manor/Textures/Icon/animal/" + this.tbl.Img, cc.SpriteFrame, (res) => {
                this.iconSprite.spriteFrame = res;
            })
        }

        this.nameLabal.node.color = Item.getQualityColor(data.id);

        this.nodePlaceHolder.on(cc.Node.EventType.TOUCH_START, this.touchStart, this);
        this.nodePlaceHolder.on(cc.Node.EventType.TOUCH_MOVE, this.touchMove, this);
        this.nodePlaceHolder.on(cc.Node.EventType.TOUCH_END, this.touchEnd, this);
        this.nodePlaceHolder.on(cc.Node.EventType.TOUCH_CANCEL, this.touchEnd, this);
        this.copyParent = cc.find("Canvas/UI");
    }

    @message(EventName.HideSelectWareHouseItem)
    hideSelect() {
        this.selectBool = false
        this.node.getChildByName("select").opacity = 0
    }

    priviletItemInit(data: { id: number, count: number, quality?: number }, wareHouseEnum: ManorWareHouseEnum, select) {
        if (!this.itemNumLabel)
            this.itemNumLabel = this.node.getChildByName("itemNum").children[0].getComponent(cc.Label)
        this.id = Number(data.id);
        this.typeEnum = wareHouseEnum;

        this.tbl = ManorManager.s_instance.getTblById(this.id);
        console.log("this.tbl:", this.tbl);
        if (data["count"]) {
            this.countLabal.string = "x" + data.count;
        } else {
            this.countLabal.string = "";
        }

        let Quality = this.tbl["Quality"];
        this.nameLabal.string = this.tbl.Name;

        if ([ManorWareHouseEnum.SEED, ManorWareHouseEnum.SEEDLINGS, ManorWareHouseEnum.FLOWERS].includes(this.typeEnum)) {
            // 花
            Loader.loadRes("Manor/Textures/Icon/plant/" + this.tbl.Img, cc.SpriteFrame, (res) => {
                this.iconSprite.spriteFrame = res;
            })
        } else if ([ManorWareHouseEnum.PETEGGS, ManorWareHouseEnum.YOUNG].includes(this.typeEnum)) {
            // 宠物
            Loader.loadRes("Manor/Textures/Icon/animal/" + this.tbl.Img, cc.SpriteFrame, (res) => {
                this.iconSprite.spriteFrame = res;
            })
        }

        this.nameLabal.node.color = Item.getQualityColor(data.id);

        this.node.getChildByName("select").active = true
        this.node.getChildByName("select").opacity = 0

        if (select) {
            this.selectBool = !select
            this.selectFunc(false)
        }

        this.nodePlaceHolder.on(cc.Node.EventType.TOUCH_END, this.selectFunc, this);
    }

    private uniqueId: number

    initBouquet(uniqueId: number) {
        this.uniqueId = uniqueId
        this.typeEnum = ManorWareHouseEnum.DECORATION;
        const data = ManorManager.s_instance.getBouquetByUniqueId(uniqueId)
        this.tbl = ManorManager.s_instance.getTblById(data.id);
        Loader.loadRes("Manor/Textures/Icon/bouquet/" + this.tbl.Img, cc.SpriteFrame, (res) => {
            this.iconSprite.spriteFrame = res;
        })
        this.nameLabal.node.color = Item.getQualityColor(data.id)
        this.countLabal.string = "";
        this.nameLabal.string = this.tbl.Name;
        if (!data.isFree()) {
            this.stateLabal.string = MultilingualAllCode.Manor.BouquetState
        } else {
            this.stateLabal.string = ''
        }
    }

    initPet(uniqueId: number) {
        this.uniqueId = uniqueId
        const data = ManorManager.s_instance.getPetByUniqueId(uniqueId)
        this.tbl = ManorManager.s_instance.getTblById(data.id);
        this.typeEnum = ManorWareHouseEnum.MATUREPETS;
        Loader.loadRes("Manor/Textures/Icon/animal/" + this.tbl.Img, cc.SpriteFrame, (res) => {
            this.iconSprite.spriteFrame = res;
        })
        this.nameLabal.node.color = Item.getQualityColor(data.id)
        this.countLabal.string = "";
        this.nameLabal.string = this.tbl.Name + (data.star === 0 ? "" : `+${data.star}`);
        if (!data.isFree()) {
            this.stateLabal.string = MultilingualAllCode.Manor.petState
        } else {
            this.stateLabal.string = ''
        }
        if (Global.s_instance.petRedTip.has(this.uniqueId)) {
            this.redTip.active = true
            this.node.zIndex = -1
        }
    }

    private click_cb: Function = null;
    initFacilityBouquet(uniqueId: number, click_cb?: Function) {//建筑装饰
        this.uniqueId = uniqueId
        this.typeEnum = ManorWareHouseEnum.DECORATION;
        this.click_cb = click_cb;
        this.itembtn.enabled = true;
        const data = ManorManager.s_instance.getBouquetByUniqueId(uniqueId)
        this.tbl = ManorManager.s_instance.getTblById(data.id);
        Loader.loadRes("Manor/Textures/Icon/bouquet/" + this.tbl.Img, cc.SpriteFrame, (res) => {
            this.iconSprite.spriteFrame = res;
        })
        this.nameLabal.node.color = Item.getQualityColor(data.id)
        this.countLabal.string = "";
        this.nameLabal.string = this.tbl.Name;
    }
    setCheck(bcheck: boolean) {
        this.checkNode.active = bcheck
    }
    onItemClick() {
        if (this.click_cb) {
            this.click_cb(this.uniqueId)
        }
    }
    touchStart(event) {
        if (this.typeEnum == ManorWareHouseEnum.SEEDLINGS || this.typeEnum == ManorWareHouseEnum.YOUNG) {
            Zoom.switchState("addPlant");
            this.isMove = false;
            this.createCopyItem(event);
            this.copyNode.getComponent(CopyItem).setCount(Item.getStorage(this.id))
            ManorUI.manorWareHouse.scroll.enabled = false
            ManorUI.manorWareHouse.node.opacity = 0
        }
    }

    touchMove(event) {
        console.log("touchMove event =", event)
        if (this.typeEnum == ManorWareHouseEnum.SEEDLINGS || this.typeEnum == ManorWareHouseEnum.YOUNG) {
            this.moveCopyItem(event);
        }
    }

    touchEnd(event) {
        if (this.typeEnum == ManorWareHouseEnum.SEEDLINGS || this.typeEnum == ManorWareHouseEnum.YOUNG) {
            console.log("TOUCH_END");
            this.isMove = false;
            this.destroyCopyItem();
            Zoom.switchState("base");
        }
        ManorUI.manorWareHouse.scroll.enabled = true
        ManorUI.manorWareHouse.node.opacity = 255
    }

    private selectBool = false
    //选择
    selectFunc(SaveData = true) {
        // console.log("this.itemNumLabel =", this.itemNumLabel)
        // console.log("node1 =", this.node.getChildByName("itemNum").children[0].name)
        // console.log("node2 =", this.node.getChildByName("itemNum").children[0].getComponent(cc.Label).node.name)
        // let label = this.node.getChildByName("itemNum").children[0].getComponent(cc.Label)
        // if (label) {
        //     label.node.parent.opacity = 0
        // }
        if (this.selectBool) {
            this.node.getChildByName("select").opacity = 0
            this.selectBool = false
            this.node.getChildByName("details").active = false
        }
        else if (!this.selectBool) {
            this.node.getChildByName("select").opacity = 255
            this.selectBool = true
            this.node.getChildByName("details").active = false
        }
        if (SaveData)
            Dispatcher.dispatchEvent(EventName.ManorPriviegeCheckUpSelect, [this.id.toString(), this.selectBool, (curPage: number) => {
                // this.showNum(curPage)
            }, () => {
                this.node.getChildByName("select").opacity = 0
                this.selectBool = false
            }, this])
    }

    @message([EventName.ManorPriviegeShowItemNum])
    showNum(curPage: number) {
        // for (let index = 0; index < array.length; index++) {
        //     const element = array[index];
        // }
        // console.log("ManorManager.s_instance.getSelectArr =", ManorManager.s_instance.getSelectArr(curPage))
        for (let i = 0; i < ManorManager.s_instance.getSelectArr(curPage).length; i++) {
            const element = ManorManager.s_instance.getSelectArr(curPage)[i];
            if (element == this.id.toString()) {
                this.itemNumLabel.node.parent.opacity = 255
                this.itemNumLabel.string = (i + 1).toString()
                break
            }
            else {
                this.itemNumLabel.node.parent.opacity = 0
            }
        }
        if (ManorManager.s_instance.getSelectArr(curPage).length == 0) {
            this.itemNumLabel.node.parent.opacity = 0
        }
    }

    /**创建复制节点 */
    private createCopyItem(event) {
        let item = cc.instantiate(this.CopyItem);
        item.getComponent(CopyItem).init(this.iconSprite.spriteFrame);
        this.copyNode = item;
    }

    /**移动复制节点 */
    private moveCopyItem(event) {
        if (!this.isAddNode) { this.copyParent.addChild(this.copyNode); this.isAddNode = true };
        let touchPos = event.touch.getLocation();
        this.copyNode.setPosition(this.copyParent.convertToNodeSpaceAR(touchPos));

        if (Math.abs(this.copyNode.position.x) >= Math.abs(cc.winSize.width / 2) - 30) {
            this.isMove = true;
            if (this.copyNode.position.x > 0) {
                this.dir = -1;
            } else {
                this.dir = 1;
            }
        } else {
            this.isMove = false;
        }

        if (this.typeEnum == ManorWareHouseEnum.SEEDLINGS) {
            // 农田的当前坐标
            let plantAreaPos = Zoom.mapArea.node.convertToNodeSpaceAR(touchPos)
            const blockPos = ManorManager.s_instance.gamePosToBlockPos(plantAreaPos)
            const id = ManorManager.s_instance.getPosId(blockPos)
            if (id > 0) {
                const tbl = GTable.getPlantUnlockTblById(id)
                if (tbl.Type === 1) {
                    const node = Zoom.mapArea.buildingMap.get(id)
                    let plantAreaData = node.getComponent(PlantPrefab);
                    // TODO 看下可不可以合并再一起
                    if (!plantAreaData.getPlantData()) {
                        /**
                         * 1、更新仓库数据
                         * 2、种子放入田呢
                         * 3、如果数据等于则改变成并销毁item
                         */
                        //更新仓库数据
                        if (ManorManager.s_instance.setManorValue(this.id, -1)) {
                            //种子放入田
                            plantAreaData.setPlantData(this.id);
                            this.copyNode.getComponent(CopyItem).setCount(Item.getStorage(this.id))
                            // if (ManorManager.s_instance.getManorValue(this.id) <= 0) {
                            //     this.isManorDataUpdata();
                            // }
                        }
                    }
                }
            }
        } else if (this.typeEnum == ManorWareHouseEnum.YOUNG) {
            // 宠物蛋
            let plantAreaPos = Zoom.mapArea.node.convertToNodeSpaceAR(touchPos)
            const blockPos = ManorManager.s_instance.gamePosToBlockPos(plantAreaPos)
            const id = ManorManager.s_instance.getPosId(blockPos)
            if (id > 0) {
                const tbl = GTable.getPlantUnlockTblById(id)
                if (tbl.Type === 2) {
                    const node = Zoom.mapArea.buildingMap.get(id)
                    let plantAreaData = node.getComponent(PlantPrefab);
                    // TODO 看下可不可以合并再一起
                    if (!plantAreaData.getPlantData()) {
                        /**
                         * 1、更新仓库数据
                         * 2、种子放入田呢
                         * 3、如果数据等于则改变成并销毁item
                         */
                        //更新仓库数据
                        if (ManorManager.s_instance.setManorValue(this.id, -1)) {
                            //种子放入田
                            plantAreaData.setPlantData(this.id);
                            this.copyNode.getComponent(CopyItem).setCount(Item.getStorage(this.id))
                            // if (ManorManager.s_instance.getManorValue(this.id) <= 0) {
                            //     this.isManorDataUpdata();
                            // }
                        }
                    }
                }
            }
        }
    }

    /**
     * 判断如何该id数量等于0时候则销毁
     */
    // isManorDataUpdata() {
    //     console.log("我进来了:", this.id);
    //     this.isMove = false;
    //     this.destroyCopyItem();
    //     Zoom.switchState("base");
    //     this.node.destroy();
    //     ManorUI.manorWareHouse.scroll.enabled = true
    //     ManorUI.manorWareHouse.node.opacity = 255
    // }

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

    isMove: boolean = false;
    dir: number = -1;
    update(dt: number): void {
        if ((this.typeEnum == ManorWareHouseEnum.SEEDLINGS || this.typeEnum == ManorWareHouseEnum.YOUNG) && this.isMove) {
            Zoom.mainNode.x += 10 * this.dir;
            this.restrictPic();
        }
    }

    ruleHandle() {
        if (this.typeEnum === ManorWareHouseEnum.DECORATION) {
            const data = ManorManager.s_instance.getBouquetByUniqueId(this.uniqueId)
            WindowHelper.s_instance.openWnd("ManorBouquetDetailWindow", null, [data])
        } else if (this.typeEnum === ManorWareHouseEnum.MATUREPETS) {
            const data = ManorManager.s_instance.getPetByUniqueId(this.uniqueId)
            WindowHelper.s_instance.openWnd("ManorPetDetailWindow", null, [data])
            if (Global.s_instance.petRedTip.has(this.uniqueId)) {
                Global.s_instance.petRedTip.delete(this.uniqueId)
                this.redTip.active = false
            }
        } else {
            WindowHelper.s_instance.openWnd("ManorDetailsWindow", null, [this.typeEnum, this.id]);
        }
    }

}
