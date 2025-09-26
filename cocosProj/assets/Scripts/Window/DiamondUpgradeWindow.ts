import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const {ccclass, menu, property} = cc._decorator;
@ccclass
@menu('Window/DiamondUpgradeWindow')
export default class DiamondUpgradeWindow extends BaseWindow{
    @property(cc.Label)
    diamondLbl:cc.Label = null;

    private succFunc:Function = null;

    private diamond:number = 0;

    onShown(args?: any[]) {
        let id = args[0];
        this.succFunc = args[1];
        let tbl = FacilityManager.s_instance.getFacilityAttrTblById(id);
        let lv = FacilityManager.s_instance.getFacilityLevel(id);
        this.diamond = tbl.UpgradeDiamond[lv];
        this.diamondLbl.string = this.diamond.toString();
    }
    onHide() {
    }
    
    onConfirmBtnClicked(){
        if(PlayerManager.s_instance.subDiamond(this.diamond)){
            if(this.succFunc) this.succFunc();
           WindowHelper.s_instance.closeWnd(WindowName.DiamondUpgrade);
        }
    }
}