import GameDef from "../../Config/GameDef";
import SoundTool from "../../DataTool/SoundTool";
import BaseComp from "../../Framework/UI/BaseComp";

const {ccclass, property} = cc._decorator;

@ccclass
export default class CardSettlementPlayEffect extends BaseComp {

    playEffect(){
        SoundTool.playEffect(GameDef.SoundToast);
    }

}
