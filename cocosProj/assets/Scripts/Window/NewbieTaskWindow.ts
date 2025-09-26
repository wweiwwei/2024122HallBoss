import NewbieTaskListUtem, { NewbieTaskRewardType } from "../../Scripts/Components/UI/Mission/NewbieTaskListUtem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import NewbieTaskManager from "../../Scripts/DataManager/NewbieTaskManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { NewbieTaskAwardTbl } from "../../Scripts/tblDataManager/NewbieTaskAwardTbl";
import DateTool from "../../Scripts/Utils/DateTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Comps/Mission/NewbieTaskWindow")
export default class NewbieTaskWindow extends BaseWindow {

    @property(cc.Button) detailbtn: cc.Button = null;
    @property(cc.Button) paybtn: cc.Button = null;
    @property(cc.Node) unlock: cc.Node = null;
    @property(cc.Node) redTag: cc.Node = null;
    @property(cc.Node) timeTip: cc.Node = null;

    @property(cc.Node) ScrollViewNode: cc.Node = null;
    @property(cc.Node) ContentNode: cc.Node = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) contentClone: cc.Node = null;
    @property(cc.Node) progressbarClone: cc.Node = null;
    @property(cc.Node) LevelIconClone: cc.Node = null;

    private freeTaskMap: Map<number, cc.Node>;
    private payTaskMap: Map<number, cc.Node>;
    private progressbar: cc.Node;
    private starttime: number;
    private cb_close: Function = null;
    initOnLoad() {
        this.init();
    }
    init() {
        let tabls: NewbieTaskAwardTbl[] = NewbieTaskManager.s_instance.getNewbieTaskAwardTbls()
        this.starttime = NewbieTaskManager.s_instance.getData().Time
        this.freeTaskMap = new Map();
        this.payTaskMap = new Map();

        tabls.forEach((tb, idx) => {

            let contentNode = cc.instantiate(this.contentClone)
            contentNode.active = true;
            contentNode.parent = this.ContentNode;
            if (idx === tabls.length - 1) {
                contentNode.getChildByName("line").active = false;
            }

            let list = [NewbieTaskRewardType.free, NewbieTaskRewardType.pay]
            let xPos = 205

            for (let tp of list) {
                let item = cc.instantiate(this.itemPrefab)
                item.parent = contentNode
                item.getComponent(NewbieTaskListUtem).init(tb.id, tp, tb.ProgressDemand);
                item.x = xPos * (tp === NewbieTaskRewardType.free ? -1 : 1)
                let map = (tp === NewbieTaskRewardType.free ? this.freeTaskMap : this.payTaskMap)
                map.set(tb.id, item)
            }
        })
        let nd = new cc.Node();
        nd.width = 0;
        nd.height = 0;

        nd.parent = this.ContentNode;
        this.progressbar = cc.instantiate(this.progressbarClone)
        this.progressbar.active = true;
        this.progressbar.parent = nd;

        let height = tabls.length * this.contentClone.height;
        for (let i = 1; i <= tabls.length; i++) {
            let lv = cc.instantiate(this.LevelIconClone);
            lv.active = true;
            lv.getComponentInChildren(cc.Label).string = String(i)
            lv.y = -this.contentClone.height * (i - 0.5)
            lv.parent = this.progressbar
        }
        this.progressbar.y = height;
        this.progressbar.height = height;
        this.schedule(this.updateTime, 60, cc.macro.REPEAT_FOREVER)
        this.refNewbieTaskReward();
        this.updateTime()

        let p = this.progressbar.getComponent(cc.ProgressBar).progress;
        this.ScrollViewNode.getComponent(cc.ScrollView).scrollToPercentVertical(p);

        let tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(NewbieTaskManager.s_instance.NewbietaskChargeid)
        this.paybtn.node.getChildByName("txt").getComponent(cc.Label).string = tbl.PriceLabel
        Dispatcher.dispatchEvent(EventName.refNewbieTaskdate);
    }
    @message(EventName.refNewbieTask)
    refNewbieTaskReward() {
        let isPay = NewbieTaskManager.s_instance.isPay();
        this.paybtn.node.active = !isPay
        this.unlock.active = !isPay
        let anyFinished = NewbieTaskManager.s_instance.anyNewbieTaskFinished();
        this.redTag.active = anyFinished;

        this.refProgressBar()
        this.updateTime()
    }
    refProgressBar() {
        let tabls: NewbieTaskAwardTbl[] = NewbieTaskManager.s_instance.getNewbieTaskAwardTbls()
        if (tabls.length === 0) return;

        let progress = NewbieTaskManager.s_instance.getCurProgressPoint();
        let finishedNeed = NewbieTaskManager.s_instance.getSumProgressPoint();
        this.progressbar.getComponent(cc.ProgressBar).totalLength = this.progressbar.height - 18;
        let p = progress / finishedNeed;
        //进度条显示效果，完成第一条任务时的进度长度是其他的一半，第一条完成前，进度条显示是正常的一半，第一条之后，进度条显示长度比实际长度少半个任务
        if (p <= 1 / tabls.length) {
            p /= 2;
        } else {
            p -= 1 / (tabls.length * 2)
        }
        this.progressbar.getComponent(cc.ProgressBar).progress = p;
    }
    onShown(args?: any[]) {
        let p = this.progressbar.getComponent(cc.ProgressBar).progress;
        this.ScrollViewNode.getComponent(cc.ScrollView).scrollToPercentVertical(1 - p);
    }
    @CLICKLOCK(0.5)
    onShowDetailBtnclick(e: cc.Event) {
        let oldPos = e.target.position;
        cc.tween(e.target)
            .by(0.05, { position: cc.v2(10, -10) })
            .delay(0.05)
            .to(0.05, { position: oldPos })
            .call(() => {
                WindowHelper.s_instance.openWnd("NewbieTaskDetailWindow");
            })
            .start()
    }
    onPayBtnclick() {
        NewbieTaskManager.s_instance.newbieTaskAwardPurchase()
    }

    onHide() {

    }
    start() {

    }
    onDestroy(): void {
        super.onDestroy();
        this.unschedule(this.updateTime)
    }
    updateTime() {


        if (NewbieTaskManager.s_instance.isPay()) {
            this.timeTip.getComponent(cc.Label).string = MultilingualAllCode.NewbieTaskWindow.text1;
        }
        else {
            let deadLine = this.starttime + 7 * 24 * 60 * 60 * 1000;
            let now = GameDataManager.s_instance.getDateNow();
            if (deadLine > now) {
                let str = DateTool.getBannerTimeLabel(deadLine - now)
                this.timeTip.getComponent(cc.Label).string = `${MultilingualAllCode.EmailListItem.text1} ??value1==${str}`;
            } else {
                this.timeTip.getComponent(cc.Label).string = MultilingualAllCode.NewbieTaskWindow.text2;
            }
        }
    }
    setCloseCallBack(cb: Function) {
        this.cb_close = cb
    }
    onClose() {
        if (this.cb_close) {
            this.cb_close()
        } else {
            this.onCloseBtnClicked(null, 'NewbieTaskWindow')
        }
    }
}
