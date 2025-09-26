import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowsStateCheckHelper from "../../Scripts/Helper/WindowsStateCheckHelper";
import FundHelper from "../DataManager/Pack/FundHelper";
import CombineFundWindow from "./CombineFundWindow";
import WarOrderWindow from "./WarOrderWindow";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/Combine1Window")
export default class Combine1Window extends BaseWindow {
    @property(cc.Node) content: cc.Node = null;
    @property([cc.Toggle]) toggleList: cc.Toggle[] = [];
    @property(cc.Prefab) CombinefundPrefab: cc.Prefab = null;
    @property(cc.Prefab) battlepassPrefab: cc.Prefab = null;

    private WinList: string[] = ['WarOrderWindow', 'CombineFundWindow'];
    private curWinName: string = '';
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
        showPage = 'CombineFundWindow'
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
        if (winName === 'WarOrderWindow') {
            let win = cc.instantiate(this.battlepassPrefab).getComponent(WarOrderWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            comp = win
        } else if (winName === 'CombineFundWindow') {
            let win = cc.instantiate(this.CombinefundPrefab).getComponent(CombineFundWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            comp = win
        }
        comp.node.parent = this.content
        comp.onShown();
        comp.show(() => { });
        this.toggleList[this.WinList.indexOf(this.curWinName)].check()
    }
    onClose() {
        this.onCloseBtnClicked(null, 'Combine1Window')
    }
    updateRedTip() {
        this.WinList.forEach(win => {
            let ret = WindowsStateCheckHelper.s_instance.getWindowsState(win)
            this.toggleList[this.WinList.indexOf(win)].node.getChildByName('redTip').active = ret.btip
        })
    }
}
