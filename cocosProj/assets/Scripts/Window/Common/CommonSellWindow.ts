import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { Item } from "../../../Scripts/Entity/Item";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import Loader from "../../../Scripts/Utils/Loader";
import numToString from "../../../Scripts/Utils/numToString";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

export type CommonSellWindowData = {
    /** 标题文本 */
    title: string,
    /** 出售的物品，count应该是可出售的最大数量 */
    item: Item,
    /** 单个道具售出价格 */
    price: Item,
    price2: Item,
}

@ccclass
export default class CommonSellWindow extends BaseWindow {

    @property(cc.Label) titleLabel: cc.Label = null
    @property(cc.Node) itemContainer: cc.Node = null
    @property(cc.Prefab) itemPrefab: cc.Prefab = null
    @property(cc.Label) countLabel: cc.Label = null
    @property(cc.Sprite) priceSp: cc.Sprite = null
    @property(cc.Label) priceLabel: cc.Label = null

    @property(cc.Sprite) priceSp2: cc.Sprite = null
    @property(cc.Label) priceLabel2: cc.Label = null
    @property(cc.Button) subBtn: cc.Button = null;
    @property(cc.Button) addBtn: cc.Button = null;
    private isSub: boolean = false;
    private isAdd: boolean = false;
    private buyNum: number = 0;
    private maxNum: number = 1;
    private minNum: number = 0;

    private data: CommonSellWindowData

    onShown(args?: [CommonSellWindowData]) {
        this.data = args[0]
        this.titleLabel.string = this.data.title;
        this.maxNum = this.data.item.count;
        this.buyNum = this.data.item.count;
        const item = cc.instantiate(this.itemPrefab)
        item.getComponent(KnapsackListItem).init(this.data.item.id, this.data.item.count)
        item.getComponent(KnapsackListItem).hideCount()
        item.getComponent(cc.Button).enabled = false
        this.itemContainer.addChild(item)
        Loader.loadCommonImgWithPromise(this.data.price.id).then(img => this.priceSp.spriteFrame = img)
        if (this.data.price2)
            Loader.loadCommonImgWithPromise(this.data.price2.id).then(img => this.priceSp2.spriteFrame = img)
        else {
            this.priceSp2.node.active = false
        }
        this.registerBtnTouchEvent()
        this.showTimesText()
    }

    onHide() {

    }

    //注册长按加减按钮,加速变化数值
    registerBtnTouchEvent() {
        //减
        let subInterval: any = null;
        this.subBtn.node.on(
            cc.Node.EventType.TOUCH_START,
            () => {
                this.isSub = true;
                let i = 0; //变量i
                subInterval = setInterval(() => {
                    //setInterval可一直执行内部函数
                    if (i > 1) {
                        this.onSubBtnClicked();
                    }
                    i++; //若过一秒，执行一次i++
                }, 100);
                if (i == 0) {
                    //i=0时证明无长按事件为单击事件
                    this.onSubBtnClicked();
                }
            },
            this
        );

        this.subBtn.node.on(
            cc.Node.EventType.TOUCH_END,
            () => {
                this.isSub = false;
                if (subInterval) {
                    clearInterval(subInterval);
                }
            },
            this
        );

        //加
        let addInterval: any = null;
        this.addBtn.node.on(
            cc.Node.EventType.TOUCH_START,
            () => {
                this.isAdd = true;
                let i = 0; //变量i
                addInterval = setInterval(() => {
                    //setInterval可一直执行内部函数
                    if (i > 1) {
                        this.onAddBtnClicked();
                    }
                    i++; //若过一秒，执行一次i++
                }, 100);
                if (i == 0) {
                    //i=0时证明无长按事件为单击事件
                    this.onAddBtnClicked();
                }
            },
            this
        );

        this.addBtn.node.on(
            cc.Node.EventType.TOUCH_END,
            () => {
                this.isAdd = false;
                if (addInterval) {
                    clearInterval(addInterval);
                }
            },
            this
        );
    }

    onAddBtnClicked() {
        this.buyNum += 1;
        if (this.buyNum > this.maxNum) {
            this.buyNum = this.maxNum;
            ToastHelper.showTip(MultilingualAllCode.Global.toasttip.maxcounttip);
            this.showTimesText();
            return;
        }
        this.showTimesText();
    }

    onSubBtnClicked() {
        this.buyNum -= 1;
        if (this.buyNum <= 0) {
            this.buyNum = this.minNum;
            ToastHelper.showTip(MultilingualAllCode.Global.toasttip.mincounttip);
            this.showTimesText();
            return;
        }
        this.showTimesText();
    }

    showTimesText() {
        this.countLabel.string = this.buyNum.toString();
        // if (this.data.price.id === 0) {
        //     this.priceLabel.string = (this.buyNum * this.data.price.count).toString()
        // } else {
        this.priceLabel.string = numToString.s_instance.getNumString(this.buyNum * this.data.price.count)
        // }

        if (this.data.price2) {
            // if (this.data.price2.id === 0) {
            //     this.priceLabel2.string = (this.buyNum * this.data.price2.count).toString()
            // } else {
            this.priceLabel2.string = numToString.s_instance.getNumString(this.buyNum * this.data.price2.count)
            // }
        }
        else {
            this.priceLabel2.node.active = false
        }


    }

    @CLICKLOCK(0.5)
    onBuyBtnClicked() {
        if (this.isSub) return
        if (this.isAdd) return
        if (this.buyNum <= 0) return
        if (Item.subItem([{ id: this.data.item.id, count: this.buyNum }])) {
            const reward = [Item.mul(this.data.price, this.buyNum), Item.mul(this.data.price2, this.buyNum)]
            WindowHelper.s_instance.closeWnd(WindowName.CommonSellWindow, () => {
                WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward }])
            })
        }
    }


}
