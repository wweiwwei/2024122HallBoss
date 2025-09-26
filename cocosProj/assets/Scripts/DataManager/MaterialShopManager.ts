import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ToastHelper from "../Helper/ToastHelper";
import { MaterialShopTbl } from "../tblDataManager/MaterialShopTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";
import { BaseMgr } from "../Framework/Manager/BaseManager"
import BuffHelper from "../Helper/BuffHelper";
import WindowHelper from "../Helper/WindowHelper";
import DataHelper from "../Helper/DataHelper";
import { Item } from "../Entity/Item";
import GetRewardHelper from "../Helper/GetRewardHelper";

export default class MaterialShopManager extends BaseMgr {
    protected id: string = "MaterialShop";
    protected localDataKey = GameDef.MaterialShopData;

    private static _instance: MaterialShopManager;

    public static get s_instance(): MaterialShopManager {
        if (!MaterialShopManager._instance) {
            MaterialShopManager._instance = new MaterialShopManager();
        }
        return MaterialShopManager._instance;
    }

    private materialShopData: MaterialShopData;
    private ShopTbls: MaterialShopTbl[];
    private Weights: number[] = [];

    constructor() {
        super();
        this.materialShopData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }
    static release() {
        this._instance = null;
    }
    initData() {
        this.ShopTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialShopTbl());
        this.ShopTbls.forEach(tbl => {
            this.Weights.push(tbl.Weight);
        })

        if (!this.materialShopData) {
            this.materialShopData = new MaterialShopData([],
                GameDataManager.s_instance.getDateNow() + GameDef.MaterialShopConst.refreshInterval,
                GameDataManager.s_instance.getDateNow(),
                GameDef.MaterialShopConst.freeFreshCount);
            this.refShopItems(true);
        }
    }

    getData() {
        return this.materialShopData;
    }

    getCurrentRefreshItemCount() {
        const systemTbl = GameDataManager.s_instance.getConfigPool().getSystemUnlockTblById(GameDef.SystemUnlockId.materialShop);
        let unlockCount: number;
        if (MissionManager.s_instance.isMissionComplete(systemTbl.MissionId[2])) {
            unlockCount = 12;
        } else if (MissionManager.s_instance.isMissionComplete(systemTbl.MissionId[1])) {
            unlockCount = 8;
        } else if (MissionManager.s_instance.isMissionComplete(systemTbl.MissionId[0])) {
            unlockCount = 4;
        } else {
            unlockCount = 4;
        }
        return unlockCount;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.materialShopData);
    }

    private refShopItems(firstInit = false) {
        this.materialShopData.shopItems = [];
        const ItemCount = this.getCurrentRefreshItemCount();
        let videoCount = 0//ProbabilityTool.getRandomInt(GameDef.MaterialShopConst.videoItemCount[0], GameDef.MaterialShopConst.videoItemCount[1]);
        let discountItemCount = ProbabilityTool.getRandomInt(GameDef.MaterialShopConst.discountItemCount[0], GameDef.MaterialShopConst.discountItemCount[1]);
        if (ItemCount <= 4) {
            videoCount = 1;
            discountItemCount = 1;
        }
        for (let i = 0; i < ItemCount; i++) {
            let index = ProbabilityTool.getHappendIndexWitWeight(this.Weights);
            if (i < 2) {
                const weights = this.ShopTbls.map((tbl) => {
                    let weight = 0;
                    let unlockMission = MissionManager.s_instance.getFormulaUnlockMission(tbl.MaterialId);
                    if (unlockMission) {
                        const unlock = MissionManager.s_instance.isMissionComplete(unlockMission);
                        if (unlock) {
                            weight = tbl.Weight;
                        }
                    }
                    return weight;
                })
                index = ProbabilityTool.getHappendIndexWitWeight(weights);
            } else if (i === 2) {
                const weights = this.ShopTbls.map((tbl) => {
                    if (tbl.MaterialId === 30006 || tbl.MaterialId === 30010 || tbl.MaterialId === 30011 || tbl.MaterialId === 30012) {
                        return 1;
                    }
                    return 0;
                })
                index = ProbabilityTool.getHappendIndexWitWeight(weights);
            }
            const tbl = this.ShopTbls[index];
            let isvideo = false;
            let discount = 0;
            let count = 0;
            let priceType = 0;
            if (videoCount) {
                videoCount--;
                isvideo = true;
            } else if (discountItemCount) {
                discountItemCount--;
                discount = ProbabilityTool.getRandomInt(GameDef.MaterialShopConst.discountRange[0] * 10, GameDef.MaterialShopConst.discountRange[1] * 10) / 10;
            }
            if (tbl.CountRange[0] >= 5) {
                count = ProbabilityTool.getRandomInt(tbl.CountRange[0] / 5, tbl.CountRange[1] / 5) * 5;
            } else {
                count = ProbabilityTool.getRandomInt(tbl.CountRange[0], tbl.CountRange[1]);
            }
            if (tbl.DiamondPrice === -1) {
                priceType = 0;
            } else if (tbl.MoneyPrice === -1) {
                priceType = 1;
            } else {
                priceType = Math.random() > 0.7 ? 0 : 1;
            }
            const shopItem = new ShopItem(tbl.id,
                count,
                discount,
                isvideo,
                priceType)
            this.materialShopData.shopItems.push(shopItem);
        }
        ArrayTool.ShuffleArray(this.materialShopData.shopItems);
        this.updateRefreshTime()
        this.saveData();
        if (!firstInit) {
            Dispatcher.dispatchEvent(EventName.refMaterialShop);
        }
    }

    isNextDay() {
        if (DateTool.IsNextDay(this.materialShopData.dayTime, GameDataManager.s_instance.getDateNow())) {
            this.materialShopData.dayTime = GameDataManager.s_instance.getDateNow();
            this.materialShopData.freeFresh = GameDef.MaterialShopConst.freeFreshCount;
        }
    }
    updateRefreshTime() {
        //刷新时间改为每天零点开始固定间隔时间刷新一次
        let ncount = Math.ceil(DateTool.getDayTime(GameDataManager.s_instance.getDateNow()) / GameDef.MaterialShopConst.refreshInterval)
        this.materialShopData.nextRefreshTime = DateTool.getTodayStartTime(GameDataManager.s_instance.getDateNow()) + GameDef.MaterialShopConst.refreshInterval * ncount;
    }
    checkRefresh() {
        if (GameDataManager.s_instance.getDateNow() >= this.materialShopData.nextRefreshTime) {
            this.refShopItems();
        }
    }

    RefreshItems() {
        if (this.materialShopData.freeFresh > 0) {
            this.materialShopData.freeFresh--;
        }
        this.refShopItems();
    }

    sysUnlockRefresh() {
        this.refShopItems();
    }

    buyItem(index: number) {
        const data = this.materialShopData.shopItems[index];
        if (!data.isVideo) {
            if (data.priceType === 0) {
                const price = this.getItemPrice(index);
                if (!PlayerManager.s_instance.subMoney(price)) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_2);
                    return false;
                }
            } else {
                const price = this.getItemPrice(index);
                if (!PlayerManager.s_instance.subDiamond(price, true, "MaterialShop")) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
                    return false;
                }
            }
        }
        const tbl = GameDataManager.s_instance.getConfigPool().getMaterialShopTblById(data.id);
        if (data.isVideo) {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [{ id: tbl.MaterialId, count: data.count }] }]);
        } else {
            GetRewardHelper.getItemReward(tbl.MaterialId, data.count);
        }
        data.hasBuy = true;
        this.saveData();
        MissionManager.s_instance.updateMissionProgress(MissionType.SHOP_ITEM, 0, 1);
        Dispatcher.dispatchEvent(EventName.refMaterialShop);
        return true;
    }

    getItemPrice(index: number) {
        const data = this.materialShopData.shopItems[index];
        const tbl = GameDataManager.s_instance.getConfigPool().getMaterialShopTblById(data.id);
        let price: number;
        if (data.priceType === 0) {
            const buff = BuffHelper.getMaterialShopPriceBuff(tbl.MaterialId);
            price = Math.round(data.count * tbl.MoneyPrice * (1 - data.discount) * buff);
        } else {
            price = Math.round(data.count * tbl.DiamondPrice * (1 - data.discount) / 100);
        }

        return price;
    }

    getShopData() {
        this.isNextDay();
        this.checkRefresh();
        return this.materialShopData;
    }
}

class MaterialShopData {
    constructor(
        public shopItems: ShopItem[],
        public nextRefreshTime: number,
        public dayTime: number,
        public freeFresh: number
    ) { }
}

class ShopItem {
    constructor(
        public id: number,
        public count: number,
        public discount: number,
        public isVideo: boolean,
        public priceType: number,
        public hasBuy: boolean = false
    ) { }
}