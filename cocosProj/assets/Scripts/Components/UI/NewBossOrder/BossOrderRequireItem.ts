import GameDataManager from "../../../DataManager/GameDataManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import NewBossOrderManager from "../../../DataManager/NewBossOrderManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/BossOrder/BossOrderRequireItem')
export default class BossOrderRequireItem extends BaseComp {

    @property(cc.Label)
    requireLabel: cc.Label = null;

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Node)
    priceUpNode: cc.Node = null;

    @property(cc.Node)
    completeNode: cc.Node = null;

    @property([cc.Color])
    LabelColor: cc.Color[] = [];

    private OrderIndex: number;
    private ItemIndex: number;
    private WithOutTip: boolean;

    init(OrderIndex: number, ItemIndex: number, WithOutTip = false) {
        this.OrderIndex = OrderIndex;
        this.ItemIndex = ItemIndex;
        this.WithOutTip = WithOutTip;
        this.refItem();
    }

    // @message(EventName.refStorage)
    refItem() {
        const OrderData = NewBossOrderManager.s_instance.getBossOrderData().orders[this.OrderIndex];
        if (!OrderData) return;
        const ItemData = OrderData.require[this.ItemIndex];
        if (!ItemData) return;
        const storage = KnapsackManager.s_instance.getGoodsById(ItemData.id);
        this.requireLabel.string = `${numToString.s_instance.getNumString(storage)}/${ItemData.count}`;
        this.requireLabel.node.color = this.LabelColor[storage >= ItemData.count ? 0 : 1];
        const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(ItemData.id);
        Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
            // this.iconSp.node.scale = 200 / img.getOriginalSize().height;
        })
        if (this.WithOutTip) {
            this.priceUpNode.active = false;
            this.completeNode.active = false;
        } else {
            this.priceUpNode.active = false;
            this.completeNode.active = storage >= ItemData.count;
        }
    }



}
