import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import FundHelper from "../../../Scripts/DataManager/Pack/FundHelper";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import Loader from "../../../Scripts/Utils/Loader";
import CommonFundEmployee from "./CommonFundEmployee";
import CommonFundItem from "./CommonFundItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class CommonFundWindow extends BaseWindow {
    @property(cc.Node)
    BuyBtn: cc.Node = null; // 购买按钮

    @property(cc.Node)
    lockNode: cc.Node = null; // 锁

    @property(cc.Node)
    fundItemParent: cc.Node = null;

    @property(cc.Prefab)
    fundItem: cc.Prefab = null;

    @property(cc.ProgressBar)
    progress: cc.ProgressBar = null;

    @property(cc.ScrollView)
    scrollView: cc.ScrollView = null;

    @property(cc.Node)
    weekShowFundItem: cc.Node = null;

    @property(cc.Label)
    moneyLabel: cc.Label = null;

    @property(cc.Label)
    valueLabel: cc.Label = null;

    @property(cc.Label)
    diamondLabel: cc.Label = null;

    @property(cc.Label)
    remainTimeLabel: cc.Label = null;

    @property(cc.Label)
    durationTimeLabel: cc.Label = null;

    @property(cc.Sprite)
    bgSp: cc.Sprite = null;

    @property(CommonFundEmployee)
    DisplayEmployee: CommonFundEmployee = null;

    @property(cc.Node)
    closeBtn: cc.Node = null;

    // @property(cc.Sprite)
    // progressSp: cc.Sprite = null;

    // @property(cc.Sprite)
    // titleSp: cc.Sprite = null;

    private fundId: number;
    private cb_close: Function = null;
    onShown(args?: [number]) {
        if (!args) return;
        this.fundId = args[0];
        if (this.fundId === 2107) {
            this.closeBtn.x -= 80;
            this.closeBtn.y -= 40;
        }
        this.DisplayEmployee.init(this.fundId);
        const fundRewardTbls = FundHelper.s_instance.getFundRewardByFundId(this.fundId);
        const self = this;
        const getGenerator = function* () {
            for (let i = 0; i < fundRewardTbls.length; i++) {
                const node = cc.instantiate(self.fundItem);
                self.fundItemParent.addChild(node);
                node.getComponent(CommonFundItem).init(self.fundId, fundRewardTbls[i]);
                yield;
            }
        }
        this._frameLoad(getGenerator(), 1);
        const finalItem = cc.instantiate(this.fundItem);
        this.weekShowFundItem.addChild(finalItem);
        finalItem.getComponent(CommonFundItem).init(self.fundId, fundRewardTbls[fundRewardTbls.length - 1]);

        const fundConfig = FundHelper.s_instance.getFundConfigByFundId(this.fundId);
        Loader.loadLargeImgWithPromise(fundConfig.imgs[0]).then(img => this.bgSp.spriteFrame = img as any);
        // Loader.loadFundImgWithPromise(fundConfig.imgs[1]).then(img => this.progressSp.spriteFrame = img);
        // Loader.loadFundImgWithPromise(fundConfig.imgs[2]).then(img => this.titleSp.spriteFrame = img);
        const chargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(fundConfig.packageId);
        this.moneyLabel.string = chargeTbl.PriceLabel;
        this.valueLabel.string = fundConfig.valueTxt;
        const diamond = fundRewardTbls
            .map(tbl => ItemDataHelper.formatItemsFromList(tbl.rechargeItem).concat(ItemDataHelper.formatItemsFromList(tbl.freeItem)))
            .reduce((a, b) => a.concat(b), [])
            .filter(i => i.id === 1)
            .map(i => i.count)
            .reduce((a, b) => a + b, 0);
        this.diamondLabel.string = diamond.toString();
        this.setProgress();
        this.scrollView.node.on('scrolling', this.eventScrollView, this);
        this.eventScrollView();
        this.refresh();

    }

    setProgress() {
        const currentDay = FundHelper.s_instance.getCurrentDay(this.fundId);
        const totalDay = FundHelper.s_instance.getFundRewardByFundId(this.fundId).length;
        let sum = 191.5 * (totalDay - 1);
        this.progress.node.width = sum;
        this.progress.totalLength = sum;
        this.progress.progress = (currentDay - 1) / (totalDay - 1);
    }

    onHide() {
        this.scrollView.node.off("scrolling");
    }

    @message(EventName.refCommonFund)
    refresh() {
        this.remainTimeLabel.string = FundHelper.s_instance.getRemainTimeStr(this.fundId);
        this.durationTimeLabel.string = FundHelper.s_instance.getTimeStr(this.fundId);
        this.BuyBtn.active = !FundHelper.s_instance.isHasBuyFund(this.fundId);
    }

    @CLICKLOCK(1)
    handleBuy() {
        PlayerManager.s_instance.chargeDiamond(this.fundId);
    }

    eventScrollView() {
        const totalDay = FundHelper.s_instance.getFundRewardByFundId(this.fundId).length;
        if (this.scrollView.getScrollOffset().y < 192 * (totalDay - 6) + 30) {
            this.weekShowFundItem.active = true;
        } else {
            this.weekShowFundItem.active = false;
        }
    }
    setCloseCallBack(cb: Function) {
        this.cb_close = cb
    }
    onClose() {
        if (this.cb_close) {
            this.cb_close()
        } else {
            this.onCloseBtnClicked(null, 'Combine1Window')
        }
    }
}
