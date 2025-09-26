import EventName from "../../../Config/EventName";
import PlayerManager from "../../../DataManager/PlayerManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import numToString from "../../../Utils/numToString";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu('Comps/Common/MoneyRequire')
export default class MoneyRequire extends BaseComp {

    @property(cc.Label)
    MoneyLabel:cc.Label = null;

    @property([cc.Color])
    MoneyLabelColors:cc.Color[] = [];

    @property(cc.LabelOutline)
    MoneyLabelOutline:cc.LabelOutline = null;

    private require:number;

	/**
	 * 初始化
	 * @param count 数量
     * 
	 */
    init(count:number){
        this.MoneyLabel.string = numToString.s_instance.getNumString(count);
        this.require = count;
    }

    @message(EventName.refMoney)
    checkMoney(){
        const money = PlayerManager.s_instance.getMoney();
        money>=this.require?this.MoneyLabelOutline.color=this.MoneyLabelColors[0]:this.MoneyLabelOutline.color=this.MoneyLabelColors[1];
    }


}
