import GameDataManager from "../../../DataManager/GameDataManager";
import IntegralChestManager from "../../../DataManager/IntegralChestManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/TreasureChest/IntegralChestItem')
export default class IntegralChestItem extends BaseComp {

    @property(cc.Label) itemName: cc.Label = null;
    @property(cc.Sprite) itemFrame: cc.Sprite = null;
    @property(cc.Sprite) itemBg: cc.Sprite = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Label) itemCount: cc.Label = null;
    @property(cc.RichText) handlerTip: cc.RichText = null;
    @property(cc.Button) handlerBtn: cc.Button = null;
    private itemId: number = -1;
    private openCount: number = -1;
    init(id: number, count: number) {
        this.itemId = id
        let tbl = GameDataManager.s_instance.getConfigPool().getIntegralChestTblById(id)
        this.itemName.string = tbl.Name
        this.itemCount.string = `X${count}`
        // this.openCount = count >= 10 ? 10 : count
        let openCount = count >= 100 ? 100 : count >= 10 ? 10 : count
        this.openCount = openCount
        this.handlerTip.string = LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text12, [openCount.toString()])
        Loader.loadRes('resources/Textures/Dialog/Integral/' + `Integral_bg${tbl.Quality}`, cc.SpriteFrame, (img: cc.SpriteFrame) => {
            this.itemBg.spriteFrame = img
        })
        Loader.loadRes('resources/Textures/Dialog/Integral/' + tbl.Img, cc.SpriteFrame, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img
        })
    }
    onItemClick() {
        WindowHelper.s_instance.openWnd("CustomMaterialDetailWindow", null, [{ type: 'IntegralChest', id: this.itemId }]);
    }
    onHandlerClick() {
        if (this.openCount > 0 && this.openCount <= 100) {
            IntegralChestManager.s_instance.openIntegralChest(this.itemId, this.openCount)
        }
    }
}
