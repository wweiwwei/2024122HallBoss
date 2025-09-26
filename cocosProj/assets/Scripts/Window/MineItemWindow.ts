import MineManager from "../../Scripts/DataManager/MineManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu("Window/MineItemWindow")
export default class MineItemWindow extends BaseWindow {

    @property(cc.Label)
    remain:cc.Label = null;

    @property(cc.Sprite)
    MineItemSp:cc.Sprite = null;

    @property([cc.SpriteFrame])
    MineItemImg:cc.SpriteFrame[] = [];

    @property(cc.Button)
    VideoBtn:cc.Button = null;

    private ItemIndex:number;

    onShown(args?: any[]){
        this.ItemIndex = args[0];
        const remain = MineManager.s_instance.getItemVideoRemain();
        this.remain.string = remain.toString();
        this.MineItemSp.spriteFrame = this.MineItemImg[this.ItemIndex];
        this.VideoBtn.interactable = remain>0;
    }

    onHide() {

    }

    onVideoBtnClick(){
        SDKManager.s_instance.showRewardVedio(()=>{
            MineManager.s_instance.subItemVideoRemain();
            MineManager.s_instance.addMineItem(this.ItemIndex,2);
            WindowHelper.s_instance.closeWnd(WindowName.MineItem);
        },null,"MineItem")
    }

}
