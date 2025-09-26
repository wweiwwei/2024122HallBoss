import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BattleHelper from "../../Scripts/Helper/BattleHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/DefeatWindow")
export default class DefeatWindow extends BaseWindow {

    private hasClose = false;

    onShown(args?: any[]) {
        SoundTool.playEffect(GameDef.SoundDefeat, 2);
    }

    onHide() {

    }

    //提升员工等级
    onOpenEmployeeWnd() {
        WindowHelper.s_instance.openWnd("Employee");
    }

    //建造更多宿舍
    onBuildFacility() {
        WindowHelper.s_instance.openWnd("Facility")
    }

    //招募更强角色
    onRecruitWnd() {
        WindowHelper.s_instance.openWnd("Recruit")
    }

    @message(EventName.closeDefeatGo)
    closeDefeatGo() {
        // WindowHelper.s_instance.openWnd(WindowName.EndBattle, () => {
        //     BattleHelper.s_instance.onBattleFail();
        // });
        WindowHelper.s_instance.closeWnd(WindowName.Defeat);
        WindowHelper.s_instance.closeAllWnd();
    }

    onClose() {
        if (this.hasClose) return;
        this.hasClose = true;
        WindowHelper.s_instance.openWnd("EndBattle", () => {
            BattleHelper.s_instance.onBattleFail();
        });
        this.scheduleOnce(() => {
            WindowHelper.s_instance.closeWnd(WindowName.Defeat);
        }, 0.5);
    }
}

