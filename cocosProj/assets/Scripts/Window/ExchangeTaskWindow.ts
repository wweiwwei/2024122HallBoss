import ExchangeListItem from "../../Scripts/Components/UI/Common/ExchangeListItem";
import NewYearTaskListItem from "../../Scripts/Components/UI/NewYear/NewYearTaskListItem";
import EventName from "../../Scripts/Config/EventName";
import ExchangeTaskManager from "../../Scripts/DataManager/ExchangeTaskManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import MissionManager, { LvMissionDataHelper, MissionState, MissionType } from "../../Scripts/DataManager/MissionManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../Scripts/Helper/RuleTextHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { ExchangeShopTbl } from "../../Scripts/tblDataManager/ExchangeShopTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import DateTool from "../../Scripts/Utils/DateTool";
import Loader from "../../Scripts/Utils/Loader";
import GameDef from "../Config/GameDef";
import { Item } from "../Entity/Item";
import numToString from "../Utils/numToString";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;
@ccclass
export default class ExchangeTaskWindow extends BaseWindow {
    @property(cc.Prefab) listItemPrefab: cc.Prefab = null;
    @property(cc.ScrollView) scrollViewTask: cc.ScrollView = null;
    @property(cc.Node) contentNodeTask: cc.Node = null;
    @property(cc.Prefab) listItemPrefabshop: cc.Prefab = null;
    @property(cc.ScrollView) scrollViewShop: cc.ScrollView = null;
    @property(cc.Node) contentNodeShop: cc.Node = null;
    @property(cc.Label) timeLab: cc.Label = null;
    @property(cc.Toggle) toggleList: cc.Toggle[] = [];
    @property(cc.Node) taskNode: cc.Node = null;
    @property(cc.Node) shopNode: cc.Node = null;

    @property(cc.Label) countLab: cc.Label = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Label) timeLabel: cc.Label = null;
    @property([cc.Node]) tabList: cc.Node[] = [];
    @property(cc.Sprite) bannerSp: cc.Sprite = null;
    @property([cc.SpriteFrame]) bannerImg: cc.SpriteFrame[] = []
    @property([cc.Node]) topNode: cc.Node[] = []
    @property(cc.Label) pinkDiamondCount: cc.Label = null
    @property(cc.Label) diamondCount: cc.Label = null

    private curToggle: number = 0;//0代表第一天
    private maxToggle: number = 0;
    private compList: NewYearTaskListItem[] = [];
    private compListshop: ExchangeListItem[] = [];
    private curPage: 'task' | 'shop' | 'charge' = 'task';
    onShown(args: [options?: { defaultDay?: number }] = []) {
        this.updatePage(args[0]?.defaultDay)
        this.refCountLabel()
        this.schedule(this.updateTime, 1, cc.macro.REPEAT_FOREVER)
        MissionManager.s_instance.updateMissionProgress(MissionType.EXCHANGE_TASK, 0, 1);
        let ExchangeShopTbls: ExchangeShopTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllExchangeShopTbl());
        let TaskType = ExchangeTaskManager.s_instance.getCurOpenTaskType()
        this.bannerSp.spriteFrame = this.bannerImg[TaskType - 1]
        this.topNode.forEach((n, i) => n.active = TaskType - 1 === i)
        let lv = PlayerManager.s_instance.getLevel();
        let pinkDiamondCharge = ExchangeShopTbls.filter(item => {
            return item.ExchangeType === TaskType && lv >= item.LvRequire
        }).some((item) => {
            return item.ChargeId === 1
        })
        this.tabList[2].active = pinkDiamondCharge
    }
    updateTime() {
        let cfg = ExchangeTaskManager.s_instance.getConfig()
        if (cfg) {
            let now = GameDataManager.s_instance.getDateNow();
            if (now < cfg.TaskEndTime) {
                this.timeLabel.string = `${LanguageTool.setLabelString(MultilingualAllCode.Global.common_tip.activity_time)}:${DateTool.formatToDDHHMM(cfg.TaskEndTime - now)}`
            } else {
                this.timeLabel.string = `${LanguageTool.setLabelString(MultilingualAllCode.Global.common_tip.exchange_time)}:${DateTool.formatToDDHHMM(cfg.EndTime - now)}`
            }
        }
    }
    @message([EventName.refExchangeTaskState])
    updatePage(defaultDay?: number) {
        this.taskNode.active = false
        this.shopNode.active = false
        if (this.curPage === 'task') {
            this.taskNode.active = true
            this.updateTask(this.curToggle)
        } else if (this.curPage === 'shop' || this.curPage === "charge") {
            this.shopNode.active = true
            this.updateShop()
        }

        Loader.loadCommonById(
            ExchangeTaskManager.s_instance.getConfig().commonItemId,
            (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            }
        );
    }

    @message(EventName.refStorage)
    refCountLabel() {
        this.countLab.string = numToString.s_instance.getNumString(KnapsackManager.s_instance.getGoodsById(ExchangeTaskManager.s_instance.getConfig().commonItemId))
        this.pinkDiamondCount.string = Item.getStorage(30079).toString()
        this.diamondCount.string = PlayerManager.s_instance.getDiamond().toString();
    }

    openPinkDiamond() {
        WindowHelper.s_instance.openWnd("ChargeOrigin", null, [{ shopType: "normal", defaultPage: 2 }])
    }

    openDiamond() {
        WindowHelper.s_instance.openWnd("ChargeOrigin", null, [{ shopType: "normal", defaultPage: 0 }])
    }

    onPageToggleEvent(toggle: cc.Toggle, data) {
        if (0 === Number(data)) {
            this.curPage = "task"
        } else if (1 === Number(data)) {
            this.curPage = "shop"
        } else if (2 === Number(data)) {
            this.curPage = "charge"
        }
        this.updatePage()
    }
    updateTask(defaultDay?: number) {
        this.maxToggle = Math.min(3, ExchangeTaskManager.s_instance.getNowActivityDay()) - 1
        this.curToggle = defaultDay //|| this.maxToggle;
        this.onToggleEvent(this.toggleList[this.curToggle], this.curToggle);
    }
    onToggleEvent(toggle: cc.Toggle, data) {
        this.toggleList.forEach((comp, idx) => comp.node.getChildByName('img_common_unlock').active = !(comp.interactable = idx <= this.maxToggle))
        this.curToggle = Number(data);
        this.toggleList[this.curToggle].check()
        this.refTaskList()
        this.refTaskRed()
    }
    refTaskList() {
        let taskList = ExchangeTaskManager.s_instance.getMissionListByDay(this.curToggle + 1)
        this.compList.forEach(comp => comp.node.active = false)
        taskList.forEach((task, idx) => {
            if (idx == 0) {
                task.progress = 1
            }
            if (!this.compList[idx]) {
                    let nd = cc.instantiate(this.listItemPrefab)
                    nd.parent = this.contentNodeTask
                    this.compList[idx] = nd.getComponent(NewYearTaskListItem)
                }
            this.compList[idx].node.active = true;
            this.compList[idx].initWithExchange(task)
        })
        this.refTaskRed()
    }
    refTaskRed() {
        this.toggleList.forEach((comp, idx) => {
            comp.node.getChildByName('redTip').active = false
            if (idx <= this.maxToggle) {
                let taskList = ExchangeTaskManager.s_instance.getMissionListByDay(idx + 1)
                comp.node.getChildByName('redTip').active = taskList.some(task => LvMissionDataHelper.getState(task) === MissionState.FINISH)
            }
        })
    }
    updateShop() {
        this.compListshop.forEach(comp => comp.node.active = false)
        let ExchangeShopTbls: ExchangeShopTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllExchangeShopTbl());
        let TaskType = ExchangeTaskManager.s_instance.getCurOpenTaskType()
        let lv = PlayerManager.s_instance.getLevel();
        ExchangeShopTbls.filter(item => {
            return item.ExchangeType === TaskType && lv >= item.LvRequire
        }).filter((item) => {
            if (this.curPage === 'charge') {
                return item.ChargeId === 1
            } else if (this.curPage === "shop") {
                return isNaN(item.ChargeId)
            }
        }).forEach((tbl, idx) => {
            if (!this.compListshop[idx]) {
                let nd = cc.instantiate(this.listItemPrefabshop)
                nd.parent = this.contentNodeShop
                this.compListshop[idx] = nd.getComponent(ExchangeListItem)
            }
            this.compListshop[idx].node.active = true;
            this.compListshop[idx].init(tbl.id, this.curPage as any)
        })

    }

    onHide() {
    }
    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.ExchangeTaskWindow);
    }
    onRuleClick() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["ExchangeTask"]);
    }
}