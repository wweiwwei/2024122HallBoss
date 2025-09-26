import EventName from "../../../Scripts/Config/EventName";
import RadarManager from "../../../Scripts/DataManager/Radar/RadarManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import DateTool from "../../../Scripts/Utils/DateTool";
import GameDataManager from "../../DataManager/GameDataManager";
import KnapsackManager from "../../DataManager/KnapsackManager";
import NetworkManager from "../../DataManager/NetworkManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import GameActivityHelper from "../../DataManager/Pack/GameActivityHelper";
import NewRadarManager from "../../DataManager/Radar/NewRadarManager";
import ArrayTool from "../../Utils/ArrayTool";
import { RadarTechTbl } from "../../tblDataManager/RadarTechTbl";
import RadarMissionItem from "./RadarMissionItem";

const { ccclass, menu, property } = cc._decorator;

@ccclass
@menu("Window/NewRadarWindow")
export default class NewRadarWindow extends BaseWindow {
    onHide() {

    }

    @property(cc.Node)
    signalNode: cc.Node = null;

    @property(cc.Label)
    dailyLimitLabel: cc.Label = null;

    @property(cc.Label)
    powerLabel: cc.Label = null;

    @property([cc.SpriteFrame])
    signalPics: cc.SpriteFrame[] = [];

    @property(cc.Label)
    signalLabel: cc.Label = null;

    @property([cc.Color])
    signalLabelColors: cc.Color[] = [];

    @property(cc.Label)
    timeLabel: cc.Label = null;

    onShown(args?: any[]) {
        this.refreshSign();
        this.refreshPower();
        this.refTime();
        this.schedule(this.refTime, 1);

        NetworkManager.request("radar/getResourceReward", {}).then(res => {
            if (res.errCode != 0)
                return
            if (res.reward.length > 0)
                WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: res.reward }]);

            if (res.reward.length > 0)
                NewRadarManager.s_instance.isGetRes = true
        })
        this.testNet()

        NetworkManager.request("radar/info", {}).then(res => {
            if (res.errCode != 0)
                return
            NewRadarManager.s_instance.power = res.power
        })
    }

    testNet() {
        // NetworkManager.request("radar/generateBoss", {}).then(res => {
        //     console.log("申请boss =", res)
        // })

        // NetworkManager.request("radar/generateBoss", {}).then(res => {
        //     console.log("申请boss =", res)
        // })
    }

    // @message(EventName.refRadarPower)
    refTime() {
        // const currentPower = RadarManager.s_instance.getCurrentPower();
        // const maxPower = GConfig.radar.maxPower;
        // if (currentPower >= maxPower) {
        //     this.timeLabel.node.parent.active = false;
        // } else {
        //     this.timeLabel.node.parent.active = true;
        //     this.timeLabel.string = DateTool.formatMillisecondTommss(RadarManager.s_instance.getPowerRecoverRemainTime());
        // }
    }

    // @message(EventName.refRadarMission)
    // refreshMission() {
    //     const todayComplete = RadarManager.s_instance.getTodayMissionComplete();
    //     const max = GConfig.radar.dailyMaxMission;
    //     this.dailyLimitLabel.string = (max - todayComplete) + "/" + max;
    // }

    @message(EventName.refRadarSignal)
    refreshSign() {
        const signalLv = NewRadarManager.s_instance.getSignalLevel();
        console.log(" signalLv =", signalLv)
        const map = [0, 0, 1, 1, 2];
        const text = [MultilingualAllCode.RadarTips_ch.text10, MultilingualAllCode.RadarTips_ch.text11, MultilingualAllCode.RadarTips_ch.text12];
        this.signalNode.children.forEach((node, index) => {
            node.getComponent(cc.Sprite).spriteFrame = signalLv > index ? this.signalPics[map[signalLv - 1] + 1] : this.signalPics[4];
            this.signalLabel.node.color = this.signalLabelColors[map[signalLv - 1]];
            this.signalLabel.string = text[map[signalLv - 1]];
        })
    }

    @message(EventName.refRadarPower)
    refreshPower() {
        NetworkManager.request("radar/info", { playerId: Number(GameDataManager.s_instance.getUserId()) }).then(res => {
            if (res.errCode != 0)
                return
            const currentPower = res.power
            const maxPower = GConfig.radar.dailyPower;
            this.powerLabel.string = currentPower + "/" + maxPower;
        })
    }

    // @CLICKLOCK(0.5, false)
    // handleAddPower() {
    //     const currentPower = RadarManager.s_instance.getCurrentPower();
    //     const maxPower = GConfig.radar.maxPower;
    //     if (currentPower >= maxPower) {
    //         ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text7);
    //     } else {
    //         WindowHelper.s_instance.openWnd("RadarPowerRecover");
    //     }
    // }

    // @CLICKLOCK(0.5, false)
    // handleUpSignal() {
    // const signalLv = RadarManager.s_instance.getSignalLevel();
    // if (signalLv < 5) {
    //     WindowHelper.s_instance.openWnd("RadarSignal");
    // } else {
    //     ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text6)
    // }

    // }

    onOpenMap() {
        // NetworkManager.request("radar/info", {}).then(res => {
        //     console.log("testdata1 =", res)
        // })
        NetworkManager.request("radar/map", { playerId: Number(GameDataManager.s_instance.getUserId()) }).then(res => {
            if (res.errCode != 0)
                return
            console.log("testdata2 =", res)
            WindowHelper.s_instance.openWnd("NewRadarMapWindow", null, [{ resArr: res.resource }]);
        })

    }

    openRuleWindow() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["radar"]);
    }

    onOpenTech() {
        WindowHelper.s_instance.openWnd("NewRadarTechWindow");
    }
}