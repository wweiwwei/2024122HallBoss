import WindowName from "../../Window/WindowName";
import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import PlatformConfig from "../../Config/PlatformConfig";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import { BaseMgr } from "../../Framework/Manager/BaseManager";
import Secure from "../../Framework/Secure/Secure";
import DataHelper from "../../Helper/DataHelper";
import ReShopHelper from "../../Helper/ReShopHelper";
import ToastHelper from "../../Helper/ToastHelper";
import TodoList, { TodoKeys } from "../../Helper/TodoList";
import WindowHelper from "../../Helper/WindowHelper";
import MainUI from "../../Scenes/MainUI";
import { ChargeTbl } from "../../tblDataManager/ChargeTbl";
import { FundRewardTbl } from "../../tblDataManager/FundRewardTbl";
import { LevelPackageTbl } from "../../tblDataManager/LevelPackageTbl";
import { NewPlayerPackageTbl } from "../../tblDataManager/NewPlayerPackageTbl";
import { NewPlayerRisePackageTbl } from "../../tblDataManager/NewPlayerRisePackageTbl";
import { ReShopTbl } from "../../tblDataManager/ReShopTbl";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool, { GameDate } from "../../Utils/DateTool";
import EmailManager, { LocalEmail } from "../EmailManager";
import EmployeeManager from "../EmployeeManager";
import GameDataManager from "../GameDataManager";
import MissionManager, { MissionType } from "../MissionManager";
import NetworkManager from "../NetworkManager";
import NewbieTaskManager from "../NewbieTaskManager";
import { ItemData, ItemDataHelper } from "../NewBossOrderManager";
import NewPlayerSevenDayManager from "../NewPlayerSevenDayManager";
import PlayerManager from "../PlayerManager";
import PropertyManager from "../PropertyManager";
import SDKManager from "../SDKManager";
import WarOrderManager from "../WarOrderManager";
import FundHelper from "./FundHelper";
import GameActivityHelper from "./GameActivityHelper";
import PackManager from "./PackManager";
import ExchangeTaskManager from "../ExchangeTaskManager";
import ManorManager from "../ManorManager";
import { Item } from "../../Entity/Item";
import GetRewardHelper from "../../Helper/GetRewardHelper";
import { NewBagGiftTbl } from "../../tblDataManager/NewBagGiftTbl";
import { DayBagGiftTbl } from "../../tblDataManager/DayBagGiftTbl";
import NewYearWindow from "../../Window/NewYearWindow";
import { NewPackageTbl } from "../../tblDataManager/NewPackageTbl";

export default class ChargeManager extends BaseMgr {
    private static _instance: ChargeManager;

    public static get s_instance(): ChargeManager {
        if (!ChargeManager._instance) {
            ChargeManager._instance = new ChargeManager();
        }
        return ChargeManager._instance;
    }
    protected id: string = "Charge";
    protected localDataKey = GameDef.ChargeData;
    private data: ChargeData;

    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }

    initData() {
        if (!this.data) {
            this.data = new ChargeData();
        }
        if (!this.data.dailyBundle) this.data.dailyBundle = [];
        if (!this.data.dayStamps) this.data.dayStamps = 0;
        if (!this.data.sevendayCurRecv) this.data.sevendayCurRecv = [];
        if (!this.data.sevendayStamps) this.data.sevendayStamps = 0;
        if (!this.data.curDay) this.data.curDay = 0;
        if (!this.data.hasBuyNewPlayerPackage) {
            this.data.hasBuyNewPlayerPackage = [];
            if (this.data.fundDatas[2097] && this.data.fundDatas[2097].hasBuy) {
                this.data.hasBuyNewPlayerPackage.push(2097);
            }
            if (PackManager.s_instance.hasBuyNurse()) {
                this.data.hasBuyNewPlayerPackage.push(2019);
            }
            if (ReShopHelper.s_instance.hasBuyPack(2069)) {
                this.data.hasBuyNewPlayerPackage.push(2069);
            }
            if (ReShopHelper.s_instance.hasBuyPack(2090)) {
                this.data.hasBuyNewPlayerPackage.push(2090);
            }
        }
        if (!this.data.hasBuyNewPlayerPackageObj) {
            this.data.hasBuyNewPlayerPackageObj = {}
        }
        if (!this.data.levelPackage) this.data.levelPackage = {};
        if (!this.data.hasGetOrderId) this.data.hasGetOrderId = [];
        if (!this.data.pinkDiamondBuy) this.data.pinkDiamondBuy = [];
        if (!this.data.pinkDiamondBuyStamp) this.data.pinkDiamondBuyStamp = [];
        if (!this.data.dayBagGiftPurchaseRecord) this.data.dayBagGiftPurchaseRecord = {};
        this.checkLevelPackageUnlock();
        this.checkNewPlayerRisePackageUnlock();
    }

    getData() {
        return this.data;
    }
    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }

    getNewPlayerPackageCompensateEmail(): LocalEmail[] {
        if (this.data.newPlayerChangeCompensateHasGet) {
            return [];
        }
        let rewardList: number[] = [];
        if (this.data.fundDatas[2097] && this.data.fundDatas[2097].hasBuy) {
            const tbls: FundRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFundRewardTbl());
            const toadTbl = tbls.filter(tbl => tbl.fundCode === 2);
            const hasGet = this.data.fundDatas[2097].rechargeGet;
            const hasNotGet = toadTbl.filter(tbl => !hasGet.includes(tbl.day));
            hasNotGet.forEach(tbl => rewardList = rewardList.concat(tbl.rechargeItem));
        }
        const reshopData = PropertyManager.s_instance.get("ReshopInfo");
        const reshopTbls: ReShopTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllReShopTbl());
        if (reshopData[2069]) {
            const snowmanTbl = reshopTbls.filter(tbl => tbl.Package === 2069);
            const d = reshopData[2069];
            const hasGet = d.hasGet;
            const hasNotGet = snowmanTbl.filter(tbl => !hasGet.includes(tbl.Day));
            hasNotGet.forEach(tbl => rewardList = rewardList.concat(tbl.Items));
        }
        if (reshopData[2090]) {
            const wukongTbl = reshopTbls.filter(tbl => tbl.Package === 2090);
            const d = reshopData[2090];
            const hasGet = d.hasGet;
            const hasNotGet = wukongTbl.filter(tbl => !hasGet.includes(tbl.Day));
            hasNotGet.forEach(tbl => rewardList = rewardList.concat(tbl.Items));
        }
        if (rewardList.length === 0) {
            this.data.newPlayerChangeCompensateHasGet = true;
            return [];
        }
        return [{
            id: EmailManager.s_instance.generateLocalEmailId(),
            coin: 0,
            diamond: 0,
            title: "迎新礼包调整奖励补发",
            desc: "因原迎新礼包功能调整，通过邮件补发未领取奖励",
            other: rewardList.join("|"),
            localEmailType: "newPlayerPackageCompensate",
            isGet: false,
            validity_time: 1703952000000,
            userid: Number(GameDataManager.s_instance.getUserId()),
            isLocal: true,
        }];
    }

    obtainNewPlayerPackageCompensate() {
        this.data.newPlayerChangeCompensateHasGet = true;
    }

    // // 第一次同步订单数据，获取到的数据列表将作为
    // fixOrderHasGet() {
    //     if (this.data.hasGetOrderList) return;
    //     let count = 0;
    //     const succ = (e) => {
    //         console.log("playerOrder/getOrderList", e);
    //         if (e.data.errCode === 0) {
    //             const data = e.data.data;
    //             const dec = Secure.AESDecrypt(data);
    //             const list: {
    //                 orderId: string,
    //                 itemId: number,
    //                 time: number,
    //             }[] = JSON.parse(dec);
    //             console.log(list);
    //             if (!this.data.hasGetOrderList) {
    //                 this.data.hasGetOrderList = list.map(o => o.orderId);
    //             }
    //         }
    //     };
    //     const fail = () => {
    //         count++;
    //         if (count < 3) {
    //             if (!this.data.hasGetOrderList) {
    //                 NetworkManager.post("playerOrder/getOrderList", {}, succ, fail);
    //             }
    //         }
    //     };
    //     if (!this.data.hasGetOrderList) {
    //         NetworkManager.post("playerOrder/getOrderList", {}, succ, fail);
    //     }

    // }

    // // 订单确认
    // checkOrder() {
    //     if (!this.data.hasGetOrderList) {
    //         WindowHelper.s_instance.openWnd("Message", null, [`数据错误，请加官方群${SDKManager.s_instance.getChannel().qq}联系管理员进行处理`])
    //         return;
    //     }
    //     NetworkManager.post("playerOrder/getOrderList", {}, (e) => {
    //         if (e.data.errCode === 0) {
    //             const data = e.data.data;
    //             const dec = Secure.AESDecrypt(data);
    //             const list: {
    //                 orderId: string,
    //                 itemId: number,
    //                 time: number,
    //             }[] = JSON.parse(dec);
    //             console.log(list);
    //             const needGetReward = list.filter(o => !this.data.hasGetOrderList.includes(o.orderId));
    //             this.data.hasGetOrderList = list.map(o => o.orderId);
    //             needGetReward.forEach(o => {
    //                 TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
    //                     const tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(o.itemId);
    //                     if (tbl) {
    //                         this._charge(tbl);
    //                     }
    //                 })
    //             })
    //             TodoList.s_instance.Next(TodoKeys.CHARGE);
    //         }
    //     });
    // }

    chargeBySku(sku: string) {
        const AllChargeTbl: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
        const ChargeTbl = AllChargeTbl.filter(tbl => tbl.sku === sku)[0];
        this._charge(ChargeTbl);
    }

    private _charge(ChargeTbl: ChargeTbl) {
        GameActivityHelper.s_instance.refreshInfo(() => {
            // 打点
            const orderCount = GameActivityHelper.s_instance.getOrderCount();
            const totalPay = GameActivityHelper.s_instance.getPlayerMoney();
            if (PropertyManager.s_instance.get("dailyLogin").day === 1) {
                const reported = PropertyManager.s_instance.get("keyActionReport");
                if (totalPay > 30 && !reported["FirstDayPay30"]) {
                    reported["FirstDayPay30"] = 1;
                    if (PlatformConfig.minichannel == "YiMei" && HandsomeMiniGameSDK.channelSDK)
                        HandsomeMiniGameSDK.channelSDK.AttributionReport("25", { action: "FirstDayPay30" })
                }
                if (orderCount >= 3 && !reported["FirstDayPay3Times"]) {
                    reported["FirstDayPay3Times"] = 1;
                    if (PlatformConfig.minichannel == "YiMei" && HandsomeMiniGameSDK.channelSDK)
                        HandsomeMiniGameSDK.channelSDK.AttributionReport("25", { action: "FirstDayPay3Times" })
                }
            }
            if (PlatformConfig.minichannel == "YiMei" && HandsomeMiniGameSDK.channelSDK) {
                HandsomeMiniGameSDK.channelSDK.AttributionReport("25", { action: "Pay", amount: ChargeTbl.Price * 0.01, times: orderCount });
            }

        });
        // if (!PlayerManager.s_instance.get("isRecharge")) {
        //     // 充值过了
        //     PlayerManager.s_instance.set("isRecharge", true)
        //     let nowTime = GameDataManager.s_instance.getDateNow();
        //     // 记录充值时间
        //     PlayerManager.s_instance.set("RechargeTime", nowTime - DateTool.getDayTime(nowTime));
        // }
        if (ChargeTbl.Type === 3) {
            if (ChargeTbl.id == 2010) this.clearAd(1);
            if (ChargeTbl.id == 2087) this.clearAd(2);
            if (ChargeTbl.id == 2088) this.clearAd(3);
        } else if (ChargeTbl.Type === 4) {
            this.materialPack(ChargeTbl);
        } else if (ChargeTbl.Type === 5) {
            this.fund(ChargeTbl);
        } else if (ChargeTbl.Type === 6) {
            this.monthCard(ChargeTbl);
        } else if (ChargeTbl.Type === 101) {
            ReShopHelper.s_instance.buyReshopPack(ChargeTbl.id, () => {
                TodoList.s_instance.Next(TodoKeys.CHARGE);
            })
        } else if (ChargeTbl.Type === 102) {
            FundHelper.s_instance.buyFund(ChargeTbl.id, () => {
                TodoList.s_instance.Next(TodoKeys.CHARGE);
            })
        } else if (ChargeTbl.Type === 111 || ChargeTbl.Type === 112) {
            this.dailyBundle(ChargeTbl);
        } else if (ChargeTbl.Type === 201) {
            this.packObtainPack(ChargeTbl)
        } else if (ChargeTbl.Type === 14) {
            this.buyTree(ChargeTbl);
        } else if (ChargeTbl.Type == 15) {
            this.sevenDayMission(ChargeTbl);
        } else if (ChargeTbl.Type == 16) {
            this.newbieTaskChargeAwardUnlock(ChargeTbl);
        } else if (ChargeTbl.Type == 113 || ChargeTbl.Type == 114) {
            PlayerManager.s_instance.PromotionRechargeSucc(ChargeTbl)
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        } else if (ChargeTbl.Type == 115) {
            PlayerManager.s_instance.PromotionRechargeWeekDaySucc(ChargeTbl)
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        } else if (ChargeTbl.Type == 116) {
            WarOrderManager.s_instance.WarOrdeRechargeSucc(ChargeTbl)
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        } else if (ChargeTbl.Type == 120) {
            const list = ItemDataHelper.formatItemsFromList(ChargeTbl.Material);
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                TodoList.s_instance.Next(TodoKeys.CHARGE);
            }, [{ reward: list }])
        } else if (ChargeTbl.Type == 211) {
            NewPlayerSevenDayManager.s_instance.buyPackage(ChargeTbl.id);
        } else if (ChargeTbl.Type == 221) {
            this.NewPlayerPackage(ChargeTbl);
        } else if (ChargeTbl.Type == 231) {
            this.levelPackage(ChargeTbl);
        } else if (ChargeTbl.Type === 241) {
            this.newPlayerRisePackage(ChargeTbl);
        } else if (ChargeTbl.Type === 251) {
            this.exchangeShopCharge(ChargeTbl);
        } else if (ChargeTbl.Type == 2) {
            this.diamondCharge(ChargeTbl);
        } else if (ChargeTbl.Type == 117) {
            this.playPrivileg(ChargeTbl)
        }
        GameDataManager.s_instance.saveToServer();
        Dispatcher.dispatchEvent(EventName.refFirstPackage);
        // PlayerManager.s_instance.addRechargeNum()//记录充值次数
    }

    public packObtainPack(ChargeTbl: ChargeTbl) {
        PackManager.s_instance.obtainPack(ChargeTbl.id, () => {
            TodoList.s_instance.Next(TodoKeys.CHARGE);
            // if (ChargeTbl.id >= 2245 && ChargeTbl.id <= 2251) {
            //     PlayerManager.s_instance.getData().GetFirstDepositEmployeeLevel++
            //     Dispatcher.dispatchEvent(EventName.GetFirstDepositEmployee)
            // }
            // else 
            // if (ChargeTbl.id >= 2252 && ChargeTbl.id <= 2258) {
            //     // PlayerManager.s_instance.getData().BuyEmployeeLevel++
            // Dispatcher.dispatchEvent(EventName.BuySSEmployee)
            // }
            if (ChargeTbl.id >= 2252 && ChargeTbl.id <= 2258) {
                PlayerManager.s_instance.getData().GetFirstCharge++
                Dispatcher.dispatchEvent(EventName.GetFirstCharge)
            }

            if (ChargeTbl.id == 2268 || ChargeTbl.id == 2269 || ChargeTbl.id == 2270 || ChargeTbl.id == 2271) {
                this.data.hasBuyNewPlayerPackage.push(ChargeTbl.id);
                this.data.hasBuyNewPlayerPackageObj[ChargeTbl.id] = { buyTime: GameDataManager.s_instance.getPerformTime() }
            }
            this.Buy4Package(ChargeTbl.id)
        })
    }

    private Buy4Package(id: number) {
        if (id == 2268 || id == 2272) {
            PlayerManager.s_instance.getData().BuyNurse++
            Dispatcher.dispatchEvent(EventName.BuyNurse)
        }
        else if (id == 2269 || id == 2273) {
            PlayerManager.s_instance.getData().BuySnowman++
            Dispatcher.dispatchEvent(EventName.BuySnowman)
        }
        else if (id == 2270 || id == 2274) {
            PlayerManager.s_instance.getData().BuyWukong++
            Dispatcher.dispatchEvent(EventName.BuyWukong)
        }
        else if (id == 2271 || id == 2275) {
            PlayerManager.s_instance.getData().BuyToad++
            Dispatcher.dispatchEvent(EventName.BuyToad)
        }
    }

    private newbieTaskChargeAwardUnlock(ChargeTbl: ChargeTbl) {
        NewbieTaskManager.s_instance.newbieTaskAwardPurchaseSucceed();
        TodoList.s_instance.Next(TodoKeys.CHARGE);
    }
    private getRewardList(tbl: ChargeTbl) {
        const list = ItemDataHelper.formatItemsFromList(tbl.Material);
        if (tbl.Diamond > 0) {
            list.unshift(new ItemData(1, tbl.Diamond));
        }
        return list;
    }
    private dailyBundle(chargeTbl: ChargeTbl) {
        if (chargeTbl.Type === 112) {
            if (chargeTbl.id === 2208) {
                if (this.isNowSevenDay()) {
                    console.warn('当前在七天内，不应该可以买七天', this.data.sevendayStamps, this.data.curDay, this.data.sevendayCurRecv)
                }
                this.data.sevendayCurRecv = [];
                this.data.sevendayStamps = GameDataManager.s_instance.getDateNow();
                this.data.curDay = 1;
                // this.tryRecvSeven()
            } else {
                console.warn('每日福利逻辑是不是改了', ChargeTbl)
            }
        } else if (chargeTbl.Type === 111) {
            const tbls: DayBagGiftTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllDayBagGiftTbl());
            let tbl = tbls.filter((tbl) => {
                return tbl.packageId == chargeTbl.id
            })[0]
            // console.log("chargeTbl id=", chargeTbl.id)
            // console.log("tbl =", tbl)
            // console.log("tbls =", tbls)
            // console.log("tbl filter=", tbls.filter(t => {
            //     t.packageId == chargeTbl.id
            // }))
            ChargeManager.s_instance.addDayBagGiftPurchaseRecord(tbl.id)
            this.data.dailyBundle.push(tbl.id);
            const list = this.getRewardList(chargeTbl);
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                TodoList.s_instance.Next(TodoKeys.CHARGE);
            }, [{ reward: list }])
        }
        Dispatcher.dispatchEvent(EventName.refChargeDailyBundle);
    }

    private clearAd(num: number) {
        switch (num) {
            case 1:
                PlayerManager.s_instance.set("clearAd", true);
                WindowHelper.s_instance.openWnd("Congratulation", () => {
                    TodoList.s_instance.Next(TodoKeys.CHARGE);
                }, [{
                    reward: [{ id: 30079, count: 980 }]
                }])
                if (PlayerManager.s_instance.get("clearAd")) {
                    // 开启了去广告
                    let data = {
                        Make: GameDef.FreeVideoConfig.Make, // 批量制作
                        ExploreSpeedUp: GameDef.FreeVideoConfig.ExploreSpeedUp,  // 探险加速次数
                        ShopFreeUpdate: GameDef.FreeVideoConfig.ShopFreeUpdate, // 商店免费刷新次数
                        freeRecruit: GameDef.FreeVideoConfig.freeRecruit, // 免费招募
                        freeBaptizeProperty: GameDef.FreeVideoConfig.freeBaptizeProperty,// 免费洗练属性
                        freeBaptizeSkill: GameDef.FreeVideoConfig.freeBaptizeSkill,    // 免费洗练技能
                    };
                    PropertyManager.s_instance.set("FreeVideoConfig", data);
                }
                WindowHelper.s_instance.closeWnd(WindowName.ClearAdsOriWindow);
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Network_10);
                Dispatcher.dispatchEvent(EventName.refClearAds);
                break;
            case 2:
                // 体验1小时
                PropertyManager.s_instance.set("isClearOneTime", true);
                PropertyManager.s_instance.set("clearOneTime", GameDataManager.s_instance.getDateNow());
                PropertyManager.s_instance.set("clearTimeCount", 1);
                WindowHelper.s_instance.closeWnd(WindowName.ClearAdsOriWindow);
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Network_10);
                TodoList.s_instance.Next(TodoKeys.CHARGE);
                break;
            case 3:
                //  体验一周
                PropertyManager.s_instance.set("isClearOneWeek", true);
                PropertyManager.s_instance.set("clearOneWeekTime", GameDataManager.s_instance.getDateNow());
                PropertyManager.s_instance.set("clearWeekCount", 1);
                WindowHelper.s_instance.closeWnd(WindowName.ClearAdsOriWindow);
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Network_10);
                TodoList.s_instance.Next(TodoKeys.CHARGE);
                break;
        }

    }

    private materialPack(ChargeTbl: ChargeTbl) {
        const AllChargeTbl: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
        if ((ChargeTbl.id > 2020 && ChargeTbl.id <= 2029)) {
            let giftData = PlayerManager.s_instance.get("shopGiftArr");
            let sku = ChargeTbl.sku.substring(0, ChargeTbl.sku.indexOf("_3"));
            let _tb1 = AllChargeTbl.filter(tbl => tbl.sku.indexOf(sku) != -1)[0];
            if (giftData.length == 0) {
                giftData.push([_tb1.id, 1]);
            } else {
                let isTrue = false;
                for (let i = 0; i < giftData.length; i++) {
                    if (giftData[i][0] == _tb1.id) {
                        isTrue = true;
                        giftData[i][1] += 1;
                        break;
                    }
                }
                if (!isTrue) {
                    giftData.push([_tb1.id, 1]);
                }
            }
            PlayerManager.s_instance.set("shopGiftArr", giftData);
        } else {
            let val = ChargeTbl.id
            let giftData = PlayerManager.s_instance.get("shopGiftArr");
            if (giftData.length == 0) {
                giftData.push([val, 1]);
            } else {
                let isTrue = false;
                for (let i = 0; i < giftData.length; i++) {
                    if (giftData[i][0] == val) {
                        isTrue = true;
                        giftData[i][1] += 1;
                        break;
                    }
                }
                if (!isTrue) {
                    giftData.push([val, 1]);
                }
            }
            PlayerManager.s_instance.set("shopGiftArr", giftData);
        }
        let awardArr = [];

        // 增加金币
        if (ChargeTbl.Coin > 0) awardArr.push({ id: 0, count: ChargeTbl.Coin });
        // 增加钻石
        if (ChargeTbl.Diamond > 0) awardArr.push({ id: 1, count: ChargeTbl.Diamond });
        // 增加材料
        let coefficient = 1;
        if ((ChargeTbl.id > 2020 && ChargeTbl.id <= 2029)) {//这些材料和称号系数相关
            let lv = PlayerManager.s_instance.getLevel()
            coefficient = 1 + lv * 0.5
        }
        for (let i = 0; i < ChargeTbl.Material.length; i += 2) {
            let _materisl_id = ChargeTbl.Material[i];
            let _materisl_num = ChargeTbl.Material[i + 1];
            awardArr.push({ id: _materisl_id, count: Math.floor(_materisl_num * coefficient) });
        }
        // 打开奖励弹窗
        WindowHelper.s_instance.openWnd("Congratulation", () => {
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        }, [{ reward: awardArr }]);

        Dispatcher.dispatchEvent(EventName.refcharge);
    }

    private diamondCharge(ChargeTbl: ChargeTbl) {
        const ChargeId = ChargeTbl.id;
        const isDouble = PlayerManager.s_instance.isFirstChargeDouble(ChargeId);
        let count: number
        if (isDouble) {
            count = ChargeTbl.Diamond * 2;
        } else {
            count = ChargeTbl.Diamond + ChargeTbl.extraDiamond;
        }
        // this.addDiamond(count);
        // ToastHelper.showGoodsReward(1,count);
        WindowHelper.s_instance.openWnd("Congratulation", () => {
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        }, [{ reward: [{ id: 1, count: count }] }]);
        PlayerManager.s_instance.get("firstChargeDouble").push(ChargeId);
        Dispatcher.dispatchEvent(EventName.refcharge);
    }

    private playPrivileg(ChargeTbl: ChargeTbl) {
        const ChargeId = ChargeTbl.id;
        switch (ChargeId) {
            case 2218:
                ManorManager.s_instance.buyMonthCard1()
                break;
            case 2219:
                ManorManager.s_instance.buyMonthCard2()
                break;
        }
        // WindowHelper.s_instance.closeWnd(WindowName["ManorPrivilegeWindow"]);
        Dispatcher.dispatchEvent(EventName.UpdateManorVipDayNum)
        Dispatcher.dispatchEvent(EventName.ManorUpdatePriviegeBtn)
    }

    private buyTree(ChargeTbl: ChargeTbl) {
        let data = PropertyManager.s_instance.get("activity_info_giftArr");
        if (data.length == 0) {
            data.push([ChargeTbl.id, 1]);
        } else {
            let isTrue = false;
            for (let i = 0; i < data.length; i++) {
                if (data[i][0] == ChargeTbl.id) {
                    isTrue = true;
                    data[i][1] += 1;
                    break;
                }
            }
            if (!isTrue) {
                data.push([ChargeTbl.id, 1]);
            }
        }
        let awardArr = [];
        if (ChargeTbl.Coin > 0) awardArr.push({ id: 0, count: ChargeTbl.Coin });
        if (ChargeTbl.Diamond > 0) awardArr.push({ id: 1, count: ChargeTbl.Diamond });
        for (let i = 0; i < ChargeTbl.Material.length; i += 2) {
            let _materisl_id = ChargeTbl.Material[i];
            let _materisl_num = ChargeTbl.Material[i + 1];
            awardArr.push({ id: _materisl_id, count: _materisl_num });
        }
        WindowHelper.s_instance.openWnd("Congratulation", () => {
            TodoList.s_instance.Next(TodoKeys.CHARGE);
            Dispatcher.dispatchEvent(EventName.ArborDayItemUi);
            Dispatcher.dispatchEvent(EventName.ArborDayUi);
        }, [{ reward: awardArr }]);
        PropertyManager.s_instance.set("activity_info_giftArr", data);
    }

    private sevenDayMission(ChargeTbl: ChargeTbl) {
        let awardArr = [];
        if (ChargeTbl.Coin > 0) awardArr.push({ id: 0, count: ChargeTbl.Coin });
        if (ChargeTbl.Diamond > 0) awardArr.push({ id: 1, count: ChargeTbl.Diamond });
        if (ChargeTbl.Material.length >= 2) {
            for (let i = 0; i < ChargeTbl.Material.length; i += 2) {
                let _materisl_id = ChargeTbl.Material[i];
                let _materisl_num = ChargeTbl.Material[i + 1];
                awardArr.push({ id: _materisl_id, count: _materisl_num });
            }
        }
        WindowHelper.s_instance.openWnd("Congratulation", () => {
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        }, [{ reward: awardArr }]);
        if (!cc.find("Canvas/NewYearWindow"))
            MissionManager.s_instance.updateMissionProgress(MissionType.PAY, ChargeTbl.id, 1, ChargeTbl.id);
        Dispatcher.dispatchEvent(EventName.payTagerCallback, [ChargeTbl.id]);
    }

    private fund(ChargeTbl: ChargeTbl) {
        if (ChargeTbl.id == 2016) {
            // 基金礼包
            PropertyManager.s_instance.set("isFundCharge", 1);
            PropertyManager.s_instance.saveData();
            Dispatcher.dispatchEvent(EventName.fundCharge);
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        }
        if (ChargeTbl.id == 2047) {
            PropertyManager.s_instance.set("isTimeFundCharge", 1);
            Dispatcher.dispatchEvent(EventName.timeFundCharge);
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        }
    }

    private monthCard(ChargeTbl: ChargeTbl) {
        if (ChargeTbl.id == 2017) {
            // 第一种月卡
            PropertyManager.s_instance.buyMonthCard1();
        } else if (ChargeTbl.id == 2018) {
            // 第二种月卡
            PropertyManager.s_instance.buyMonthCard2();
        }
        Dispatcher.dispatchEvent(EventName.monthCardcharge);
        TodoList.s_instance.Next(TodoKeys.CHARGE);
    }

    getFundData() {
        return this.data.fundDatas;
    }

    isNextDay() {
        const now = GameDataManager.s_instance.getDateNow();
        if (DateTool.IsNextDay(this.data.dayStamps, now)) {
            this.data.dayStamps = now;
            this.data.dailyBundle = [];
            this.data.dayBagGiftPurchaseRecord = {};

        }
    }

    resetDailyBundleData() {
        const now = GameDataManager.s_instance.getDateNow();
        this.data.dayStamps = now;
        this.data.dailyBundle = [];
        this.data.sevendayStamps = 0;
        this.data.curDay = 0;
        this.data.sevendayCurRecv = [];
    }
    getDailyBundleData() {
        this.isNextDay();
        return this.data.dailyBundle;
    }
    /**
     * 
     * @returns 是否是购买七天阶段
     */
    isNowSevenDay(): boolean {
        if (this.data.curDay === 0) return false;
        if (this.data.curDay < 7) {
            return true;
        }
        const tbls: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
        const bundleTbls = tbls.filter(t => t.Type === 111);
        const now = GameDataManager.s_instance.getDateNow();
        let ct = DateTool.getDayCount(this.data.sevendayStamps, now)
        if (this.data.curDay >= 7 && bundleTbls.every(tbl => this.data.sevendayCurRecv.includes(tbl.id) && ct > 1)) {
            this.data.sevendayStamps = 0;
            this.data.curDay = 0;
            this.data.sevendayCurRecv = [];
            return false;
        } else {
            return true;
        }
    }
    getCurdayRecv() {
        if (this.isNowSevenDay()) {
            const tbls: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
            const bundleTbls = tbls.filter(t => t.Type === 111);
            if (!bundleTbls.every(tbl => this.data.sevendayCurRecv.includes(tbl.id))) {
                return this.data.sevendayCurRecv
            } else {
                const now = GameDataManager.s_instance.getDateNow();
                let ct = DateTool.getDayCount(this.data.sevendayStamps, now)
                if (ct > 1) {
                    this.data.curDay++;
                    this.data.sevendayCurRecv = []
                    this.data.sevendayStamps = now
                    return this.data.sevendayCurRecv
                } else {
                    return this.data.sevendayCurRecv
                }
            }
        } else {
            return []
        }
    }
    tryRecvSeven(id: number) {
        if (this.isNowSevenDay()) {
            const now = GameDataManager.s_instance.getDateNow();
            if (!this.data.sevendayCurRecv.includes(id)) {
                const chargeTbl: ChargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(id);
                const list = this.getRewardList(chargeTbl);
                WindowHelper.s_instance.openWnd("Congratulation", () => {
                    TodoList.s_instance.Next(TodoKeys.CHARGE);
                }, [{ reward: list }])
                this.data.sevendayCurRecv.push(id)
                this.data.sevendayStamps = GameDataManager.s_instance.getDateNow();
                Dispatcher.dispatchEvent(EventName.refChargeDailyBundle)
            }
        }
    }
    //#region 迎新礼包

    private NewPlayerPackage(ChargeTbl: ChargeTbl) {
        const tbls: NewBagGiftTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewBagGiftTbl());
        const tbls2: NewPackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPackageTbl());
        let tbl: NewBagGiftTbl | NewPackageTbl = tbls.find(t => t.packageId == ChargeTbl.id);
        if (!tbl)
            tbl = tbls2.find(t => t.packageId == ChargeTbl.id);
        if (tbl) {
            // if (this.data.hasBuyNewPlayerPackage.includes(tbl.id)) return;
            this.data.hasBuyNewPlayerPackage.push(tbl.id);
            this.data.hasBuyNewPlayerPackageObj[ChargeTbl.id] = { buyTime: GameDataManager.s_instance.getPerformTime() }
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                TodoList.s_instance.Next(TodoKeys.CHARGE);
                // if (tbl.id == 50012 || tbl.id == 50013 || tbl.id == 50015) {
                //     console.log("test- BuyEmployeeLevel =", PlayerManager.s_instance.getData().BuyEmployeeLevel)
                //     if (PlayerManager.s_instance.getData().BuyEmployeeLevel === 0) {
                //         PlayerManager.s_instance.getData().BuyEmployeeLevel = 1
                //         // Dispatcher.dispatchEvent(EventName.BuySSEmployee)
                //     }
                // }
            }, [{ reward: ItemDataHelper.formatItemsFromList(tbl.reward) }]);
            Dispatcher.dispatchEvent(EventName.refNewPlayerPackage);
            Dispatcher.dispatchEvent(EventName.checkActivityShow);

            switch (ChargeTbl.id) {
                case 2019:
                    PlayerManager.s_instance.getData().BuyNurse = 1
                    Dispatcher.dispatchEvent(EventName.BuyNurse)
                    break
                case 2069:
                    PlayerManager.s_instance.getData().BuySnowman = 1
                    Dispatcher.dispatchEvent(EventName.BuySnowman)
                    break
                case 2267:
                    PlayerManager.s_instance.getData().BuyWukong = 1
                    Dispatcher.dispatchEvent(EventName.BuyWukong)
                    break
                case 2097:
                    PlayerManager.s_instance.getData().BuyToad = 1
                    Dispatcher.dispatchEvent(EventName.BuyToad)
                    break
            }
        }
    }

    getNewPlayerPackageHasBuy() {
        return this.data.hasBuyNewPlayerPackage;
    }

    isShowNewPlayerPackage() {
        if (!HandsomeMiniGameSDK.isShowPay) return false;
        const levelEnough = PlayerManager.s_instance.getLevel() >= 1;
        const packageCount = Object.keys(GameDataManager.s_instance.getConfigPool().getAllNewPlayerPackageTbl()).length;
        const allHasBuy = this.data.hasBuyNewPlayerPackage.length >= packageCount;
        return !allHasBuy && levelEnough;
    }

    //#endregion 迎新礼包

    //#region 等级礼包

    private levelPackage(ChargeTbl: ChargeTbl) {
        const packTbls: LevelPackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllLevelPackageTbl());
        const packTbl = packTbls.find(t => t.packageId == ChargeTbl.id);
        if (!packTbl) return;
        const data = this.data.levelPackage[packTbl.packageId];
        if (data) this.data.levelPackage[packTbl.packageId].hasBuy = true;
        const items = ItemDataHelper.formatItemsFromList(packTbl.reward);
        WindowHelper.s_instance.openWnd("Congratulation", () => {
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        }, [{ reward: items }]);
        Dispatcher.dispatchEvent(EventName.refLevelPackage);
        Dispatcher.dispatchEvent(EventName.checkActivityShow);
    }

    isShowLevelPackage() {
        if (!HandsomeMiniGameSDK.isShowPay) return false;
        const now = GameDataManager.s_instance.getDateNow();
        const canShow = Object.keys(this.data.levelPackage).some(key => {
            const data = this.data.levelPackage[Number(key)];
            return !data.hasBuy && data.endTime > now;
        });
        return canShow;
    }

    getLevelPackageData() {
        return this.data.levelPackage;
    }

    checkLevelPackageUnlock() {
        const packTbls: LevelPackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllLevelPackageTbl());
        const lv = PlayerManager.s_instance.getLevel();
        const available = packTbls.filter(tbl => tbl.missionLv <= lv);
        const now = GameDataManager.s_instance.getDateNow();
        available.forEach(tbl => {
            if (!this.data.levelPackage[tbl.packageId]) {
                this.data.levelPackage[tbl.packageId] = {
                    endTime: now + tbl.duration * DateTool.OneHour,
                    hasBuy: false,
                }
            }
        })
    }

    //#endregion 等级礼包

    //#region 新人助力礼包
    private newPlayerRisePackage(ChargeTbl: ChargeTbl) {
        const tblList: NewPlayerRisePackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPlayerRisePackageTbl());
        const packTbl = tblList.find(t => t.packageId == ChargeTbl.id);
        if (!packTbl) return;
        this.data.newPlayerRisePackage.hasBuy = true;
        const reward = ItemDataHelper.formatItemsFromList(packTbl.reward);
        WindowHelper.s_instance.openWnd("Congratulation", () => {
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        }, [{ reward: reward }]);
        this.checkNewPlayerRisePackageUnlock();
        Dispatcher.dispatchEvent(EventName.refNewPlayerRisePackage);
        Dispatcher.dispatchEvent(EventName.checkActivityShow);
    }
    //兑换商店
    private exchangeShopCharge(ChargeTbl: ChargeTbl) {
        let awardArr: ItemData[] = [];
        if (ChargeTbl.Coin > 0) awardArr.push({ id: 0, count: ChargeTbl.Coin });
        if (ChargeTbl.Diamond > 0) awardArr.push({ id: 1, count: ChargeTbl.Diamond });
        if (ChargeTbl.Material.length >= 2) {
            for (let i = 0; i < ChargeTbl.Material.length; i += 2) {
                let _materisl_id = ChargeTbl.Material[i];
                let _materisl_num = ChargeTbl.Material[i + 1];
                awardArr.push({ id: _materisl_id, count: _materisl_num });
            }
        }
        WindowHelper.s_instance.openWnd("Congratulation", () => {
            TodoList.s_instance.Next(TodoKeys.CHARGE);
        }, [{ reward: awardArr }]);
        ExchangeTaskManager.s_instance.chargeItem_callback(ChargeTbl)
    }
    checkNewPlayerRisePackageUnlock() {
        if (!HandsomeMiniGameSDK.isShowPay) return;
        const level = PlayerManager.s_instance.getLevel();
        if (level < 1) return;
        const now = GameDataManager.s_instance.getDateNow();
        const tblList: NewPlayerRisePackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPlayerRisePackageTbl());
        if (!this.data.newPlayerRisePackage) {
            // 数据为空，用第一个礼包初始化
            const nextSet = new Set(tblList.map(t => t.nextPackage));
            const firstPack = tblList.find(t => !nextSet.has(t.packageId));
            this.data.newPlayerRisePackage = { packageId: firstPack.packageId, endTime: now + firstPack.duration * DateTool.OneHour, hasBuy: false };
        } else if (this.data.newPlayerRisePackage.hasBuy) {
            // 如果已经购买当前礼包，尝试解锁下一个礼包
            const packTbl = tblList.find(t => t.packageId == this.data.newPlayerRisePackage.packageId);
            const nextPackTbl = tblList.find(t => t.packageId == packTbl.nextPackage);
            if (nextPackTbl) {
                this.data.newPlayerRisePackage = {
                    packageId: nextPackTbl.packageId,
                    endTime: now + nextPackTbl.duration * DateTool.OneHour,
                    hasBuy: false
                };
            }
        }
    }

    getNewPlayerRisePackageData() {
        return this.data.newPlayerRisePackage;
    }

    isShowNewPlayerRisePackage() {
        if (!HandsomeMiniGameSDK.isShowPay) return false;
        const now = GameDataManager.s_instance.getDateNow();
        const canShow = this.data.newPlayerRisePackage
            && !this.data.newPlayerRisePackage.hasBuy
            && this.data.newPlayerRisePackage.endTime > now;
        return canShow;
    }

    checkOrder(stamp: number) {
        const list = GameActivityHelper.s_instance.getOrderList();
        const todoOrder = list.filter(o => o.time > stamp).filter(order => !this.data.hasGetOrderId.includes(order.orderId))
        if (todoOrder.length > 0) {
            todoOrder.forEach(o => {
                this.data.hasGetOrderId.push(o.orderId)
                const tbl = GTable.getChargeTblById(o.itemId);
                TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
                    PlayerManager.s_instance.getChargeRewardBySku(tbl.sku);
                });
            });
            TodoList.s_instance.Next(TodoKeys.CHARGE);
            return true;
        } else {
            return false;
        }
    }

    //#endregion 新人助力礼包

    getSevenDayCompensateEmail(): LocalEmail[] {
        if (this.data.curDay === 0) return [];
        const tbls = [2101, 2102, 2103].map(id => GTable.getChargeTblById(id));
        let rewardList: Item[] = [];
        for (let i = 0; i < 8 - this.data.curDay; i++) {
            tbls.forEach(t => {
                const r = Item.fromItemArray(t.Material);
                rewardList = rewardList.concat(r);
            });
        }
        rewardList = Item.combineItem(rewardList);
        console.log(rewardList)
        return [
            {
                coin: 0, // 金币
                desc: "每日福利补偿", // 邮件内容
                diamond: 0, // 钻石
                id: EmailManager.s_instance.generateLocalEmailId(), // 邮件ID
                isGet: false, // 是否领取
                other: rewardList.map(i => `${i.id}|${i.count}`).join("|"),  // 其他
                title: "每日福利补偿",   // 标题
                userid: Number(GameDataManager.s_instance.getUserId()),   // 用户ID
                validity_time: 1703952000000,    // 有效领取时间
                isLocal: true, // 是否本地邮件
                localEmailType: "sevenDayCompensate",
            }
        ]
    }

    obtainSevenDayCompensateEmail() {
        this.data.curDay = 0;
    }

    addDayBagGiftPurchaseRecord(id: number) {
        if (this.data.dayBagGiftPurchaseRecord[id] == null) {
            this.data.dayBagGiftPurchaseRecord[id] = 0
        }
        this.data.dayBagGiftPurchaseRecord[id]++
        this.saveData()
    }
    getDayBagGiftPurchaseRecord(id: number) {
        this.isNextDay();
        return this.data.dayBagGiftPurchaseRecord[id] ?? 0;
    }
}

class ChargeData {

    constructor(
        public fundDatas: {
            [id: number]: {
                id: number,
                beginStamp: number,
                hasBuy: boolean,
                freeHasGet: number[],
                rechargeGet: number[],
            }
        } = {},
        public dailyBundle: number[] = [],
        public dayStamps: number = 0,
        public sevendayStamps: number = 0,//购买七天，可领取七天，未领取则顺延至下一天,本日领取的时间戳
        public curDay: number = 0,//逻辑上的第几天,0代表不在七天内
        public sevendayCurRecv: number[] = [],//逻辑上的本日领取情况
        public hasBuyNewPlayerPackage: number[] = [],
        public hasBuyNewPlayerPackageObj: { [id: number]: { buyTime: number } } = {},
        public newPlayerChangeCompensateHasGet: boolean = false,
        public levelPackage: { [id: number]: { endTime: number, hasBuy: boolean } } = {},
        public newPlayerRisePackage: { packageId: number, endTime: number, hasBuy: boolean } = null,
        public hasGetOrderId: string[] = [], // 已获取的订单的id
        public pinkDiamondBuy: number[] = [], // 使用粉钻购买的记录
        public pinkDiamondBuyStamp: number[] = [], // 使用粉钻购买的时间记录

        public dayBagGiftPurchaseRecord: { [id: number]: number } = {},
    ) { }


}
