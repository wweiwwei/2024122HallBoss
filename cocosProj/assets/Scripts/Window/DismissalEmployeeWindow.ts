import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/DismissalEmployeeWindow")
export default class DismissalEmployeeWindow extends BaseWindow {

    @property(cc.Label)
    bookRewardLabel: cc.Label = null;

    @property(cc.Label)
    stoneRewardLabel: cc.Label = null;

    private EmloyeeUniqueId: number;

    onShown(args?: any[]) {
        this.EmloyeeUniqueId = args[0];
        if (GameDef.SystemInclude.serverSettlement) {
            const expData = GModel.employee.getEmployeeByUniqueId(this.EmloyeeUniqueId);
            const reward = expData.getLeaveReward();
            this.bookRewardLabel.string = "x" + reward.book.toString();
            this.stoneRewardLabel.string = "x" + reward.expstone.toString();
        } else {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.EmloyeeUniqueId);
            const reward = expData.getLeaveReward();
            this.bookRewardLabel.string = "x" + reward.book.toString();
            this.stoneRewardLabel.string = "x" + reward.expstone.toString();
        }
    }

    onHide() {

    }

    @CLICKLOCK(1)
    onVideoBtnClicked() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.employee.dismissEmployee(this.EmloyeeUniqueId);
        } else {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.EmloyeeUniqueId);
            const reward = expData.getLeaveReward();
            const rewardList: { id: number, count: number }[] = [];
            if (reward.expstone > 0) {
                rewardList.push({ id: GameDef.expStoneId, count: reward.expstone });
            }
            rewardList.push({ id: GameDef.bookId, count: reward.book });
            EmployeeManager.s_instance.DismissalEmployee(this.EmloyeeUniqueId);
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                WindowHelper.s_instance.closeWnd(WindowName.DismissalEmployee);
                WindowHelper.s_instance.closeWnd(WindowName.EmployeeDetail);
            }, [{ reward: rewardList }]);
        }
    }

}