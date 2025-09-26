import BaseWindow from "../../Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RaceTeamInviteWindow")
export default class RaceTeamInviteWindow extends BaseWindow {
    @property(cc.Label) title: cc.Label = null;
    @property(cc.Label) count: cc.Label = null;
    @property(cc.Node) PlayerContent: cc.Node = null;
    @property(cc.Prefab) PlayerListItemPrefab: cc.Prefab = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    onShown(args?: any[]) {
    }
    onHide() {
    }
    onCloseBtnClicked(): void {
        // WindowHelper.s_instance.closeWnd(WindowName.Employee);
    }
}