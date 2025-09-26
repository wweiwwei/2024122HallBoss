import GameDef from "../../Scripts/Config/GameDef";
import MineManager from "../../Scripts/DataManager/MineManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu("Window/MineResetConfirmWindow")
export default class MineResetConfirmWindow extends BaseWindow {
    
    @property(cc.Label)
    diamondCountLbl:cc.Label = null;

    onShown(args:any[]){
        this.diamondCountLbl.string = GameDef.Mine.resetRequire.toString();
    }

    onHide() {

    }

    @CLICKLOCK(1)
    onConfirmBtnClick(){
        if(PlayerManager.s_instance.subDiamond(GameDef.Mine.resetRequire)){
            MineManager.s_instance.resetFloor();
            this.onClose(); 
        }
    }

    onClose(){
        WindowHelper.s_instance.closeWnd(WindowName.MineResetConfirm);
    }

}
