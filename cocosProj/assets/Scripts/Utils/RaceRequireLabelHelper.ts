import GameDef from "../Config/GameDef";
import RaceData from "../Race/Data/RaceData";

export default class RaceRequireLabelHelper{

    /**
	* 检测金币是否足够，不足时label变红
    */
    static checkMoneyEnough(label:cc.Label,require:number){
        const currency = RaceData.s_instance.getManager("Player").get("money");
        if(currency<require){
            const outLine = label.getComponent(cc.LabelOutline);
            if(outLine){
                outLine.color = GameDef.defaultLabelRed;
            }else{
                label.node.color = GameDef.defaultLabelRed; 
            }
        }
    }

    /**
	* 检测物品是否足够，不足时label变红
    */
    static checkItemEnough(label:cc.Label,require:number,itemId:number){
        const currency = RaceData.s_instance.getManager("Knapsack").getGoodsById(itemId);
        if(currency<require){
            const outLine = label.getComponent(cc.LabelOutline);
            if(outLine){
                outLine.color = GameDef.defaultLabelRed;
            }else{
                label.node.color = GameDef.defaultLabelRed; 
            }
        }
    }

}
