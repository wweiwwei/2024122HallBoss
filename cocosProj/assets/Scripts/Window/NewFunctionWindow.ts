import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { SystemUnlockTbl } from "../../Scripts/tblDataManager/SystemUnlockTbl";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/NewFunctionWindow")
export default class NewFunctionWindow extends BaseWindow {
    @property(cc.Label)
    titleLbl: cc.Label = null;

    @property(cc.Label)
    desLbl: cc.Label = null;

    public id: number = 0;
    public tbl: SystemUnlockTbl = null;
    onShown(args?: any[]) {
        let id = args[0];
        this.id = args[0];
        this.tbl = GameDataManager.s_instance.getConfigPool().getSystemUnlockTblById(id);
        this.titleLbl.string = this.tbl.type[0];
        this.desLbl.string = this.tbl.Title;
        SoundTool.playEffect(GameDef.SoundReward);
    }

    onHide() {
        if (this.tbl.id == 9012) {
            WindowHelper.s_instance.openWnd("SignIn");
        }
    }
}