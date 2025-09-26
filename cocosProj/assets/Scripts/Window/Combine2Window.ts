import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowsStateCheckHelper from "../../Scripts/Helper/WindowsStateCheckHelper";
import LevelPackageWindow from "./LevelPackage/LevelPackageWindow";
import NewbieTaskWindow from "./NewbieTaskWindow";
import NewPlayerRisePackageWindow from "./NewPlayerSevenDay/NewPlayerRisePackageWindow";
import NewPlayerSevenDayMissionWindow from "./NewPlayerSevenDay/NewPlayerSevenDayMissionWindow";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/Combine2Window")
export default class Combine2Window extends BaseWindow {
    @property(cc.Node) content: cc.Node = null;
    @property([cc.Toggle]) toggleList: cc.Toggle[] = [];

    @property(cc.Prefab) risePackagePrefab: cc.Prefab = null;
    @property(cc.Prefab) newbieTaskPrefab: cc.Prefab = null;
    @property(cc.Prefab) levelPackagePrefab: cc.Prefab = null;
    @property(cc.Prefab) sevenDayPrefab: cc.Prefab = null;


    private readonly WinList: string[] = ['NewPlayerRisePackageWindow', 'NewbieTaskWindow', 'LevelPackageWindow', 'NewPlayerSevenDayMissionWindow'];
    private curWinName: string = '';//当前必须要有一个页面
    onShown(args?: [{ defaultSelected: string }]) {
        let showPage = ''//默认切换到第一个活动页,有默认则切到默认
        this.WinList.forEach(win => {
            let ret = WindowsStateCheckHelper.s_instance.getWindowsState(win)
            this.toggleList[this.WinList.indexOf(win)].node.active = ret.bshow
            if (ret.bshow && showPage === '') {
                showPage = win
            } else if (ret.bshow && args && args[0] && args[0].defaultSelected === win) {
                showPage = win
            }
        })
        if (showPage === '') {
            showPage = 'NewPlayerRisePackageWindow'
        }
        this.onToggleWindow(null, showPage)
        this.schedule(this.updateRedTip, 2, cc.macro.REPEAT_FOREVER, 0.1)
    }
    onHide() {
    }
    onToggleWindow(_: any, winName: string) {
        if (this.WinList.indexOf(winName) === -1) {
            return;
        }
        this.curWinName = winName
        this.content.removeAllChildren()
        let comp: BaseWindow = null;
        if (winName === 'NewPlayerRisePackageWindow') {
            let win = cc.instantiate(this.risePackagePrefab).getComponent(NewPlayerRisePackageWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            comp = win
        } else if (winName === 'NewbieTaskWindow') {
            let win = cc.instantiate(this.newbieTaskPrefab).getComponent(NewbieTaskWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            comp = win
        } else if (winName === 'LevelPackageWindow') {
            let win = cc.instantiate(this.levelPackagePrefab).getComponent(LevelPackageWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            comp = win
        } else if (winName === 'NewPlayerSevenDayMissionWindow') {
            let win = cc.instantiate(this.sevenDayPrefab).getComponent(NewPlayerSevenDayMissionWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            comp = win
        }

        comp.node.parent = this.content
        comp.onShown();
        comp.show(() => { });
        this.toggleList[this.WinList.indexOf(this.curWinName)].check()
    }
    onClose() {
        this.onCloseBtnClicked(null, 'Combine2Window')
    }
    updateRedTip() {
        this.WinList.forEach(win => {
            let ret = WindowsStateCheckHelper.s_instance.getWindowsState(win)
            this.toggleList[this.WinList.indexOf(win)].node.getChildByName('redTip').active = ret.btip
        })
    }
}
