import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/CustomMaterialDetailWindow")
export default class CustomMaterialDetailWindow extends BaseWindow {
    @property(cc.Sprite) iconFrameSp: cc.Sprite = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Label) TitleLabel: cc.Label = null;
    @property(cc.Label) NameLabel: cc.Label = null;
    @property(cc.RichText) DescLabel: cc.RichText = null;
    onShown(args?: [{ type: string, id: number }]) {
        if (args[0].type === 'IntegralChest') {
            this.showIntegralChestItemDetail(args[0].id)
        }
    }
    showIntegralChestItemDetail(id: number) {
        let tbl = GameDataManager.s_instance.getConfigPool().getIntegralChestTblById(id)
        Loader.loadRes('resources/Textures/Dialog/Integral/' + `Integral_bg${tbl.Quality}`, cc.SpriteFrame, (img: cc.SpriteFrame) => {
            this.iconFrameSp.spriteFrame = img
        })
        Loader.loadRes('resources/Textures/Dialog/Integral/' + tbl.Img, cc.SpriteFrame, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img
        })
        this.NameLabel.string = tbl.Name
        this.DescLabel.string = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.CustomMaterialDetailWindow.text1, [tbl.RewardText.join('、')]));
    }
    onHide() {

    }
}
