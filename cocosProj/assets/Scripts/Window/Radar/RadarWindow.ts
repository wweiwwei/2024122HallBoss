import EventName from "../../../Scripts/Config/EventName";
import RadarManager from "../../../Scripts/DataManager/Radar/RadarManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import DateTool from "../../../Scripts/Utils/DateTool";
import RadarMissionItem from "./RadarMissionItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarWindow extends BaseWindow {

    @property(cc.Node)
    signalNode: cc.Node = null;

    @property(cc.Label)
    dailyLimitLabel: cc.Label = null;

    @property(cc.Label)
    powerLabel: cc.Label = null;

    @property(cc.Node)
    missionContainer: cc.Node = null;

    @property(cc.Prefab)
    missionPrefab: cc.Prefab = null;

    @property([cc.SpriteFrame])
    signalPics: cc.SpriteFrame[] = [];

    @property(cc.Animation)
    anim: cc.Animation = null;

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
        this.refreshMission();
        this.missionContainer.active = false;
        this.schedule(this.refTime, 1);
        this.anim.on("stop", () => {
            this.missionContainer.active = true;
            this.missionContainer.children.forEach((node, i) => {
                node.opacity = 0;
                this.scheduleOnce(() => {
                    cc.tween(node)
                        .call(() => {
                            node.opacity = 255;
                            if (node.children.length > 0) {
                                node.children[0].getComponent(RadarMissionItem).showAnimation();
                            }
                        }).start();
                }, i * 0.1 + 0.5)
            })
            this.anim.play("Radar_exploreLooping", 0);
        })
    }

    onHide() {

    }

    @message(EventName.refRadarPower)
    refTime() {
        const currentPower = RadarManager.s_instance.getCurrentPower();
        const maxPower = GConfig.radar.maxPower;
        if (currentPower >= maxPower) {
            this.timeLabel.node.parent.active = false;
        } else {
            this.timeLabel.node.parent.active = true;
            this.timeLabel.string = DateTool.formatMillisecondTommss(RadarManager.s_instance.getPowerRecoverRemainTime());
        }
    }

    @message(EventName.refRadarMission)
    refreshMission() {
        const todayComplete = RadarManager.s_instance.getTodayMissionComplete();
        const max = GConfig.radar.dailyMaxMission;
        this.dailyLimitLabel.string = (max - todayComplete) + "/" + max;

        const missions = RadarManager.s_instance.getMissions();
        this.missionContainer.removeAllChildren();
        missions.forEach(m => {
            const missionItem = cc.instantiate(this.missionPrefab);
            missionItem.getComponent(RadarMissionItem).init(m);
            // 适配动画，多套一层节点
            const node = new cc.Node();
            node.addChild(missionItem);
            this.missionContainer.addChild(node);
            if (m.entered) node.zIndex = 1;
            node.x = Math.floor(m.pos / 100) * 2;
            node.y = m.pos % 100 * 2;
        })
    }

    @message(EventName.refRadarSignal)
    refreshSign() {
        const signalLv = RadarManager.s_instance.getSignalLevel();
        const map = [0, 0, 1, 1, 2];
        const text = [MultilingualAllCode.RadarTips_ch.text10, MultilingualAllCode.RadarTips_ch.text11, MultilingualAllCode.RadarTips_ch.text12];
        this.signalNode.children.forEach((node, index) => {
            node.getComponent(cc.Sprite).spriteFrame = signalLv > index ? this.signalPics[map[signalLv - 1] + 1] : this.signalPics[0];
            this.signalLabel.node.color = this.signalLabelColors[map[signalLv - 1]];
            this.signalLabel.string = text[map[signalLv - 1]];
        })
    }

    @message(EventName.refRadarPower)
    refreshPower() {
        const currentPower = RadarManager.s_instance.getCurrentPower();
        const maxPower = GConfig.radar.maxPower;
        this.powerLabel.string = currentPower + "/" + maxPower;
    }

    @CLICKLOCK(0.5, false)
    handleAddPower() {
        const currentPower = RadarManager.s_instance.getCurrentPower();
        const maxPower = GConfig.radar.maxPower;
        if (currentPower >= maxPower) {
            ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text7);
        } else {
            WindowHelper.s_instance.openWnd("RadarPowerRecover");
        }
    }

    @CLICKLOCK(0.5, false)
    handleUpSignal() {
        const signalLv = RadarManager.s_instance.getSignalLevel();
        if (signalLv < 5) {
            WindowHelper.s_instance.openWnd("RadarSignal");
        } else {
            ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text6)
        }
    }

    openRuleWindow() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["radar"]);
    }

}