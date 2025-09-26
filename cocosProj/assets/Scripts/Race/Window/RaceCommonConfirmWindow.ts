import BaseWindow from "../../Framework/UI/BaseWindow";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const {ccclass, property, menu} = cc._decorator;

@ccclass
export default class RaceCommonConfirmWindow extends BaseWindow {

    @property(cc.Label)
    tip:cc.Label = null;

    private succ:Function;
    private cancel:Function;

    onShown(args?: any[]){
        if(args){
            this.tip.string = args[0];
            this.succ = args[1];
            this.cancel = args[2];
        }
    }

    onHide() {

    }

    onConfirmBtnClick(){
        if(this.succ)this.succ();
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCommonConfirm);
    }

    onCancelClick(){
        if(this.cancel)this.cancel();
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCommonConfirm);
    }

}
