import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import NewYearTaskListItem from "../../Scripts/Components/UI/NewYear/NewYearTaskListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MissionManager, { LvMissionDataHelper, MissionState, MissionType } from "../../Scripts/DataManager/MissionManager";
import NewYearManager from "../../Scripts/DataManager/NewYearManager";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../Scripts/Helper/RuleTextHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";
import NetworkManager from "../DataManager/NetworkManager";
import DateTool from "../Utils/DateTool";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewYearWindow extends BaseWindow {
    @property(cc.Prefab) listItemPrefab: cc.Prefab = null;
    @property(cc.Node) scrollNode: cc.Node = null;
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Label) timeLab: cc.Label = null;
    @property(cc.Node) ToggleNode: cc.Node = null;
    @property(cc.Node) TigerIconNode: cc.Node = null;
    @property(cc.Prefab) KnapsackListItem: cc.Prefab = null;
    @property(cc.Node) JigsawRed: cc.Node = null;
    @property(cc.ScrollView) dayList: cc.ScrollView = null;
    @property(SkillListItem) skill: SkillListItem = null;
    private curToggle: number = 0;
    private curDay: number = 0;

    onShown(args?: any[]) {
        this.curDay = NewYearManager.s_instance.checkMissionDay() - 1;
        // if (this.curDay + 1 >= NewYearManager.s_instance.getDayLimit().dayMissionMax) {
        //     this.curDay = NewYearManager.s_instance.getDayLimit().dayMissionMax - 1
        // }
        this.initPanel();

        this.schedule(() => {
            this.updateRefTime();
        }, 1);

        this.contentNode.removeAllChildren();
        // this.dayList.scrollToPercentHorizontal(this.curDay / 6)
        if (args && args[0]) {
            if (!this.ToggleNode.children[args[0]].active) {
                return
            }
            this.curToggle = args[0];
            let toggle = this.ToggleNode.children[args[0]].getComponent(cc.Toggle);
            toggle.isChecked = true;
            this.onToggleEvent(toggle, args[0]);
            return;
        }

        this.selectDay();
    }

    selectDay() {
        this.curToggle = this.curDay + 1;
        if (!this.ToggleNode.children[this.curDay + 1]) {
            return
        }
        let toggle = this.ToggleNode.children[this.curDay + 1].getComponent(cc.Toggle);
        toggle.isChecked = true;
        this.onToggleEvent(toggle, this.curDay);
    }

    onHide() {

    }

    updateRefTime() {
        const day = NewYearManager.s_instance.checkMissionDay() - 1;
        // if (!NewYearManager.s_instance.isNeedClose()) {
        if (!NewYearManager.s_instance.isOpenActivity()) {
            Dispatcher.dispatchEvent(EventName.closeAllNewYearPanel);
            return;
        }

        if (this.curToggle <= this.curDay) {
            return;
        }

        if (day <= this.curDay) {
            return;
        }
        this.curDay = day;
        // if (day + 1 >= NewYearManager.s_instance.getDayLimit().dayMissionMax) {
        //     this.curDay = NewYearManager.s_instance.getDayLimit().dayMissionMax - 1
        // }

        this.refTime();
        this.refNewYearTaskRed();
        this.selectDay();
    }

    refTime() {
        const remainTime = NewYearManager.s_instance.getRemainTime()
        const remainEndTime = NewYearManager.s_instance.getEndTime()
        this.timeLab.string = remainTime > 0 ? "活动时间:" + DateTool.formatToDDHHMM(remainTime) : "兑换时间:" + DateTool.formatToDDHHMM(remainEndTime)
        const day = NewYearManager.s_instance.checkMissionDay() - 1;
        let normalMaterial: cc.Material = GlobalResource.getNormalMaterial();
        let greyMaterial: cc.Material = GlobalResource.getGreyMaterial();
        for (let i = 0; i < this.ToggleNode.children.length; i++) {
            if (i == 0)
                continue
            let dayItem = this.ToggleNode.children[i];
            dayItem.getChildByName("redTip").active = false;
            if (i - 1 > day) {
                dayItem.getComponent(cc.Toggle).interactable = false;
                dayItem.getChildByName("img_common_unlock").active = true;
                dayItem.getChildByName("bianlidian_off").getComponent(cc.Sprite).setMaterial(0, greyMaterial);
            } else {
                dayItem.getComponent(cc.Toggle).interactable = true;
                dayItem.getChildByName("img_common_unlock").active = false;
                dayItem.getChildByName("bianlidian_off").getComponent(cc.Sprite).setMaterial(0, normalMaterial);
            }
        }
    }

    //每天任务红点
    @message([EventName.refNewYearTaskRed])
    refNewYearTaskRed() {
        const _Missionday = NewYearManager.s_instance.checkMissionDay() - 1;
        for (let day = 0; day < this.ToggleNode.children.length; day++) {
            if (day == 0)
                continue
            let dayItem = this.ToggleNode.children[day];
            dayItem.getChildByName("redTip").active = false;
            if (day - 1 <= _Missionday) {
                let dayInfo = NewYearManager.s_instance.getMissionListByDay(day);
                for (let i = 0; i < dayInfo.length; i++) {
                    const state = LvMissionDataHelper.getState(dayInfo[i]);
                    if (state === MissionState.FINISH) {
                        dayItem.getChildByName("redTip").active = true;
                        break
                    }
                }
            }
        }
    }

    //是否可以拼图或者领取拼图奖励红点
    @message([EventName.refNewYearJigsawRed])
    refNewYearJigsawRed() {
        this.JigsawRed.active = false;
        this.JigsawRed.active = NewYearManager.s_instance.getJigsawRed();
    }


    initPanel() {
        this.refTime();
        // this.timeLab.string = "6月2日~6月9日";
        let tigerId = NewYearManager.s_instance.getTiger().id;
        let tigerIconSum = NewYearManager.s_instance.getTigerIconSum()

        this.TigerIconNode.removeAllChildren();
        const item = cc.instantiate(this.KnapsackListItem);
        item.getComponent(KnapsackListItem).init(tigerId, tigerIconSum);
        item.scale = 0.6;
        this.TigerIconNode.addChild(item);

        this.refNewYearTaskRed();
        this.refNewYearJigsawRed();

        let empId = NewYearManager.s_instance.getTiger().employeeId
        const emptbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(empId)
        const skill = emptbl.SpecialSkill[0];
        this.skill.init(skill);
    }

    @message([EventName.openPngUnlock, EventName.refNewYearMission])
    updateTigerSum() {
        let tigerId = NewYearManager.s_instance.getTiger().id;
        let tigerIconSum = NewYearManager.s_instance.getTigerIconSum()
        this.TigerIconNode.children[0].getComponent(KnapsackListItem).init(Number(tigerId), tigerIconSum);
    }

    private _initItem(dayInfo) {
        const item = cc.instantiate(this.listItemPrefab)
        item.getComponent(NewYearTaskListItem).init(dayInfo);
        this.contentNode.addChild(item)
    }

    private _initItem2(index, dayInfo) {
        if (this.contentNode.children[index]) {
            this.contentNode.children[index].getComponent(NewYearTaskListItem).init(dayInfo);
        }
    }

    private * _getItemGenerator(day) {
        let dayInfo = NewYearManager.s_instance.getMissionListByDay(day);


        if (this.contentNode.children.length == 0) {
            //任务列表
            for (let i = 0; i < dayInfo.length; i++) {
                yield this._initItem(dayInfo[i]);
            }
            return;
        }

        if (dayInfo.length < this.contentNode.children.length) {
            for (let i = 0; i < this.contentNode.children.length; i++) {
                if (i < dayInfo.length) {
                    this._initItem2(i, dayInfo[i]);
                } else {
                    this.contentNode.children[i].destroy();
                }

            }
            return;
        }

        if (dayInfo.length == this.contentNode.children.length) {
            for (let i = 0; i < dayInfo.length; i++) {
                this._initItem2(i, dayInfo[i]);
            }
            return;
        }

        if (dayInfo.length > this.contentNode.children.length) {
            for (let i = 0; i < dayInfo.length; i++) {
                if (i < this.contentNode.children.length) {
                    this._initItem2(i, dayInfo[i]);
                } else {
                    this._initItem(dayInfo[i]);
                }
            }
            return;
        }

    }

    /**
    *  实现分帧加载
    */
    async framingLoad(day) {
        await this.executePreFrame(this._getItemGenerator(day), 1);
    }

    /**
     * 分帧执行 Generator 逻辑
     *
     * @param generator 生成器
     * @param duration 持续时间（ms）
     *          每次执行 Generator 的操作时，最长可持续执行时长。
     *          假设值为8ms，那么表示1帧（总共16ms）下，分出8ms时间给此逻辑执行
     */
    private executePreFrame(generator: Generator, duration: number) {
        return new Promise<void>((resolve, reject) => {
            let gen = generator;
            // 创建执行函数
            let execute = () => {

                // 执行之前，先记录开始时间戳
                let startTime = new Date().getTime();

                // 然后一直从 Generator 中获取已经拆分好的代码段出来执行
                for (let iter = gen.next(); ; iter = gen.next()) {

                    // 判断是否已经执行完所有 Generator 的小代码段
                    // 如果是的话，那么就表示任务完成
                    if (iter == null || iter.done) {
                        resolve();
                        return;
                    }

                    // 每执行完一段小代码段，都检查一下是否
                    // 已经超过我们分配给本帧，这些小代码端的最大可执行时间
                    if (new Date().getTime() - startTime > duration) {

                        // 如果超过了，那么本帧就不在执行，开定时器，让下一帧再执行
                        this.scheduleOnce(() => {
                            execute();
                        });
                        return;
                    }
                }
            };

            // 运行执行函数
            execute();
        });
    }

    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad() {
        this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
    }

    @message([EventName.closeAllNewYearPanel])
    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.NewYear);
    }

    onJigsawGameClicked() {
        WindowHelper.s_instance.openWnd("JigsawGame");
    }

    onRuleClick() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["activity"]);
    }

    onToggleEvent(toggle: cc.Toggle, data) {
        let curData = Number(data);
        this.curToggle = curData;
        this.framingLoad(curData + 1);
        MissionManager.s_instance.updateMissionProgress(MissionType.NEWYEAR_SIGN_IN, 0, 1);
        NewYearManager.s_instance.setCurPageDay(this.curToggle + 1)
    }
}