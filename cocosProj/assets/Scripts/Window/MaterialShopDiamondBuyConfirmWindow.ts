import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { Item } from "../../Scripts/Entity/Item";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;


type MaterialShopDiamondBuyConfirmData = {
    reward: Item,
    cost: Item,
    confirmFunc: Function,
    canClick?: boolean,
    conditionStr?: string,
}

@ccclass
@menu("Window/MaterialShopDiamondBuyConfirmWindow")
export default class MaterialShopDiamondBuyConfirmWindow extends BaseWindow {

    @property(cc.Label)
    diamondCountLbl: cc.Label = null;

    @property(cc.Node)
    itemContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Label)
    condition: cc.Label = null;

    @property(cc.Button)
    ConfirmBtn: cc.Button = null;

    @property([cc.SpriteFrame])
    priceTypeImg: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    priceTypeIconSp: cc.Sprite = null;

    @property(cc.Label)
    priceTypeText: cc.Label = null;

    @property(cc.Node)
    tipsNode: cc.Node = null;

    // private price: number;
    // private item: { id: number, count: number };
    // private confirmFunc: Function;
    // private conditonStr: string = "";
    // private isCanClick: string = "true";
    // private priceTypeStr: string = priceType.type1;
    data: MaterialShopDiamondBuyConfirmData

    onShown(args: [MaterialShopDiamondBuyConfirmData]) {
        // this.price = args[0];
        // this.item = args[1];
        // this.confirmFunc = args[2];
        // if (args[3]) {
        //     this.conditonStr = args[3];
        // }
        // if (args[4]) {
        //     this.isCanClick = args[4];
        // }
        // if (args[5]) {
        //     this.priceTypeStr = args[5]
        // }
        this.data = args[0]

        this.diamondCountLbl.string = this.data.cost.count.toString();
        if (this.data.reward) {
            const node = cc.instantiate(this.itemPrefab);
            node.getComponent(KnapsackListItem).init(this.data.reward.id, this.data.reward.count);
            this.itemContainer.addChild(node);
            this.condition.string = this.data.conditionStr;
            this.condition.node.active = false;
            this.tipsNode.active = true;

            if (this.data.canClick) {
                let material: cc.Material = GlobalResource.getNormalMaterial();
                this.ConfirmBtn.getComponent(cc.Sprite).setMaterial(0, material);
                this.ConfirmBtn.interactable = true;
            } else {
                if (this.data.conditionStr && this.data.conditionStr != "") {
                    this.condition.node.active = true;
                    this.tipsNode.active = false;
                }
                let material: cc.Material = GlobalResource.getGreyMaterial();
                this.ConfirmBtn.getComponent(cc.Sprite).setMaterial(0, material);
                this.ConfirmBtn.interactable = false;
            }
            this.priceTypeText.string = Item.getName(this.data.cost.id) + "x" + this.data.cost.count;
            Loader.loadCommonById(this.data.cost.id, img => {
                this.priceTypeIconSp.spriteFrame = img
            })

        }
    }

    onHide() {

    }

    @CLICKLOCK(1)
    onConfirmBtnClick() {
        if (this.data.confirmFunc) {
            this.data.confirmFunc();
        }
        this.onClose();
    }

    onClose() {
        WindowHelper.s_instance.closeWnd(WindowName.MaterialShopDiamondBuyConfirm);
    }

}
