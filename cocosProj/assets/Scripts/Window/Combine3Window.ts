import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../../Scripts/DataManager/GameSimpleDataCacheManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowsStateCheckHelper from "../../Scripts/Helper/WindowsStateCheckHelper";
import DateTool from "../../Scripts/Utils/DateTool";
import ChargeDailyBundleWinodw from "./Charge/ChargeDailyBundleWinodw";
import ChargeWindow from "./ChargeWindow";
import ClearAdsWindow from "./ClearAdsWindow";
import CumulativeRechargeWindow from "./CumulativeRechargeWindow";
import MonthCardWindow from "./MonthCardWindow";
import PromotionRechargeWeekdayWindow from "./PromotionRechargeWeekdayWindow";
import VideoRewardWindow from "./VideoRewardWindow";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/Combine3Window")
export default class Combine3Window extends BaseWindow {
    @property(cc.Node) content: cc.Node = null;
    @property([cc.Toggle]) toggleList: cc.Toggle[] = [];

    @property(cc.Prefab) ChargeDailyBundlePrefab: cc.Prefab = null;
    @property(cc.Prefab) MonthCardPrefab: cc.Prefab = null;
    @property(cc.Prefab) VideoRewardPrefab: cc.Prefab = null;
    @property(cc.Prefab) ClearAdsPrefab: cc.Prefab = null;
    @property(cc.Prefab) RechargeWeekdayPrefab: cc.Prefab = null;
    @property(cc.Prefab) ChargePrefab: cc.Prefab = null;

    @property(CumulativeRechargeWindow) winComp: CumulativeRechargeWindow = null;
    // private readonly WinList: string[] = ['ChargeDailyBundleWindow', 'MonthCardWindow', 'VideoRewardWindow', 'ClearAdsWindow',
    //     'PromotionRechargeWeekdayWindow', 'ChargeWindow1', 'ChargeWindow2', 'ChargeWindow3'];

    private readonly WinList: string[] = ['MonthCardWindow', 'VideoRewardWindow', 'ClearAdsWindow', 'ChargeWindow1',
        'ChargeWindow2', 'ChargeWindow3'];
    private curWinName: string = '';//当前必须要有一个页面

    private promotion: {
        startTime: number,
        endTime: number,
    } = { startTime: 0, endTime: 0 };
    private isClickOnce: boolean = false;
    onShown(args?: [{ defaultSelected: string }]) {
        this.winComp.onShown()
        this.winComp.show(() => { });
        let showPage = ''//默认切换到第一个活动页,有默认则切到默认
        this.WinList.forEach(win => {
            let ret: { bshow: boolean, btip: boolean } = null;
            if (win === "VideoRewardWindow" || win == "MonthCardWindow") {
                // 屏蔽每日限购
                ret = { bshow: false, btip: false };
            } else if (win === 'ChargeWindow1' || win === 'ChargeWindow2' || win === 'ChargeWindow3') {
                ret = WindowsStateCheckHelper.s_instance.getWindowsState('ChargeWindow')
            } else {
                ret = WindowsStateCheckHelper.s_instance.getWindowsState(win)
            }
            this.toggleList[this.WinList.indexOf(win)].node.active = ret.bshow
            if (ret.bshow && showPage === '') {
                showPage = win
            } else if (ret.bshow && args && args[0] && args[0].defaultSelected === win) {
                showPage = win
            }
        })
        if (showPage === '') {
            showPage = 'ChargeDailyBundleWindow'
        }
        let now = GameDataManager.s_instance.getDateNow();
        this.promotion.endTime = DateTool.getWeekEndingTime(now)
        this.promotion.startTime = this.promotion.endTime - DateTool.OneDay * 2;
        this.onToggleWindow(null, showPage)
        this.schedule(this.updateRedTip, 2, cc.macro.REPEAT_FOREVER, 0.1)
        this.schedule(this.updateRemainTime, 1, cc.macro.REPEAT_FOREVER, 0.1);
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
        if (winName === 'ChargeDailyBundleWindow') {
            comp = cc.instantiate(this.ChargeDailyBundlePrefab).getComponent(ChargeDailyBundleWinodw)
            if (_) {
                // if (this.isClickOnce) {
                GameSimpleDataCacheManager.s_instance.setLoginCacheValue('ChargeDailyBundle', true)
            }
            // this.isClickOnce = true
        } else if (winName === 'MonthCardWindow') {
            comp = cc.instantiate(this.MonthCardPrefab).getComponent(MonthCardWindow)
        } else if (winName === 'VideoRewardWindow') {
            comp = cc.instantiate(this.VideoRewardPrefab).getComponent(VideoRewardWindow)
        } else if (winName === 'ClearAdsWindow') {
            comp = cc.instantiate(this.ClearAdsPrefab).getComponent(ClearAdsWindow)
        } else if (winName === 'PromotionRechargeWeekdayWindow') {
            comp = cc.instantiate(this.RechargeWeekdayPrefab).getComponent(PromotionRechargeWeekdayWindow)
            GameSimpleDataCacheManager.s_instance.setLoginCacheValue('PromotionRechargeWeekday', true)
        } else if (winName === 'ChargeWindow1' || winName === 'ChargeWindow2' || winName === 'ChargeWindow3') {
            comp = cc.instantiate(this.ChargePrefab).getComponent(ChargeWindow)
        }

        comp.node.parent = this.content
        if (winName === 'ChargeWindow1') {
            comp.onShown([{ shopType: 'normal', defaultPage: 0 }]);
        } else if (winName === 'ChargeWindow2') {
            comp.onShown([{ shopType: 'normal', defaultPage: 1 }]);
        } else if (winName === 'ChargeWindow3') {
            comp.onShown([{ shopType: 'normal', defaultPage: 2 }]);
        } else {
            comp.onShown();
        }
        comp.show(() => { });
        this.toggleList[this.WinList.indexOf(this.curWinName)].check()
    }
    onClose() {
        this.onCloseBtnClicked(null, 'Combine3Window')
    }
    updateRedTip() {
        this.WinList.forEach(win => {
            let ret: { bshow: boolean, btip: boolean } = null;
            if (win === 'ChargeWindow1' || win === 'ChargeWindow2' || win === 'ChargeWindow3') {
                ret = WindowsStateCheckHelper.s_instance.getWindowsState('ChargeWindow')
            } else {
                ret = WindowsStateCheckHelper.s_instance.getWindowsState(win)
            }
            this.toggleList[this.WinList.indexOf(win)].node.getChildByName('redTip').active = ret.btip
        })
    }
    updateRemainTime() {
        this.WinList.forEach(win => {
            let nd = this.toggleList[this.WinList.indexOf(win)].node
            if (win === 'PromotionRechargeWeekdayWindow') {
                let now = GameDataManager.s_instance.getDateNow();
                if (now < this.promotion.endTime) {
                    nd.getChildByName('time').active = true
                    let cnd = nd.getChildByName('time').getChildByName('time_text')
                    cnd.getComponent(cc.Label).string = `${DateTool.formatToDDHHMM(this.promotion.endTime - now)}`
                } else {
                    nd.getChildByName('time').active = false
                }
            } else {
                nd.getChildByName('time').active = false
            }
        })
    }
}
