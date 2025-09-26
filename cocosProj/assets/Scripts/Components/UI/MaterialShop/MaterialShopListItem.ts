import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import MaterialShopManager from "../../../DataManager/MaterialShopManager";
import MissionManager from "../../../DataManager/MissionManager";
import SDKManager from "../../../DataManager/SDKManager";
import { Item } from "../../../Entity/Item";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import WindowName from "../../../Window/WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Mission/MaterialShopListItem')
export default class MaterialShopListItem extends BaseComp {

    @property([cc.SpriteFrame])
    bgImg: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    priceTypeImg: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    priceTypeIconSp: cc.Sprite = null;

    @property(cc.Sprite)
    bgSp: cc.Sprite = null;

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    priceLbl: cc.Label = null;

    @property(cc.Label)
    countLbl: cc.Label = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Label)
    discountLbl: cc.Label = null;

    @property(cc.Node)
    priceNode: cc.Node = null;

    @property(cc.Node)
    videoNode: cc.Node = null;

    @property(cc.Node)
    discountNode: cc.Node = null;

    @property([cc.Material])
    iconMaterial: cc.Material[] = [];

    @property(cc.Node)
    forbidenNode: cc.Node = null;

    @property(cc.Integer)
    iconSize: number = 180;

    private ItemIndex: number;

    init(index: number) {
        this.ItemIndex = index;
        this.refItem();
    }

    @message(EventName.refMaterialShop)
    refItem() {
        const systemTbl = GameDataManager.s_instance.getConfigPool().getSystemUnlockTblById(GameDef.SystemUnlockId.materialShop);
        let unlockCount: number;
        if (MissionManager.s_instance.isMissionComplete(systemTbl.MissionId[2])) {
            unlockCount = 12;
        } else if (MissionManager.s_instance.isMissionComplete(systemTbl.MissionId[1])) {
            unlockCount = 8;
        } else if (MissionManager.s_instance.isMissionComplete(systemTbl.MissionId[0])) {
            unlockCount = 4;
        } else {
            unlockCount = 0;
        }
        this.node.active = this.ItemIndex < unlockCount;
        if (!this.node.active) return;

        const data = MaterialShopManager.s_instance.getShopData().shopItems[this.ItemIndex];
        if (!data) {
            this.node.active = false;
            return;
        }
        const shopTbl = GameDataManager.s_instance.getConfigPool().getMaterialShopTblById(data.id);
        // const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(shopTbl.MaterialId);
        this.nameLbl.string = Item.getName(shopTbl.MaterialId);
        Loader.loadCommonById(shopTbl.MaterialId, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
            this.iconSp.node.scale = this.iconSize / img.getOriginalSize().height;
        })
        if (data.hasBuy) {
            this.discountNode.active = false;
            if (data.isVideo) {
                this.videoNode.active = true;
                this.priceNode.active = false;
            } else {
                this.videoNode.active = false;
                this.priceNode.active = true;
            }
            this.countLbl.node.active = false;
            this.forbidenNode.active = true;
        } else {
            this.forbidenNode.active = false;
            this.countLbl.node.active = true;
            if (data.isVideo) {
                this.videoNode.active = true;
                this.priceNode.active = false;
            } else {
                this.videoNode.active = false;
                this.priceNode.active = true;
            }
            if (data.discount > 0) {
                this.bgSp.spriteFrame = this.bgImg[1];
                this.discountNode.active = true;
                this.discountLbl.string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MaterialShop.discountStr, [(10 - data.discount * 10).toString()]);
            } else {
                this.bgSp.spriteFrame = this.bgImg[0];
                this.discountNode.active = false;
            }
            if (data.priceType === 0) {
                this.priceTypeIconSp.spriteFrame = this.priceTypeImg[0];
            } else {
                this.priceTypeIconSp.spriteFrame = this.priceTypeImg[1];
            }
            this.priceLbl.string = numToString.s_instance.getNumString(MaterialShopManager.s_instance.getItemPrice(this.ItemIndex));
            this.countLbl.string = "x" + numToString.s_instance.getNumString(data.count);
        }

    }

    onItemClick() {
        const data = MaterialShopManager.s_instance.getShopData().shopItems[this.ItemIndex];
        if (data.hasBuy) return;
        if (data.isVideo) {
            SDKManager.s_instance.showRewardVedio(() => {
                MaterialShopManager.s_instance.buyItem(this.ItemIndex);
            }, null, "MaterialShop")
        } else {
            if (data.priceType === 0) {
                MaterialShopManager.s_instance.buyItem(this.ItemIndex);
            } else {
                const shopTbl = GameDataManager.s_instance.getConfigPool().getMaterialShopTblById(data.id);
                WindowHelper.s_instance.openWnd("MaterialShopDiamondBuyConfirm", null, [
                    {
                        reward: new Item(shopTbl.MaterialId, data.count),
                        cost: new Item(data.priceType, MaterialShopManager.s_instance.getItemPrice(this.ItemIndex)),
                        confirmFunc: () => {
                            if (MaterialShopManager.s_instance.buyItem(this.ItemIndex)) {
                                WindowHelper.s_instance.closeWnd(WindowName.MaterialShopDiamondBuyConfirm);
                            }
                        },
                        canClick: true,
                    }
                ])
            }

        }
    }


}
