import ArborDayItem from "../../Scripts/Components/UI/Activity/ArborDayItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ActivityHelper, { ActivityType } from "../../Scripts/Helper/Activitys/ActivityHelper";
import { ActivityGatherTbl } from "../../Scripts/tblDataManager/ActivityGatherTbl";
import { ChargeTbl } from "../../Scripts/tblDataManager/ChargeTbl";
import { GlobalActivityGatherTbl } from "../../Scripts/tblDataManager/GlobalActivityGatherTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";
import AthleticsTaskHelper from "../DataManager/Radar/AthleticsTaskHelper";
import MakeTaskHelper from "../DataManager/Radar/MakeTaskHelper";
import RadarTaskHelper from "../DataManager/Radar/RadarTaskHelper";
import { MaterialTbl } from "../tblDataManager/MaterialTbl";
import DateTool from "../Utils/DateTool";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ArborDayWindow")
export default class ArborDayWindow extends BaseWindow {
    @property(cc.Node) pageNode: cc.Node = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.ToggleContainer) ToggleContainer: cc.ToggleContainer = null;
    // @property(cc.SpriteFrame) titleSf: cc.SpriteFrame[] = [];
    @property(cc.Node) titleNode: cc.Node = null;
    @property(cc.Prefab) ArborDayItemPrefab: cc.Prefab = null; // 展示节点

    @property(cc.Label) desLabel: cc.Label[] = [];
    @property(cc.Label) treeLabel: cc.Label = null;

    @property(cc.Sprite) itemSp: cc.Sprite = null;
    @property(sp.Skeleton) spine: sp.Skeleton = null;

    @property(cc.Label) activityName: cc.Label = null;
    @property(cc.Label) count: cc.Label = null;

    private nowPage: number = 0;
    private tbl: ActivityGatherTbl[] | ChargeTbl[] = [];
    private currentActivityConfigTbl: GlobalActivityGatherTbl = null;
    /**
     * 展示
     * @param args args[0]:打开的页面
     */
    onShown(args?: any[]) {
        this.currentActivityConfigTbl = this.getS_instance().getActivityTblByType()
        Loader.loadActivityImgWithPromise(this.currentActivityConfigTbl.BannerImg).then(img => {
            this.titleNode.getComponent(cc.Sprite).spriteFrame = img;
        })
        Loader.loadMaterialImgWithPromise(this.getS_instance().getGatherItemTbl().Image).then(img => {
            // Loader.loadMaterialImgWithPromise(RadarTaskHelper.s_instance.getGatherItemTbl().Image).then(img => {
            this.itemSp.spriteFrame = img;
        })
        const employeeId = this.currentActivityConfigTbl.Employee;
        if (employeeId) {
            const employeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(employeeId);
            Loader.loadEmployeeSpine(employeeTbl.Img, (img: sp.SkeletonData) => {
                this.spine.skeletonData = img;
                this.spine.animation = "idle_s";
            })
        } else {
            this.spine.node.active = false;
        }
        this.nowPage = args[0];
        this.ToggleContainer.node.children.forEach(element => {
            element.getComponent(cc.Toggle).isChecked = false;
        });
        this.ToggleContainer.node.children[this.nowPage].getComponent(cc.Toggle).isChecked = true;
        this.onToggleEvent(null, this.nowPage);
        this.showUi();
    }

    onHide() {

    }

    getS_instance() {
        if (AthleticsTaskHelper.s_instance.isOpenActivity()) {
            return AthleticsTaskHelper.s_instance
        }
        else if (RadarTaskHelper.s_instance.isOpenActivity()) {
            return RadarTaskHelper.s_instance
        }
        else if (MakeTaskHelper.s_instance.isOpenActivity()) {
            return MakeTaskHelper.s_instance
        }
    }

    @message(EventName.ArborDayUi)
    showUi() {
        this.treeLabel.string = numToString.s_instance.getNumString(KnapsackManager.s_instance.getGoodsById(this.getS_instance().getGatherItemTbl().id));
        let condition = this.getS_instance().getGatherCondition()
        this.count.string = `${condition.cur}/${condition.max}`
    }

    onToggleEvent(e?, c?) {
        console.log("toggleEvent:", c);
        this.nowPage = Number(c);
        this.pageNode.removeAllChildren();
        if (this.nowPage == 0) {
            this.showPromotion();
        } else if (this.nowPage == 1) {
            this.showShop();
        }
    }

    showPromotion() {
        this.scrollView.scrollToOffset(cc.v2(0, 0));
        this.activityName.string = this.currentActivityConfigTbl.ActivityGatherDes[0];
        this.desLabel[0].string = this.currentActivityConfigTbl.ActivityGatherDes[0];
        let cfg = this.getS_instance().getConfig()
        this.desLabel[1].string = DateTool.format(cfg.StartTime) + "-" + DateTool.format(cfg.TaskEndTime)

        if (!this.getS_instance().isOpenTask()) {
            this.desLabel[2].string = this.currentActivityConfigTbl.ActivityGatherDes[4];
            this.desLabel[3].string = 'gkey_6191'
            this.desLabel[1].string = DateTool.format(cfg.EndTime) + "-" + DateTool.format(cfg.EndTime)
        }
        else {
            this.desLabel[2].string = this.currentActivityConfigTbl.ActivityGatherDes[1];
            this.desLabel[3].string = 'gkey_3915'
        }

        const activityCode = this.currentActivityConfigTbl.ActivityCode;
        this.tbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllActivityGatherTbl()).filter(tbl => tbl.ActivityCode === activityCode);
        // console.log(this.tbl);
        if (!this.getS_instance().isOpenTask()) {
            this.tbl.shift()
        }
        this._frameLoad(this._getItemGenerator(), 1);
    }

    showShop() {
        this.tbl = this.currentActivityConfigTbl.pakageIds.map(id => GameDataManager.s_instance.getConfigPool().getChargeTblById(id));
        this.scrollView.scrollToOffset(cc.v2(0, 0));
        this.desLabel[0].string = this.currentActivityConfigTbl.ActivityGatherDes[2];
        let cfg = this.getS_instance().getConfig()
        this.desLabel[1].string = DateTool.format(cfg.StartTime) + "-" + DateTool.format(cfg.TaskEndTime)
        if (!this.getS_instance().isOpenTask()) {
            this.desLabel[2].string = this.currentActivityConfigTbl.ActivityGatherDes[4];
            this.desLabel[3].string = 'gkey_6191'
            this.desLabel[1].string = DateTool.format(cfg.EndTime) + "-" + DateTool.format(cfg.EndTime)
        }
        else {
            this.desLabel[2].string = this.currentActivityConfigTbl.ActivityGatherDes[3];
            this.desLabel[3].string = 'gkey_3915'
        }

        this._frameLoad(this._getItemGenerator(), 1);
    }

    private *_getItemGenerator() {
        for (let i = 0; i < this.tbl.length; i++) {
            yield this._initItem(this.tbl[i]);
        }
    }

    private _initItem(tbl) {
        let _ArborDay = cc.instantiate(this.ArborDayItemPrefab);
        _ArborDay.parent = this.pageNode;
        _ArborDay.getComponent(ArborDayItem).init(tbl);
    }

}