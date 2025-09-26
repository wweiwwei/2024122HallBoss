import FormulaManager from "../../Scripts/DataManager/FormulaManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/FoodLevelWindow")
export default class FoodLevelWindow extends BaseWindow {
    @property(cc.Node)
    container: cc.Node = null;

    @property(cc.Node)
    item: cc.Node = null;

    @property([cc.SpriteFrame])
    itemBg: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    rankBg: cc.SpriteFrame[] = [];

    @property(cc.Color)
    finishColor: cc.Color = null;


    onShown(args?: any[]) {
        let id = args[0];
        const unlock = FormulaManager.s_instance.checkUnlockCondition(id);
        const lv = FormulaManager.s_instance.getFormulaExp(id).level;
        const level = unlock ? lv + 1 : 0;
        this.container.removeAllChildren();
        const maxLevel = FormulaManager.s_instance.getFormulaMaxLv(id);
        for (let i = 1; i <= maxLevel; ++i) {
            let node = cc.instantiate(this.item);
            this.container.addChild(node);
            let descLbl = node.getChildByName("detail").getComponent(cc.Label);
            node.getComponent(cc.Sprite).spriteFrame = this.itemBg[i % 2];
            node.getChildByName("rankBg").getComponent(cc.Sprite).spriteFrame = this.rankBg[i == 1 ? 0 : (i % 2) + 1];
            node.getChildByName("rankLbl").getComponent(cc.Label).string = i.toString();

            descLbl.string = MultilingualAllCode.GameDef.formulaLevelDetailStr[i];

            if (i <= level) {
                node.getChildByName("detail").color = this.finishColor;
            }
            // let name = cc.instantiate(descLbl.node);
            // node.addChild(name);
            // name.getComponent(cc.Label).string = formula.Name;
            // name.color = this.nameColor;
            // name.x = -170;
        }
    }
    onHide() {
    }

}