import EventName from "../../Config/EventName";
import GameActivity from "../../Config/GameActivity";
import BanquetManager from "../../DataManager/BanquetManager";
import GameDataManager from "../../DataManager/GameDataManager";
import KnapsackManager from "../../DataManager/KnapsackManager";
import NetworkManager from "../../DataManager/NetworkManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import PlayerManager from "../../DataManager/PlayerManager";
import { CLICKLOCK, message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import DateTool from "../../Utils/DateTool";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import WindowName from "../../Window/WindowName";
import { BanquetTeamBuyTbl } from "../../tblDataManager/BanquetTeamBuyTbl";
const { ccclass, property } = cc._decorator;
@ccclass
export default class GroupPurchasesItem extends BaseComp {
    //没有用到不用绑定
    @property(cc.Label) GPTuanNum: cc.Label = null;//团购人数
    @property(cc.Label) GPRebates: cc.Label = null;//当前返利
    @property(cc.Label) GPtips: cc.Label = null;
    @property(cc.Label) GPIconName: cc.Label = null;
    @property(cc.Label) GPTitle: cc.Label = null;
    @property(cc.Node) GPBuy: cc.Node = null;
    @property(cc.Sprite) bgSp: cc.Sprite = null;
    @property(cc.Label) GPTime: cc.Label = null;
    @property(cc.Label) GPGetCount: cc.Label = null;

    @property(cc.SpriteFrame) bgSF: cc.SpriteFrame[] = [];
    @property(cc.Sprite) GPIcon: cc.Sprite = null;
    @property(cc.Node) isHaveNode: cc.Node = null;
    @property(cc.Node) isOpenNode: cc.Node = null;
    @property(cc.Label) GPMiaoshaLabel: cc.Label = null;
    @property(cc.Sprite) GPQiangIcon: cc.Sprite = null;
    @property(cc.Label) GPQiangNum: cc.Label = null;
    @property(cc.Label) GPDiscountLabel: cc.Label = null;

    private tbl: BanquetTeamBuyTbl = null
    private isShowRemainingTime: boolean = false
    private GoodId: number = 0
    private notOpenNode: cc.Node = null//活动未开始

    start() {
        if (this.GPBuy) {
            this.notOpenNode = this.GPBuy.getChildByName("notOpen")
            this.notOpenNode.active = false
        }
    }

    init(args: { tbl: BanquetTeamBuyTbl, isShowRemainingTime: boolean }, callBack: Function = null) {
        if (this.tbl && this.tbl.id == args.tbl.id)
            return
        this.isHaveNode.opacity = 0
        this.isOpenNode.opacity = 0

        this.tbl = args.tbl
        this.isShowRemainingTime = args.isShowRemainingTime
        if (this.GPBuy)
            this.GPBuy.getComponent(cc.Button).interactable = true

        if (this.getShopChargeCount() > 0) {
            this.isHaveNode.opacity = 255
        }

        const padZero = (str: string) => {
            if (str.length === 1) {
                return '0' + str;
            } else {
                return str;
            }
        }
        let date = new Date(Date.parse(this.tbl.OpenTime))
        if (this.GPTime)
            this.GPTime.string = padZero(date.getHours().toString()) + ':' + padZero(date.getMinutes().toString())

        const items = ItemDataHelper.formatItemsFromList(this.tbl.Materiai);
        this.GoodId = items[0].id
        Loader.loadCommonById(items[0].id, (img) => {
            this.GPIcon.spriteFrame = img
        })

        if (this.tbl.ShopItemType == 0) {
            if (this.GPMiaoshaLabel) {
                this.GPMiaoshaLabel.string = "团购"
                this.GPMiaoshaLabel.node.opacity = 255
            }
            this.GPDiscountLabel.node.parent.parent.active = false
            if (this.GPTuanNum)
                this.GPTuanNum.node.parent.active = true
        }
        else {
            if (this.GPMiaoshaLabel) {
                this.GPMiaoshaLabel.string = "秒杀"
                this.GPMiaoshaLabel.node.opacity = 255
            }
            this.GPDiscountLabel.node.parent.parent.active = true
            if (this.GPTuanNum)
                this.GPTuanNum.node.parent.active = false
        }

        if (this.GPIconName) {
            let name = ""
            if (items[0].id == 0)
                name = "金币"
            else
                name = GameDataManager.s_instance.getConfigPool().getMaterialTblById(items[0].id).Name
            this.GPIconName.string = name + "x" + numToString.s_instance.getNumString(items[0].count)
        }
        if (this.GPGetCount)
            this.GPGetCount.string = "x" + numToString.s_instance.getNumString(items[0].count)
        if (this.GPTitle)
            this.GPTitle.string = this.tbl.ShopItemType == 0 ? "团购" : "限时秒杀"

        if (this.tbl.ShopItemType == 1) {
            this.GPDiscountLabel.string = this.tbl.Castoff.toString()
        }

        this.schedule(this.showRemainingTime, 1)

        if (callBack)
            callBack()

        this.showGPIcon()

        this.showHighlight()

        this.initBtn()

        this.banquetTeamBuyCoun(this.tbl.id, (data) => {
            if (data.count >= 50) {
                if (this.GPBuy)
                    this.GPBuy.getComponent(cc.Button).interactable = false
                this.isOpenNode.opacity = 255
            }
        })
    }

    initBtn() {
        /** 
 * buy按钮
* 亮
* 每次init
* 
* 置灰
* 1 当我购买后置灰
* 2 当时间过了置灰
* 3 当时间不在活动时间段 置灰
*/
        //是否在活动范围内且 是否购买过商品
        if (GameDataManager.s_instance.getPerformTime() > Date.parse(this.tbl.OpenTime)
            && GameDataManager.s_instance.getPerformTime() < Date.parse(this.tbl.EndTime)) {
            if (this.getShopChargeCount() > 0) {
                if (this.GPBuy && this.GPBuy.getComponent(cc.Button).interactable)
                    this.GPBuy.getComponent(cc.Button).interactable = false
            }
            else if (this.getShopChargeCount() == 0) {
                if (this.GPBuy && !this.GPBuy.getComponent(cc.Button).interactable)
                    this.GPBuy.getComponent(cc.Button).interactable = true
            }
        }

        //活动时间过
        if (GameDataManager.s_instance.getPerformTime() > Date.parse(this.tbl.EndTime)) {
            this.isOpenNode.opacity = 255
            if (this.notOpenNode)
                this.notOpenNode.active = false
            if (this.GPtips)
                this.GPtips.string = ''
            if (this.GPBuy)
                this.GPBuy.getComponent(cc.Button).interactable = false
            this.unschedule(this.showRemainingTime)
        }

        //未到活动时间
        if (GameDataManager.s_instance.getPerformTime() < Date.parse(this.tbl.OpenTime)) {
            if (this.notOpenNode && !this.notOpenNode.active) {
                this.notOpenNode.active = true
                if (this.GPBuy)
                    this.GPBuy.getComponent(cc.Button).interactable = false
                this.isHaveNode.opacity = 0
                this.isOpenNode.opacity = 0
                if (this.GPtips)
                    this.GPtips.string = ""
            }
        }
        else {
            if (this.notOpenNode && this.notOpenNode.active)
                this.notOpenNode.active = false
        }
    }

    @message(EventName.refBanquetGroupPurchasesItem)
    bugSuccessClassBack() {
        this.initBtn()
    }

    showHighlight() {
        if (this.bgSp) {
            if (Date.parse(this.tbl.OpenTime) < GameDataManager.s_instance.getPerformTime() &&
                Date.parse(this.tbl.EndTime) > GameDataManager.s_instance.getPerformTime()) {
                this.bgSp.spriteFrame = this.bgSF[1]
            }
            else {
                this.bgSp.spriteFrame = this.bgSF[0]
            }
        }
    }

    showGPIcon() {
        if (this.tbl.showType === 0) {
            //普通积分兑换
            Loader.loadCommonById(
                BanquetManager.s_instance.getBanquetConfig().integrationId,
                (img: cc.SpriteFrame) => {
                    this.GPQiangIcon.spriteFrame = img;
                }
            );
            this.GPQiangNum.string = `${this.tbl.Integral}`;
        } else if (this.tbl.showType === 1) {
            //钻石兑换
            Loader.loadCommonById(1, (img: cc.SpriteFrame) => {
                this.GPQiangIcon.spriteFrame = img;
            });
            this.GPQiangNum.string = `${this.tbl.diamond}`;
        } else if (this.tbl.showType === 2) {
            //粉钻兑换
            Loader.loadCommonById(30079, (img: cc.SpriteFrame) => {
                this.GPQiangIcon.spriteFrame = img;
            });
            this.GPQiangNum.string = `${this.tbl.pinkDiamond}`;
        }
    }

    getShopChargeCount() {
        return BanquetManager.s_instance.getShopChargeCount(this.tbl.id)
    }

    @CLICKLOCK(0.5)
    onBuyBtn() {
        if (GameDataManager.s_instance.getPerformTime() > Date.parse(this.tbl.EndTime))
            return

        if (this.getShopChargeCount() > 0 &&//是否购买
            GameDataManager.s_instance.getPerformTime() > Date.parse(this.tbl.EndTime))//时间超出
            return

        if (this.tbl.ShopItemType == 1)//秒杀
        {
            BanquetManager.s_instance.groupPurchasesItem(this.tbl)
        }
        else {
            BanquetManager.s_instance.groupPurchasesItem(this.tbl, () => {
                this.banquetTeamBuyCoun(this.tbl.id, (data) => {
                    console.log("banquetTeamBuyCoun 2=", data)
                    if (this.GPTuanNum)
                        this.GPTuanNum.string = "团购人数:" + data.count + ' / ' + '50'
                    if (this.GPRebates)
                        this.GPRebates.string = "当前返利:" + data.discount + "% / 50%"
                })
            }, () => {
                if (this.GPBuy)
                    this.GPBuy.getComponent(cc.Button).interactable = false
            })
        }
    }

    private remainingTime: number = 30
    /**显示剩余时间 */
    showRemainingTime(num: number) {
        this.remainingTime++
        if (this.remainingTime >= 30) {
            this.banquetTeamBuyCoun(this.tbl.id, (data) => {
                console.log("banquetTeamBuyCoun 1=", data)
                if (this.GPTuanNum)
                    this.GPTuanNum.string = "团购人数:" + data.count + ' / ' + '50'
                if (this.GPRebates)
                    this.GPRebates.string = "当前返利:" + data.discount + "% / 50%"
            })
            this.remainingTime = 0
        }

        let formatMillisecondTohhmmss = (millisecond, isShowSecond = false) => {
            const padZero = (str: string) => {
                if (str.length === 1) {
                    return '0' + str;
                } else {
                    return str;
                }
            }
            const hourStr = String(Math.floor(millisecond / DateTool.OneHour));
            const minuteStr = String(Math.floor(millisecond / DateTool.OneMinute % 60));
            const secondStr = String(Math.floor(millisecond / DateTool.OneSecond % 60));
            let str = `${padZero(hourStr) + "时"}:${padZero(minuteStr) + "分"}`;
            if (isShowSecond && Number(hourStr) == 0 && Number(minuteStr) < 10)
                str = `${padZero(minuteStr) + "分"}:${padZero(secondStr) + "秒"}`;
            return str
        }

        if (this.isShowRemainingTime
            && GameDataManager.s_instance.getPerformTime() > Date.parse(this.tbl.OpenTime)
            && GameDataManager.s_instance.getPerformTime() < Date.parse(this.tbl.EndTime)) {
            let str = this.tbl.ShopItemType == 0 ? "团购进行中：" : "秒杀倒计时："
            let time = str.concat(formatMillisecondTohhmmss(Date.parse(this.tbl.EndTime) - GameDataManager.s_instance.getPerformTime()))
            if (this.tbl.ShopItemType == 1) {
                time = str.concat(formatMillisecondTohhmmss(Date.parse(this.tbl.EndTime) - GameDataManager.s_instance.getPerformTime(), true))
            }
            if (this.GPtips)
                this.GPtips.string = time
        }


        this.initBtn()
    }

    @CLICKLOCK(0.5)
    showDetail() {
        const materialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.GoodId);
        if (materialTbl && materialTbl.Type === 1001 && !WindowHelper.s_instance.isOpen(WindowName.Congratulation)) {
            const items = ItemDataHelper.formatItemsFromList(
                materialTbl.SelectableReward
            );
            WindowHelper.s_instance.openWnd("SelectableChestWindow", null, [
                {
                    title: materialTbl.Name,
                    items: items,
                    countLimit: -1,
                    cb: (selectedIndex: number, count: number) => { },
                },
            ]);
            return;
        }

        if (this.GoodId < 10 || GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.GoodId) ||
            GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(this.GoodId) ||
            GameDataManager.s_instance.getConfigPool().getStatueItemTblById(this.GoodId)) {
            WindowHelper.s_instance.openWnd("MaterialDetail", null, [this.GoodId]);
        }
    }

    //团购购买数量
    banquetTeamBuyCoun(teamBuyId: number, callBack: Function) {
        NetworkManager.request("banquet/teamBuyCount", {
            teamBuyId: teamBuyId
        }).then((data) => {
            if (data.errCode != 0) {
                console.log("访问失败")
                return
            }
            console.log("NetworkManager banquetTeamBuyCoun 2=", data)
            if (callBack)
                callBack({
                    count: data.count,
                    discount: data.discount
                })
        });
    }

}
