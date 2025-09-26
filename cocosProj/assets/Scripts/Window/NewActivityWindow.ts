import NewActivityItem from "../../Scripts/Components/UI/Activity/NewActivityItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ActivityHelper, { ActivityType } from "../../Scripts/Helper/Activitys/ActivityHelper";
import { GlobalActivityGatherTbl } from "../../Scripts/tblDataManager/GlobalActivityGatherTbl";
import { NewActivityTbl } from "../../Scripts/tblDataManager/NewActivityTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import DateTool from "../../Scripts/Utils/DateTool";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/NewActivityWindow")
export default class NewActivityWindow extends BaseWindow {
    @property(cc.Node) pageNode: cc.Node = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Prefab) ArborDayFreeItemPrefab: cc.Prefab = null; // 展示节点

    @property(cc.Label) desLabel: cc.Label[] = [];
    @property(cc.Label) activityName: cc.Label = null;
    @property(cc.Label) treeLabel: cc.Label = null;

    @property(cc.Sprite) itemSp: cc.Sprite = null;
    @property(cc.Sprite) bannerSp: cc.Sprite = null;
    @property(sp.Skeleton) spine: sp.Skeleton = null;
    @property(cc.Label) count: cc.Label = null;
    private tbl: NewActivityTbl[] = [];
    private currentActivityConfigTbl: GlobalActivityGatherTbl = null;
    /**
     * 展示
     * @param args args[0]:打开的页面
     */
    onShown(args?: any[]) {
        this.currentActivityConfigTbl = ActivityHelper.s_instance.getActivityTblByType(ActivityType.New);
        this.showUi();
        this.showPromotion();
    }

    onHide() {

    }

    @message(EventName.NewActivityUi)
    showUi() {
        Loader.loadActivityImgWithPromise(this.currentActivityConfigTbl.BannerImg).then(img => {
            this.bannerSp.spriteFrame = img;
        })
        Loader.loadMaterialImgWithPromise(ActivityHelper.s_instance.getGatherItemTbl(ActivityType.New).Image).then(img => {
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
        this.treeLabel.string = numToString.s_instance.getNumString(KnapsackManager.s_instance.getGoodsById(ActivityHelper.s_instance.getGatherItemTbl(ActivityType.New).id));
        let condition = ActivityHelper.s_instance.getGatherCondition(ActivityType.New)
        this.count.string = `${condition.cur}/${condition.max}`
    }

    showPromotion() {
        this.scrollView.scrollToOffset(cc.v2(0, 0));
        this.activityName.string = this.currentActivityConfigTbl.ActivityGatherDes[0];
        this.desLabel[0].string = this.currentActivityConfigTbl.ActivityGatherDes[0];
        // this.desLabel[1].string = this.currentActivityConfigTbl.TimeStr[0] + "-" + this.currentActivityConfigTbl.TimeStr[1];
        this.desLabel[1].string = DateTool.formatToDDHH(ActivityHelper.s_instance.getActivityRemainTime(ActivityType.New));
        this.desLabel[2].string = this.currentActivityConfigTbl.ActivityGatherDes[1];
        const activityCode = this.currentActivityConfigTbl.ActivityCode;
        this.tbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewActivityTbl()).filter(tbl => tbl.ActivityCode === activityCode);
        this._frameLoad(this._getItemGenerator(), 1);
    }

    private * _getItemGenerator() {
        for (let i = 0; i < this.tbl.length; i++) {
            yield this._initItem(this.tbl[i]);
        }
    }

    private _initItem(tbl) {
        let _ArborDay = cc.instantiate(this.ArborDayFreeItemPrefab);
        _ArborDay.parent = this.pageNode;
        _ArborDay.getComponent(NewActivityItem).init(tbl);
    }

}