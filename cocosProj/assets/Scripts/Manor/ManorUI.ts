import EventName from "../../Scripts/Config/EventName";
import ManorManager, { ManorAutoReap } from "../../Scripts/DataManager/ManorManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK, message } from "../../Scripts/Framework/Decorator";
import BaseComp from "../../Scripts/Framework/UI/BaseComp";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import numToString from "../../Scripts/Utils/numToString";
import GameDef from "../Config/GameDef";
import ForceGuideManorManager from "../DataManager/ForceGuideManorManager";
import SalesStationManager from "../DataManager/SalesStationManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ToastHelper from "../Helper/ToastHelper";
import DateTool from "../Utils/DateTool";
import WindowName from "../Window/WindowName";

import ManorWareHouse from "./ManorWareHouse";

const { ccclass, property } = cc._decorator;
/**暴露全局提示 */
declare global {
    /**http通信模块 */
    const ManorUI: ManorUI;
}
@ccclass
export default class ManorUI extends BaseComp {
    @property(ManorWareHouse) manorWareHouse: ManorWareHouse = null;
    @property(cc.Label) dimaondLabel: cc.Label = null;
    @property(cc.Label) coinLabel: cc.Label = null;
    @property(cc.Label) editLabel: cc.Label = null;
    @property(cc.Sprite) buildRedtip: cc.Sprite = null;
    @property(cc.Node) addPlantTipNode: cc.Node = null;
    @property(cc.Sprite) privilegeBtnSp: cc.Sprite = null
    @property(cc.Sprite) privilegeSetBtnSp: cc.Sprite = null
    @property(cc.Label) autoTimeLab: cc.Label = null
    @property(cc.Material) btnMaterial: cc.Material[] = [];
    private isSetSchedule = false

    start() {
        this.autoTimeLab.string = "00:00:00"
        if (!this.isSetSchedule) {
            this.isSetSchedule = true;
            this.schedule(() => {
                // 刷新庄园自动 
                ManorManager.s_instance.refreshAuto()
                ManorManager.s_instance.refreshAutoTime()
            }, 1)
        }

        this.editLabel.string = MultilingualAllCode.Manor.edit
        Dispatcher.dispatchEvent(EventName.ChangeScene)
        this.scheduleOnce(() => {
            ManorManager.s_instance.materialReturnCheck()
        }, 1)
        if (!ManorManager.s_instance.isOpened()) {
            Dispatcher.dispatchEvent(EventName.firstManor)
            // let items = ItemDataHelper.formatItemsFromList(GameDef.fristEnterManor)
            // GetRewardHelper.getItemRewardByList(items)
            ManorManager.s_instance.setOpen(true)
            ForceGuideManorManager.s_instance.checkShowGuide('0', '0', true);//用来启动引导
        }
        // else {
        //     ForceGuideManorManager.s_instance.checkShowGuide('0', '0', true);//用来启动引导
        // }
        this.schedule(this.checkBuildTip, 2, cc.macro.REPEAT_FOREVER)
    }

    @message(EventName.ManorUpdatePriviegeBtn)
    initBtn() {
        // if (ManorManager.s_instance.isMonthCard2) {
        if (PlayerManager.s_instance.isClearAd()) {
            this.privilegeBtnSp
                .setMaterial(0, this.btnMaterial[0]);
            this.privilegeSetBtnSp
                .setMaterial(0, this.btnMaterial[0]);
        }
        else {
            this.privilegeBtnSp
                .setMaterial(0, this.btnMaterial[1]);
            this.privilegeSetBtnSp
                .setMaterial(0, this.btnMaterial[1]);
        }
    }

    showAddPlantTip() {
        this.addPlantTipNode.active = true
    }
    hideAddPlantTip() {
        this.addPlantTipNode.active = false
    }

    checkBuildTip() {
        this.buildRedtip.node.active = ManorManager.s_instance.plantBuildCheck()
    }
    onEnable() {
        window["ManorUI"] = this;
        this.showDimaond();
        this.showCoin();
        this.initBtn()
    }

    onRuleClick() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["Manor"])
    }

    onShopClick() {
        console.log("商店");
        WindowHelper.s_instance.openWnd("ManorShopWindow")
    }

    @CLICKLOCK(0.2)
    onWarehouseClick(event, c, showOnlyOneTab: boolean, isShow23?: boolean) {
        console.log("仓库");
        this.manorWareHouse.init("1", Number(c), showOnlyOneTab);
    }

    @CLICKLOCK(0.2)
    onBuildClick() {
        WindowHelper.s_instance.openWnd("ManorBuildWindow");
    }

    @CLICKLOCK(0.2)
    onUpgradeBtnClick() {
        cc.log("openWnd PetUpgradeWindow)")
        WindowHelper.s_instance.openWnd("PetUpgradeWindow")
    }

    onHarvestClick() {
        ManorManager.s_instance.harvestAll()
    }

    onEditClick() {
        if (Zoom.currentState === "edit") {
            Zoom.switchState("base")
            this.editLabel.string = MultilingualAllCode.Manor.edit
        } else if (Zoom.currentState === "base") {
            Zoom.switchState("edit")
            this.editLabel.string = MultilingualAllCode.Manor.quitEdit
        }
    }

    @CLICKLOCK(1)
    onExitClick() {
        console.log("退出");
        WindowHelper.s_instance.openWnd("LoadingWindow");
        GAssets.preloadScene("resources/Scene/" + WindowName.MainWindow, (progress, total) => {
            console.log("当前加载进度！！！");
        }, () => {
            cc.resources.preloadDir(GameDef.FacilityPrefabDirOrigin, (progress, total) => {
            }, () => {
                WindowHelper.s_instance.closeWnd("LoadingWindow");
                WindowHelper.s_instance.reInit();
                GAssets.loadScene("resources/Scene/" + WindowName.MainWindow, (err, scene) => {
                    if (!err) {
                        // GAssets.releaseAssets("Manor");
                    }
                });
            });
        })
    }

    @message(EventName.refDimaond)
    showDimaond() {
        this.dimaondLabel.string = PlayerManager.s_instance.getDiamond() + '';
    }

    @message(EventName.refMoney)
    showCoin() {
        this.coinLabel.string = numToString.s_instance.getNumString(PlayerManager.s_instance.getMoney());
    }

    openPrivilege() {
        // WindowHelper.s_instance.openWnd("ManorPrivilegeWindow")
    }

    //特权
    @CLICKLOCK(0.5)
    onPrivilege() {
        // if (!ManorManager.s_instance.isMonthCard2) {
        //     this.openPrivilege()
        //     return
        // }
        if (!PlayerManager.s_instance.isClearAd()) {
            WindowHelper.s_instance.openWnd("ClearAdsOriWindow")
            return
        }
        ManorManager.s_instance.turnOnAuto()
    }

    //设置特权种植
    @CLICKLOCK(0.5)
    onPrivilegeSet() {
        // if (!ManorManager.s_instance.isMonthCard2) {
        //     // ToastHelper.showTip()
        //     this.openPrivilege()
        //     return
        // }
        if (!PlayerManager.s_instance.isClearAd()) {
            WindowHelper.s_instance.openWnd("ClearAdsOriWindow")
            return
        }
        console.log("onPrivilegeSet")
        WindowHelper.s_instance.openWnd("ManorPrivilegeSwitchWindow", null, ["main"])
    }

    @message([EventName.ManorRefreshAutoTime])
    setPrivilegeTime(str) {
        //刷新实现开启自动剩余时间计算
        // if (ManorManager.s_instance.isMonthCard2)
        if (PlayerManager.s_instance.isClearAd())
            this.autoTimeLab.string = str;
    }
}
