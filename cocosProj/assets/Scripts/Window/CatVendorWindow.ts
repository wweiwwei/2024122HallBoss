import ExchangeListItem from "../../Scripts/Components/UI/Common/ExchangeListItem";
import NewYearTaskListItem from "../../Scripts/Components/UI/NewYear/NewYearTaskListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MissionManager, { LvMissionDataHelper, MissionState, MissionType } from "../../Scripts/DataManager/MissionManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import DateTool from "../../Scripts/Utils/DateTool";
import CatVendorMandager from "../DataManager/CatVendorMandager";
import KnapsackManager from "../DataManager/KnapsackManager";
import { Item } from "../Entity/Item";
import { CatVendorAwardTbl } from "../tblDataManager/CatVendorAwardTbl";
import { CatVendorShopTbl } from "../tblDataManager/CatVendorShopTbl";
import numToString from "../Utils/numToString";
import CatVendorAward from "./CatVendor/CatVendorAward";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;
@ccclass
export default class CatVendorWindow extends BaseWindow {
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

    @property(cc.Label) timeLabel: cc.Label = null;
    @property([cc.Node]) tabList: cc.Node[] = [];
    @property(cc.Sprite) bannerSp: cc.Sprite = null;
    @property([cc.SpriteFrame]) bannerImg: cc.SpriteFrame[] = []
    @property([cc.Node]) topNode: cc.Node[] = []
    @property(cc.Label) pinkDiamondCount: cc.Label = null
    @property(cc.Label) diamondCount: cc.Label = null

    @property(cc.Node) awardNode: cc.Node = null;

    @property(cc.Label) CatVendorLabel: cc.Label = null;

    private curToggle: number = 0;//0代表第一天
    private maxToggle: number = 0;
    private compList: NewYearTaskListItem[] = [];
    private compListshop: ExchangeListItem[] = [];
    private curPage: 'task' | 'shop' | 'award' = 'task';

    // @message([EventName.UpdateCatCoin])
    updataCatCoin() {
        this.CatVendorLabel.string = numToString.s_instance.getNumString(KnapsackManager.s_instance.getGoodsById(CatVendorMandager.s_instance.getConfig().commonItemId));
    }

    onShown(args: [options?: { defaultDay?: number }] = []) {
        this.updataCatCoin()
        this.updatePage(args[0]?.defaultDay)
        this.refCountLabel()
        this.schedule(this.updateTime, 1, cc.macro.REPEAT_FOREVER)
        MissionManager.s_instance.updateMissionProgress(MissionType.EXCHANGE_TASK, 0, 1);
        let CatVendorShopTbls: CatVendorShopTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllCatVendorShopTbl());
        let TaskType = CatVendorMandager.s_instance.getCurOpenTaskType()
        this.bannerSp.spriteFrame = this.bannerImg[TaskType - 1]
        this.topNode.forEach((n, i) => n.active = TaskType - 1 === i)
        let lv = PlayerManager.s_instance.getLevel();
        let pinkDiamondCharge = CatVendorShopTbls.filter(item => {
            return item.ExchangeType === TaskType && lv >= item.LvRequire
        }).some((item) => {
            return item.ChargeId === 1
        })
        this.tabList[2].active = pinkDiamondCharge
    }
    updateTime() {
        let cfg = CatVendorMandager.s_instance.getConfig()
        if (cfg) {
            let now = GameDataManager.s_instance.getDateNow();
            if (now < cfg.TaskEndTime) {
                this.timeLabel.string = `${LanguageTool.setLabelString(MultilingualAllCode.Global.common_tip.activity_time)}:${DateTool.formatToDDHHMM(cfg.TaskEndTime - now)}`
            } else {
                this.timeLabel.string = `${LanguageTool.setLabelString(MultilingualAllCode.Global.common_tip.exchange_time)}:${DateTool.formatToDDHHMM(cfg.EndTime - now)}`
            }
        }
    }
    @message([EventName.refCatVendorTaskState])
    updatePage(defaultDay?: number) {
        console.log("this.curToggle =", this.curToggle)
        this.taskNode.active = false;
        this.shopNode.active = false;
        this.awardNode.active = false;
        if (this.curPage === 'task') {
            this.taskNode.active = true
            this.updateTask(this.curToggle)
        } else if (this.curPage === 'shop') {
            this.shopNode.active = true
            this.updateShop()
        } else if (this.curPage === "award") {
            this.awardNode.active = true;
            this.updateAward();
        }
    }

    @message(EventName.refStorage)
    refCountLabel() {
        this.updataCatCoin()
        this.pinkDiamondCount.string = `${Item.getStorage(30079)}`
        this.diamondCount.string = `${PlayerManager.s_instance.getDiamond()}`;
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
            this.curPage = "award"
        } else if (2 === Number(data)) {
            this.curPage = "shop"
        }
        this.updatePage()
    }
    updateTask(defaultDay?: number) {
        this.maxToggle = Math.min(3, CatVendorMandager.s_instance.getNowActivityDay()) - 1
        console.log("this.maxToggle =", this.maxToggle)
        this.curToggle = defaultDay //|| this.maxToggle;
        this.onToggleEvent(this.toggleList[this.curToggle], this.curToggle);
    }
    onToggleEvent(toggle: cc.Toggle, data) {
        console.log("data:", data);
        this.toggleList.forEach((comp, idx) => comp.node.getChildByName('img_common_unlock').active = !(comp.interactable = idx <= this.maxToggle))
        this.curToggle = Number(data);
        this.toggleList[this.curToggle].check()
        this.refTaskList()
        this.refTaskRed()
    }
    refTaskList() {
        console.log("this.curToggle =", this.curToggle)
        let taskList = CatVendorMandager.s_instance.getMissionListByDay(this.curToggle + 1);
        console.log("taskList:", taskList);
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
            this.compList[idx].initWithCatVendor(task)
        })
        this.refTaskRed()
    }
    refTaskRed() {
        this.toggleList.forEach((comp, idx) => {
            comp.node.getChildByName('redTip').active = false
            if (idx <= this.maxToggle) {
                let taskList = CatVendorMandager.s_instance.getMissionListByDay(idx + 1)
                comp.node.getChildByName('redTip').active = taskList.some(task => LvMissionDataHelper.getState(task) === MissionState.FINISH)
            }
        })
    }
    updateShop() {
        this.compListshop.forEach(comp => comp.node.active = false)
        let CatVendorShopTbls: CatVendorShopTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllCatVendorShopTbl());
        let TaskType = CatVendorMandager.s_instance.getCurOpenTaskType();
        let lv = PlayerManager.s_instance.getLevel();
        CatVendorShopTbls.filter(item => {
            return item.ExchangeType === TaskType && lv >= item.LvRequire
        }).forEach((tbl, idx) => {
            if (!this.compListshop[idx]) {
                let nd = cc.instantiate(this.listItemPrefabshop)
                nd.parent = this.contentNodeShop
                this.compListshop[idx] = nd.getComponent(ExchangeListItem)
            }
            this.compListshop[idx].node.active = true;
            this.compListshop[idx].init(tbl.id, this.curPage as any, "CatVendor")
        })

    }

    onHide() {

    }

    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.CatVendorWindow);
    }
    onRuleClick() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["CatVendor"]);
    }

    updateAward() {
        this.awardNode.getComponent(CatVendorAward).init();
    }
}