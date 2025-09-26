import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowsStateCheckHelper from "../../Scripts/Helper/WindowsStateCheckHelper";
import ChargeManager from "../DataManager/Pack/ChargeManager";
import { StorageUtil } from "../MiniGameSDK/marsdk/minigame/StorageUtil";
import ChargeDailyBundleWinodw from "./Charge/ChargeDailyBundleWinodw";
import NewPlayerPackageWindow from "./NewPlayerSevenDay/NewPlayerPackageWindow";
import PromotionRechargeWeekdayWindow from "./PromotionRechargeWeekdayWindow";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/Combine4Window")
export default class Combine4Window extends BaseWindow {
    @property(cc.Node) content: cc.Node = null;
    @property([cc.Toggle]) toggleList: cc.Toggle[] = [];

    @property(cc.Prefab) newPlayerPackagePrefab: cc.Prefab = null;
    @property(cc.Prefab) chargeDailyBundlePrefab: cc.Prefab = null;
    @property(cc.Prefab) promotionRechargeWeekdayPrefab: cc.Prefab = null;


    private readonly WinList: string[] = ['NewPlayerPackageWindow', 'ChargeDailyBundleWindow', 'PromotionRechargeWeekdayWindow'];
    private curWinName: string = '';//当前必须要有一个页面
    onShown(args?: [{ defaultSelected: string }]) {
        StorageUtil.put("TeHuiWindowIsShowRedDot", "0")
        let showPage = ''//默认切换到第一个活动页,有默认则切到默认
        this.WinList.forEach(win => {
            let ret = WindowsStateCheckHelper.s_instance.getWindowsState(win)
            this.toggleList[this.WinList.indexOf(win)].node.active = true
            if (ret.bshow && showPage === '') {
                showPage = win
            } else if (ret.bshow && args && args[0] && args[0].defaultSelected === win) {
                showPage = win
            }
        })
        if (showPage === '') {
            showPage = 'NewPlayerPackageWindow'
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
        if (winName === 'NewPlayerPackageWindow') {
            let win = cc.instantiate(this.newPlayerPackagePrefab).getComponent(NewPlayerPackageWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            comp = win
        } else if (winName === 'ChargeDailyBundleWindow') {
            let win = cc.instantiate(this.chargeDailyBundlePrefab).getComponent(ChargeDailyBundleWinodw)
            win.setCloseCallBack(this.onClose.bind(this))
            comp = win
        } else if (winName === 'PromotionRechargeWeekdayWindow') {
            let win = cc.instantiate(this.promotionRechargeWeekdayPrefab).getComponent(PromotionRechargeWeekdayWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            comp = win
        }

        comp.node.parent = this.content
        comp.onShown();
        comp.show(() => { });
        this.toggleList[this.WinList.indexOf(this.curWinName)].check()
    }
    onClose() {
        this.onCloseBtnClicked(null, 'Combine4Window')
    }
    updateRedTip() {
        this.WinList.forEach(win => {
            let ret = WindowsStateCheckHelper.s_instance.getWindowsState(win)
            this.toggleList[this.WinList.indexOf(win)].node.getChildByName('redTip').active = false//ret.btip
        })
    }
}
