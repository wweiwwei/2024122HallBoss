import GameDef from "../../../Config/GameDef";
import KnapsackManager, { KnapsackItemType } from "../../../DataManager/KnapsackManager";
import ManorManager, { BouquetData, PetsData } from "../../../DataManager/ManorManager";
import { ItemDataHelper } from "../../../DataManager/NewBossOrderManager";
import TreasureChestManager from "../../../DataManager/TreasureChestManager";
import { Item } from "../../../Entity/Item";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import WindowName from "../../../Window/WindowName";
import { IsUnShortening } from "./KnapsackDisplayHelper";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Make/KnapsackListItem')
export default class KnapsackListItem extends BaseComp {

    @property(cc.Sprite)
    marginSp: cc.Sprite = null;

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    countLbl: cc.Label = null;

    @property([cc.SpriteFrame])
    marginImgList: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    coinImgList: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    iconSp2: cc.Sprite = null;

    @property(cc.Node)
    frag: cc.Node = null;

    @property(cc.Node)
    check: cc.Node = null;

    @property(cc.Label)
    petStar: cc.Label = null;

    public GoodId: number;
    public statueLv: number;
    public onlyShow = false;
    private isClick = true;//是否可触发触摸
    /*
     * 初始化
     * @param id 填写0为金币，1为钻石，2为奖杯，其他Id为物品ID，Id超过110000将读取建筑数据
     * @param count 数量
     * 
     */
    init(id: number, count: number, setZindex = true, numberIsRed: boolean = false, playAnim: boolean = false, itemType: number = -1, isClick: boolean = true) {
        this.setIsClick(isClick)
        id = Math.abs(id);
        this.initType = "base"
        this.GoodId = id;
        const storage: number = Item.getStorage(id)
        if (itemType == KnapsackItemType.Compose || IsUnShortening(id)) {
            this.countLbl.string = count.toString()
            if (numberIsRed) {
                this.countLbl.string = `${storage.toString()}/${count.toString()}`
            }
        }
        else {
            this.countLbl.string = numToString.s_instance.getNumStringOn10000(count);
            if (numberIsRed) {
                this.countLbl.string = `${numToString.s_instance.getNumStringOn10000(storage)}/${numToString.s_instance.getNumStringOn10000(count)}`
            }
        }
        this.countLbl.node.color = cc.Color.WHITE;
        if (numberIsRed && storage < count) {
            this.countLbl.node.color = new cc.Color().fromHEX("#ED5D5D");
        }

        if (this.frag) this.frag.active = false;

        this.countLbl.node.x = 70;
        if (id < 10) {
            this.iconSp.spriteFrame = this.coinImgList[id];
            this.iconSp.node.scale = 100 / this.coinImgList[id].getRect().height;
        } else {
            this.iconSp.node.scale = 1
        }

        // 神像物品适配
        const statueTbl = GTable.getStatueItemTblById(id);
        if (statueTbl) {
            const lv = count % 100;
            this.statueLv = lv
            const itemCount = Math.floor(count / 100);
            this.countLbl.string = itemCount.toString();
            const quality = Item.getQuality(id, count)
            this.marginSp.spriteFrame = GlobalResource.StatueMarginImgList[quality]
            Loader.loadGodImg(statueTbl.Img, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            }, () => { });
            if (setZindex) {
                this.node.zIndex = -10;
            }
            return;
        } else {
            const quality = Item.getQuality(id)
            this.marginSp.spriteFrame = GlobalResource.ItemFrameImgs[quality];
            if (setZindex) this.node.zIndex = -quality;
        }

        // 庄园适配
        const manorTbl = ManorManager.s_instance.getTblById(id)
        if (manorTbl) {
            Loader.loadCommonById(id, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            })
            this.marginSp.spriteFrame = GlobalResource.ItemFrameImgs[Item.getQuality(id)]
            this.countLbl.string = count.toString()
            return
        }

        const materialTbl = GTable.getMaterialTblById(id);
        if (materialTbl && materialTbl.Type == 101) {
            if (this.frag) {
                this.frag.active = true;
                if (this.iconSp.getComponent(cc.Animation)) {
                    if (playAnim) {
                        if (this.marginSp.node.getChildByName("light")) {
                            this.marginSp.node.getChildByName("light").active = true;
                        }
                        if (this.marginSp.node.getComponent(cc.Animation)) {
                            this.marginSp.node.getComponent(cc.Animation).play("ActivityReward_Ani", 0);
                        }
                        this.frag.getComponent(cc.Animation).play("KnapsackListItem_Ani", 0);
                    } else {
                        if (this.marginSp.node.getChildByName("light")) {
                            this.marginSp.node.getChildByName("light").active = false;
                        }
                        this.frag.getComponent(cc.Animation).stop();
                        if (this.marginSp.node.getComponent(cc.Animation)) {
                            this.marginSp.node.getComponent(cc.Animation).stop();
                        }
                    }
                }
            }
            this.marginSp.node.active = true;
            Loader.loadEmployeeIconImg(materialTbl.Image, (img: cc.SpriteFrame) => {
                this.iconSp2.spriteFrame = img;
                this.iconSp2.node.scale = 1.5;
            })
        } else {
            if (materialTbl && materialTbl.Type == 11) {
                Loader.loadSkinImg(materialTbl.Image, (img: cc.SpriteFrame) => {
                    this.iconSp.spriteFrame = img;
                    this.iconSp.node.scale = 0.8;
                    this.countLbl.node.x = 105;
                }, () => { })
            } else {
                Loader.loadCommonById(id, (img: cc.SpriteFrame) => {
                    this.iconSp.spriteFrame = img;
                    const materialTbl = GTable.getMaterialTblById(this.GoodId);
                    const chestTbl = GTable.getTreasureChestTblById(id);
                    const integralChestTbl = GTable.getIntegralChestTblById(id);
                    if ((materialTbl && materialTbl.Type === 1001) || chestTbl || integralChestTbl) {
                        this.iconSp.node.scale = 100 / img.getOriginalSize().height;
                    }
                })
            }

            if (this.iconSp.getComponent(cc.Animation)) {
                if (playAnim) {
                    this.iconSp.getComponent(cc.Animation).play("KnapsackListItem_Ani", 0);
                    if (this.marginSp.node.getChildByName("light")) {
                        this.marginSp.node.getChildByName("light").active = true;
                    }
                    if (this.marginSp.node.getComponent(cc.Animation)) {
                        this.marginSp.node.getComponent(cc.Animation).play("ActivityReward_Ani", 0);
                    }
                } else {
                    this.iconSp.getComponent(cc.Animation).stop();
                    if (this.marginSp.node.getChildByName("light")) {
                        this.marginSp.node.getChildByName("light").active = false;
                    }

                    if (this.marginSp.node.getComponent(cc.Animation)) {
                        this.marginSp.node.getComponent(cc.Animation).stop();
                    }
                }
            }
        }
    }

    setIsClick(bool: boolean) {
        this.isClick = bool
    }
    setOnlyShow(b: boolean) {
        this.onlyShow = b
    }
    hideCount() {
        this.countLbl.node.active = false;
    }
    initWithoutFrame(id: number, count: number, option?: { disableFrame?: boolean, disableCount?: boolean }) {
        this.init(id, count, false)
        if (option?.disableFrame) {
            this.marginSp.node.active = false
        }
        if (option?.disableCount) {
            this.hideCount()
        }
    }
    hideBg() {
        this.marginSp.node.active = false;
    }

    showRedCount() {
        this.countLbl.node.color = new cc.Color().fromHEX("#ED5D5D");
    }
    setCheckState(bshow: boolean) {
        this.check.active = bshow
    }

    private initType: "manorBase" | "manorPet" | "manorBouquet" | "base"
    private manorItem: ManorItem

    getManorItem() {
        return this.manorItem
    }

    initManor(data: ManorItem) {
        this.manorItem = data
        this.frag.active = false
        this.initType = data.type
        if (data.type === "manorBase") {
            const manorTbl = ManorManager.s_instance.getTblById(data.id)
            if (manorTbl) {
                Loader.loadCommonById(data.id, (img: cc.SpriteFrame) => {
                    this.iconSp.spriteFrame = img;
                })
                this.marginSp.spriteFrame = GlobalResource.ItemFrameImgs[Item.getQuality(data.id)]
                this.countLbl.string = data.count.toString()
            }
        } else if (data.type === "manorPet") {
            Loader.loadCommonById(data.data.id, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            })
            this.marginSp.spriteFrame = GlobalResource.ItemFrameImgs[Item.getQuality(data.data.id)]
            this.hideCount()
            if (data.data.star > 0) {
                this.petStar.string = "+" + data.data.star
                this.petStar.node.active = true
            }
        } else if (data.type === "manorBouquet") {
            Loader.loadCommonById(data.data.id, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            })
            this.marginSp.spriteFrame = GlobalResource.ItemFrameImgs[Item.getQuality(data.data.id)]
            this.hideCount()
        }
    }

    onItemClicked() {
        if (!this.isClick)
            return
        // 宝箱不会再被获取，这里是获取兼容
        if (GTable.getTreasureChestTblById(this.GoodId)) {
            if (GTable.getTreasureChestTblById(this.GoodId).Point > 0) {
                WindowHelper.s_instance.openWnd("Chest");
            }
            else {
                if (GameDef.SystemInclude.serverSettlement) {
                    GModel.treasureChest.openChest(this.GoodId)
                } else {
                    if (cc.find("Canvas/KnapsackWindow"))
                        TreasureChestManager.s_instance.openChest(this.GoodId);
                    else {
                        console.log("页面不在背包里，无法开宝箱哦!")
                    }
                }
            }
            return;
        }
        if (GTable.getCollectionTblById(this.GoodId)) {
            return;
        }
        // if (!this.manorItem || !this.manorItem.type)
        //     returnonItemClicked
        // console.log(this.initType, " =", this.manorItem)
        if (this.initType === "base") {
            const materialTbl = GTable.getMaterialTblById(this.GoodId);
            if (materialTbl && materialTbl.Type === 1001 && !WindowHelper.s_instance.isOpen(WindowName.Congratulation)) {
                console.log("1")
                const items = ItemDataHelper.formatItemsFromList(materialTbl.SelectableReward);
                if (GameDef.SystemInclude.serverSettlement) {
                    console.log("11")
                    const count = GModel.knapsack.getStorageById(this.GoodId);
                    WindowHelper.s_instance.openWnd("SelectableChestWindow", null, [{
                        title: materialTbl.Name,
                        items: items,
                        countLimit: count,
                        cb: (selectedIndex: number, count: number) => {
                            GModel.knapsack.openSelectableChest({ id: this.GoodId, count }, selectedIndex);
                        },
                        onlyShow: this.onlyShow,
                    }])
                } else {
                    console.log("2")
                    const count = KnapsackManager.s_instance.getGoodsById(this.GoodId);
                    WindowHelper.s_instance.openWnd("SelectableChestWindow", null, [{
                        title: materialTbl.Name,
                        items: items,
                        countLimit: count,
                        cb: (selectedIndex: number, count: number) => {
                            const item = items[selectedIndex];
                            if (!item || count <= 0) return;
                            const enough = KnapsackManager.s_instance.subGoods(this.GoodId, count);
                            if (!enough) return;
                            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [ItemDataHelper.mul(item, count)] }]);
                        },
                        onlyShow: this.onlyShow,
                    }])
                }
                return;
            }

            if (this.GoodId < 10 || GTable.getMaterialTblById(this.GoodId)
                || GTable.getTreasureChestTblById(this.GoodId)
                || GTable.getStatueItemTblById(this.GoodId)) {
                var show = this.onlyShow
                if (this.GoodId == 30062 || this.GoodId == 30057)
                    show = false
                WindowHelper.s_instance.openWnd("MaterialDetail", null, [this.GoodId, this.statueLv, show]);
            }
        } else if (this.manorItem && this.manorItem.type === "manorPet") {
            // console.log("this.manorItem.data =", this.manorItem.data)
            WindowHelper.s_instance.openWnd("ManorPetDetailWindow", null, [this.manorItem.data, true])
        } else if (this.manorItem && this.manorItem.type === "manorBouquet") {
            WindowHelper.s_instance.openWnd("ManorBouquetDetailWindow", null, [this.manorItem.data])
        } else if (this.manorItem && this.manorItem.type === "manorBase") {
            const e = ManorManager.s_instance.getIdByManorWareHouseEnum(this.manorItem.id)
            WindowHelper.s_instance.openWnd("ManorDetailsWindow", null, [e, this.manorItem.id])
        }
    }

}


export type ManorItem = {
    type: "manorBase"
    id: number
    count: number
} | {
    type: "manorPet"
    data: PetsData
} | {
    type: "manorBouquet"
    data: BouquetData
}