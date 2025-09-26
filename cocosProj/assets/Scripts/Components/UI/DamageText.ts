import BaseComp from "../../Framework/UI/BaseComp";
import { BattleActionResult } from "../../Helper/Battle/BattleActions/BattleAction";

const { ccclass, property } = cc._decorator; // 从 cc._decorator 命名空间中引入 ccclass 和 property 两个装饰器
@ccclass // 使用装饰器声明 CCClass
export default class DamageText extends BaseComp {
    @property(cc.Label)
    text: cc.Label = null;

    @property([cc.Color])
    colors: cc.Color[] = [];

    setData(actionResult: BattleActionResult) {
        if (actionResult.type === "damage") {
            if (actionResult.isHit) {
                this.text.node.color = actionResult.isCrit ? this.colors[1] : this.colors[0];
                this.text.string = "-" + actionResult.finalDamage.toString();
            } else {
                this.text.node.color = this.colors[2];
                this.text.string = "闪避";
            }
        } else if (actionResult.type === "recover") {
            this.text.string = "+" + actionResult.finalRecover.toString();
            this.text.node.color = this.colors[3];
        }
    }

    onAnimationEnd() {
        this.node.destroy();
    }
}