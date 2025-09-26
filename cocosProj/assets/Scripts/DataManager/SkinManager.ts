import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Item } from "../Entity/Item";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import WindowHelper from "../Helper/WindowHelper";
import numToString from "../Utils/numToString";
import KnapsackManager from "./KnapsackManager";
import PlayerManager from "./PlayerManager";


enum skinType {
    forestType = 30028,
    snowType = 30026,
    valentine = 30030,
    classic = 30027,
}


export default class SkinManager extends BaseMgr {
    protected id: string = "SkinManager";
    protected localDataKey = GameDef.SkinManager;

    private static _instance: SkinManager;

    public static get s_instance(): SkinManager {
        if (!SkinManager._instance) {
            SkinManager._instance = new SkinManager();
        }
        return SkinManager._instance;
    }

    private data: SkinDataStruck;

    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);

        if (!this.data) {
            this.data = new SkinDataStruck([]);
            let _defaultSkin = new GlobalSkinItem(30076);
            this.data["globalSkinItems"].push(_defaultSkin);
            this.data["globalSkinUse"] = _defaultSkin;
        } else {
            if (!this.data["globalSkinUse"] || this.data["globalSkinItems"][0].id == 30946 || this.data["globalSkinItems"][0].id == 30947) {
                this.data["globalSkinItems"] = [];
                let _defaultSkin = new GlobalSkinItem(30076);
                this.data["globalSkinItems"].push(_defaultSkin);
                this.data["globalSkinUse"] = _defaultSkin;
            }
            if (!this.data["isShowGlobalSkinEffects"]) this.data["isShowGlobalSkinEffects"] = 1;
        }
    }

    static release() {
        this._instance = null;
    }

    getAllGlobalSkinItems() {
        return this.data.globalSkinItems
    };

    setAllGlobalSkinItems(globalSkinItems) {
        this.data.globalSkinItems = globalSkinItems;
        this.saveData();
    };

    getGlobalSkin() {
        return this.data.globalSkinUse;
    };

    setGlobalSkin(globalSkinItem: GlobalSkinItem) {
        this.data.globalSkinUse = globalSkinItem;
        Dispatcher.dispatchEvent(EventName.switchGlobalSkin)
        Dispatcher.dispatchEvent(EventName.SkinUseUi);
        this.saveData();
    }

    addItem(info) {
        const skinItem = new SkinItem(info.goodId, info.index, info.floor);
        this.data.skinItems.push(skinItem);
        this.saveData()
    }

    querySkinInfoByFloor(floor: number) {
        let info = this.data.skinItems.filter(m => m.floor == floor)[0];
        if (!info) {
            return 0;
        } else {
            return info.goodId;
        }
    }

    querySkinInfoById(tData: { goodId: number; index: number; }) {
        let info = this.data.skinItems.filter(m => m.goodId == tData.goodId && m.index == tData.index)[0];
        if (!info) {
            let val = -1;
            if (tData.goodId == skinType.classic) {
                val = tData.index;
            }

            info = {
                goodId: tData.goodId,
                index: tData.index,
                floor: val,
            }
            this.addItem(info);
        }
        return info;
    }

    resetSkinInfoByFloor(tData) {
        let info1 = this.data.skinItems.filter(m => m.goodId == tData.goodId && m.index != tData.index && m.floor == tData.floor)[0];
        if (info1) {
            info1.floor = -1;
        }

        let info2 = this.data.skinItems.filter(m => m.goodId != tData.goodId && m.floor == tData.floor)[0];
        if (info2) {
            info2.floor = -1;
        }
    }

    changeSkinInfo(tData) {
        let info = this.data.skinItems.filter(m => m.goodId == tData.goodId && m.index == tData.index)[0];
        this.resetSkinInfoByFloor(tData);
        info.floor = tData.floor;
        this.saveData();
        Dispatcher.dispatchEvent(EventName.SkinUseSuccess);
    }

    resetSkinInfo() {
        this.data.skinItems = [];
        this.saveData();
        Dispatcher.dispatchEvent(EventName.SkinUseSuccess);
    }

    getSkinType() {
        return skinType
    }

    getData() {
        return this.data;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }

    checkIsGlobalScenceUnLock() {
        return PlayerManager.s_instance.getLevel() >= 1;
    }

    //获取加速皮肤返还的加速币
    getSpeedUpSkinRace() {
        if (PlayerManager.s_instance.getData().IsGetSkinMaterial) {
            // console.log("test- IsGetSkinMaterial")
            return
        }
        // console.log("test- getSpeedUpSkinRace   ", 161)

        let obj: Array<{ skinId, singlePrice }> = new Array()
        obj.push({ skinId: 30026, singlePrice: 500 })
        obj.push({ skinId: 30028, singlePrice: 750 })
        obj.push({ skinId: 30030, singlePrice: 1000 })
        let priceNum: number = 0
        const StorageData = KnapsackManager.s_instance.getAllGoods()
        // console.log("test- StorageData =", StorageData)
        obj.forEach(element => {
            if (StorageData[element.skinId]) {
                let num = StorageData[element.skinId] * element.singlePrice
                console.log(element.skinId + " id拥有" + StorageData[element.skinId] + "个 兑换加速币=" + num)
                priceNum += num
            }
        });

        if (priceNum == 0) {
        }
        else {
            let ItemArray = []
            ItemArray.push(new Item(30016, priceNum))

            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: ItemArray }]);
        }

        PlayerManager.s_instance.getData().IsGetSkinMaterial = true
        PlayerManager.s_instance.saveData()
    }

}

class SkinDataStruck {
    constructor(
        public skinItems: SkinItem[],
        public globalSkinItems: GlobalSkinItem[] = [], // 當前擁有的全局皮膚
        public globalSkinUse: GlobalSkinItem = null,    // 當前使用的全局皮膚
        public isShowGlobalSkinEffects: number = 1, // 1开启 2关闭
    ) { }
}

class GlobalSkinItem {
    constructor(
        public id: number,
    ) { }
}

class SkinItem {
    constructor(
        public goodId: number,
        public index: number,
        public floor: number,
    ) { }
}