import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import Loader from "../../Scripts/Utils/Loader";
import UIHelper from "../../Scripts/Utils/UIHelper";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/FoodLevelUpWindow")
export default class FoodLevelUpWindow extends BaseWindow {

    @property(cc.Label)
    beforeLv: cc.Label = null;

    @property(cc.Label)
    afterLv: cc.Label = null;

    @property(cc.Node)
    labelLayoutNode: cc.Node = null;

    @property(cc.Sprite)
    IconSp: cc.Sprite = null;

    onShown(args?: any[]) {
        const id = args[0];
        const beforeLv = args[1];
        const afterLv = args[2];
        // const lv = FormulaManager.s_instance.getFormulaExp(id).level;
        this.beforeLv.string = "Lv" + beforeLv;
        this.afterLv.string = "Lv" + afterLv;
        const str: string = MultilingualAllCode.GameDef.formulaLevelDetailStr[afterLv];
        const percent = /[0-9]+%/.exec(str);
        let desc = str.replace(/[0-9]+%/, "");
        let info = str.split("+")

        UIHelper.setMultiPartLabel(this.labelLayoutNode, [info[0]]);
        const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
        Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
            this.IconSp.spriteFrame = img;
        })
        SoundTool.playEffect(GameDef.SoundReward);
    }

    onHide() {

    }

}