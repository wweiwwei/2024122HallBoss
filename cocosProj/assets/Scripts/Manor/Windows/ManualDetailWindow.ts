import ManorManager from "../../../Scripts/DataManager/ManorManager";
import { Item } from "../../../Scripts/Entity/Item";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import { ManorMakeFormulaTbl } from "../../../Scripts/tblDataManager/ManorMakeFormulaTbl";
import Loader from "../../../Scripts/Utils/Loader";
import GameDataManager from "../../DataManager/GameDataManager";
import ArrayTool from "../../Utils/ArrayTool";

const { ccclass, property } = cc._decorator;
const colorList = ["#ffffff", "#00FF00", "#0000FF", "#800080", "#FF0000", "#FFFF00", "#FFC0CB", "#000000"]
@ccclass
export default class ManualDetailWindow extends BaseWindow {
    @property(cc.Label) titleLabel: cc.Label = null;
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Node) topColor: cc.Node = null; //当前最高
    @property(cc.Label) buffDes: cc.Label[] = []; // buff属性
    @property(cc.Label) decorateDes: cc.Label = null; // 装饰描述
    @property(cc.Node) consumableNode: cc.Node = null;
    @property(cc.Node) sortMaterial: cc.Node = null;
    @property(cc.Node) isUnlockNode: cc.Node = null;
    @property(cc.Node) showPrefab: cc.Node = null
    @property([cc.Label]) maxNeed: cc.Label[] = [];
    onShown(args?: any[]) {
        let tbl: ManorMakeFormulaTbl = args[0];
        // let qualiy = args[1];
        // let isUnlock = args[2];
        const data = ManorManager.s_instance.get("isUnlockDecoration");
        const isUnlock = true//data.includes(tbl.id)
        this.nameLabel.string = tbl.Name;
        // todo topString buffDes
        this.topColor.active = false
        this.buffDes[0].string = "";
        this.buffDes[1].string = "";
        this.decorateDes.string = tbl.Description;
        this.titleLabel.string = tbl.Name;
        this.isUnlockNode.active = !(isUnlock || tbl.MaterialArr.length <= 4);
        if (isUnlock || tbl.MaterialArr.length <= 4) {
            if (tbl.Type === 0) tbl.MaterialArr.forEach(c => {
                const node = cc.instantiate(this.showPrefab)
                node.active = true
                node.color = new cc.Color().fromHEX(colorList[c - 1])
                this.sortMaterial.addChild(node)
            })
        }
        if (isUnlock) {
            this.topColor.active = true
            this.topColor.color = Item.getQualityColor(tbl.id)
        }
        Loader.loadRes("Manor/Textures/Icon/bouquet/" + tbl.Img, cc.SpriteFrame, (res) => {
            if (res) this.iconSp.spriteFrame = res;
        });
        let fcode = tbl.formulaCode
        let tbls: ManorMakeFormulaTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllManorMakeFormulaTbl());
        let as = tbls.filter(tb => tb.formulaCode === fcode).map(tb => tb.Aptitudes)
        let max = Math.max(...as)
        this.maxNeed[0].string = `gkey_5776`
        this.maxNeed[1].string = max.toString()
    }

    onHide() {

    }

}
