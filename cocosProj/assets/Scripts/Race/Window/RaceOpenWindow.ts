import WindowName from "../../Window/WindowName";
import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import { LvMissionDataHelper } from "../../DataManager/MissionManager";
import PlayerManager from "../../DataManager/PlayerManager";
import { message, CLICKLOCK } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import RuleTextHelper from "../../Helper/RuleTextHelper";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import DateTool from "../../Utils/DateTool";
import numToString from "../../Utils/numToString";
import RaceEventName from "../Event/RaceEventName";
import RaceController from "../RaceController";
import RaceStateHelper, { RaceState } from "../RaceStateHelper";

const { ccclass, property } = cc._decorator;
@ccclass
export default class RaceOpenWindow extends BaseWindow {

    @property(cc.Label) timeLabel: cc.Label = null;
    @property([cc.Node]) stateNodes: cc.Node[] = [];
    @property(cc.Label) moneyLabel: cc.Label = null;
    @property(cc.Button) teamBtn: cc.Button = null;

    private state: RaceState = RaceState.NotInit;

    onShown(args?: any[]) {
        this.moneyLabel.string = numToString.s_instance.getNumString(GameDef.RaceConfig.registerCost * (PlayerManager.s_instance.getLevel() + 1));
        this.refTime();
        this.schedule(() => {
            this.refTime();
        }, 1);
    }

    @message(RaceEventName.RefRaceState)
    refTime() {
        const remain = RaceStateHelper.s_instance.getRemainTime();
        if (remain >= 0) {
            this.timeLabel.string = DateTool.formatMillisecondTohhmmss(remain);
        } else {
            this.timeLabel.string = "--:--:--";
        }
        this.state = RaceStateHelper.s_instance.getRaceState();
        this.stateNodes.forEach(node => node.active = false);
        this.stateNodes[this.state].active = true;
        this.teamBtn.node.active = (this.state === RaceState.WaitingForOpne)
    }

    onHide() {

    }

    @CLICKLOCK(3)
    onRegisterRaceClick() {
        if (!GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.Race)) {
            const unlockTbl = GameDataManager.s_instance.getConfigPool().getSystemUnlockTblById(GameDef.SystemUnlockId.Race);
            LvMissionDataHelper.showUnlockTip(unlockTbl.MissionId[0]);
            return;
        }
        const money = PlayerManager.s_instance.getMoney();
        if (money < GameDef.RaceConfig.registerCost * (PlayerManager.s_instance.getLevel() + 1)) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_2);
        } else {
            RaceStateHelper.s_instance.registerRace();
        }
    }

    @CLICKLOCK(3)
    onEnterClick() {
        WindowHelper.s_instance.closeWnd(WindowName.RaceOpen, () => {

        })
        WindowHelper.s_instance.openWnd("SceneChangeWindow", null, [() => {
            RaceController.s_instance.showRaceScene();
        }]);
    }

    @CLICKLOCK(2)
    onTeamClick() {
        WindowHelper.s_instance.openWnd("RaceTeamWindow", null, []);
    }
    openRuleWindow() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["race"]);
    }
}