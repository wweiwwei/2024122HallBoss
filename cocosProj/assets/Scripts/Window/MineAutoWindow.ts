import MineManager from "../../Scripts/DataManager/MineManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu("Window/MinePowerRecoverWindow")
export default class MinePowerRecoverWindow extends BaseWindow {

    onShown(){

    }

    onHide() {

    }

    onVideoBtnClick(){
        SDKManager.s_instance.showRewardVedio(()=>{
            MineManager.s_instance.setAutoMining();
            WindowHelper.s_instance.closeWnd(WindowName.MineAuto);
        },null,"MineAuto")
    }

}
