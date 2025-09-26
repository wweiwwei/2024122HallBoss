import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import BattleManager from "../../Scripts/DataManager/BattleManager";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GodManager from "../../Scripts/DataManager/GodManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import MineManager from "../../Scripts/DataManager/MineManager";
import MissionManager from "../../Scripts/DataManager/MissionManager";
import MissionManualManager from "../../Scripts/DataManager/MissionManualManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { Debounce } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import RaceData from "../../Scripts/Race/Data/RaceData";
import { AchievementMissionTbl } from "../../Scripts/tblDataManager/AchievementMissionTbl";
import { MaterialTbl } from "../../Scripts/tblDataManager/MaterialTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/GMWindow")
export default class GMWindow extends BaseWindow {

    @property(cc.EditBox)
    itemBox: cc.EditBox = null;

    @property(cc.EditBox)
    timeBox: cc.EditBox = null;

    @property(cc.EditBox)
    employeeBox: cc.EditBox = null;

    @property(cc.EditBox)
    floorBox: cc.EditBox = null;

    @property(cc.EditBox)
    mainMissionBox: cc.EditBox = null;

    @property(cc.EditBox)
    MineFloorBox: cc.EditBox = null;

    @property(cc.Node)
    ButtonContainer: cc.Node = null;

    @property(cc.EditBox)
    mingameBox: cc.EditBox = null;

    @property(cc.EditBox)
    GodBox: cc.EditBox = null;

    popUp(showFunc?: Function) {
        if (showFunc) {
            showFunc();
        }
    }

    popDown(closeFunc: Function) {
        if (closeFunc) {
            closeFunc();
        }
    }

    onShown(args?: any[]) {
        Object.keys(gmMap).forEach(k => {
            this.ButtonContainer.getChildByName(k).on(cc.Node.EventType.TOUCH_END, gmMap[k].handler)
        })
        const MaterialUp = this.ButtonContainer.getChildByName("MaterialUp");
        MaterialUp.on(cc.Node.EventType.TOUCH_END, () => {
            const allTbls: MaterialTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl());
            const allFormula = allTbls.filter(tbl => tbl.Type === 0);
            allFormula.forEach(tbl => {
                KnapsackManager.s_instance.addGoods(tbl.id, 100000000);
            })
            ToastHelper.showTip("无限原材料");
        })
        const MaterialZero = this.ButtonContainer.getChildByName("MaterialZero");
        MaterialZero.on(cc.Node.EventType.TOUCH_END, () => {
            const allTbls: MaterialTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl());
            const allFormula = allTbls.filter(tbl => tbl.Type === 0);
            allFormula.forEach(tbl => {
                KnapsackManager.s_instance.subGoods(tbl.id, KnapsackManager.s_instance.getGoodsById(tbl.id));
            })
            ToastHelper.showTip("清空原材料");
        })
        const FormulaUp = this.ButtonContainer.getChildByName("FormulaUp");
        FormulaUp.on(cc.Node.EventType.TOUCH_END, () => {
            const allTbls: MaterialTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl());
            const allFormula = allTbls.filter(tbl => tbl.Type === 1);
            allFormula.forEach(tbl => {
                KnapsackManager.s_instance.addGoods(tbl.id, 100000000);
            })
            ToastHelper.showTip("无限菜品");
        })
        const FormulaZero = this.ButtonContainer.getChildByName("FormulaZero");
        FormulaZero.on(cc.Node.EventType.TOUCH_END, () => {
            const allTbls: MaterialTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl());
            const allFormula = allTbls.filter(tbl => tbl.Type === 1);
            allFormula.forEach(tbl => {
                KnapsackManager.s_instance.subGoods(tbl.id, KnapsackManager.s_instance.getGoodsById(tbl.id));
            })
            ToastHelper.showTip("清空菜品");
        })
        const OtherItemUp = this.ButtonContainer.getChildByName("OtherItemUp");
        OtherItemUp.on(cc.Node.EventType.TOUCH_END, () => {
            const allTbls: MaterialTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl());
            const allFormula = allTbls.filter(tbl => tbl.Type !== 1 && tbl.Type !== 0);
            allFormula.forEach(tbl => {
                KnapsackManager.s_instance.addGoods(tbl.id, 100000000);
            })
            ToastHelper.showTip("无限其他物品");
        })
        const OtherItemZero = this.ButtonContainer.getChildByName("OtherItemZero");
        OtherItemZero.on(cc.Node.EventType.TOUCH_END, () => {
            const allTbls: MaterialTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl());
            const allFormula = allTbls.filter(tbl => tbl.Type !== 1 && tbl.Type !== 0);
            allFormula.forEach(tbl => {
                KnapsackManager.s_instance.subGoods(tbl.id, KnapsackManager.s_instance.getGoodsById(tbl.id));
            })
            ToastHelper.showTip("其他物品清零");
        })
        const FastFormula = this.ButtonContainer.getChildByName("FastFormula");
        FastFormula.on(cc.Node.EventType.TOUCH_END, () => {
            if (GameDef.Debug.quickManufacture) {
                GameDef.Debug.quickManufacture = false;
                ToastHelper.showTip("已关闭1秒做菜");
            } else {
                GameDef.Debug.quickManufacture = true;
                ToastHelper.showTip("已开启1秒做菜");
            }
        })
        const HidePerson = this.ButtonContainer.getChildByName("HidePerson");
        HidePerson.on(cc.Node.EventType.TOUCH_END, () => {
            Dispatcher.dispatchEvent(EventName.hideMapBlock);
            Dispatcher.dispatchEvent(EventName.hideEmployeeOnScene);
            Dispatcher.dispatchEvent(EventName.hideRubbish);
            Dispatcher.dispatchEvent(EventName.hideThief);
            Dispatcher.dispatchEvent(EventName.hideHamster);
            ToastHelper.showTip("隐藏场上角色");
        })
        const HideMainUI = this.ButtonContainer.getChildByName("HideMainUI");
        HideMainUI.on(cc.Node.EventType.TOUCH_END, () => {
            Dispatcher.dispatchEvent(EventName.hideMainUI);
            ToastHelper.showTip("隐藏主界面UI");
        })
        const Hidebubble = this.ButtonContainer.getChildByName("Hidebubble");
        Hidebubble.on(cc.Node.EventType.TOUCH_END, () => {
            Dispatcher.dispatchEvent(EventName.hideCreatorBubble);
            Dispatcher.dispatchEvent(EventName.hideAddEmployeeBubble);
            ToastHelper.showTip("隐藏建筑气泡");
        })
        const MissionComplete = this.ButtonContainer.getChildByName("MissionComplete");
        MissionComplete.on(cc.Node.EventType.TOUCH_END, () => {
            PlayerManager.s_instance.addMoney(1000000000000000);
            PlayerManager.s_instance.addTrophy(1000000000000000);
            const missionIds = Object.keys(MissionManager.s_instance.getData().mission).map(id => Number(id));
            missionIds.forEach(id => {
                if (!MissionManager.s_instance.getData().mission[id].isGet) {
                    MissionManager.s_instance.obtainMissionReward(id);
                }
            })
            ToastHelper.showTip("已解锁当前等级所有的科技")
        })
        const LvUp = this.ButtonContainer.getChildByName("LvUp");
        LvUp.on(cc.Node.EventType.TOUCH_END, () => {
            PlayerManager.s_instance.addMoney(1000000000000000);
            PlayerManager.s_instance.addTrophy(1000000000000000);
            const missionIds = Object.keys(MissionManager.s_instance.getData().mission).map(id => Number(id));
            missionIds.forEach(id => {
                if (!MissionManager.s_instance.getData().mission[id].isGet) {
                    MissionManager.s_instance.obtainMissionReward(id);
                }
            })
            MissionManager.s_instance.LevelUpgrade();
            const lv = PlayerManager.s_instance.getLevel();
            const lvTbl = MissionManager.s_instance.getMissionLvTbl(lv);
            ToastHelper.showTip("晋升到了" + lvTbl.LevelName);
        })
        const MineRecover = this.ButtonContainer.getChildByName("MineRecover");
        MineRecover.on(cc.Node.EventType.TOUCH_END, () => {
            const data = MineManager.s_instance.getData();
            data.currentPower = GameDef.MineMaxPower;
        })
    }

    onDestroy(): void {
        let nowTime = GameDataManager.s_instance.getDateNow();
        console.log(nowTime);

        // if (PropertyManager.s_instance.get("timeFundChargeCount") == 1 && PropertyManager.s_instance.get("timeFundChargeTIme") == 0 && nowTime >= 1643299200000) {
        //     //1.29 时间戳1643299200000
        //     PropertyManager.s_instance.set("timeFundChargeTIme", nowTime - DateTool.getDayTime(nowTime));
        // } else if (PropertyManager.s_instance.get("timeFundChargeTIme") != 0 && nowTime >= 1644940800000) {
        //     // 2.15 时间戳1644940800000
        //     if (PropertyManager.s_instance.get("isTimeFundCharge") == 1 && PropertyManager.s_instance.get("topupTimeFundChargeData").length >= 14) {
        //         PropertyManager.s_instance.set("timeFundChargeTIme", 0);
        //         PropertyManager.s_instance.change("timeFundChargeCount", 1);
        //         console.log("购买");

        //     } else if (PropertyManager.s_instance.get("isTimeFundCharge") == 0) {
        //         PropertyManager.s_instance.set("timeFundChargeTIme", 0);
        //         PropertyManager.s_instance.change("timeFundChargeCount", 1);
        //         console.log("未购买");
        //     }
        // }

        Dispatcher.dispatchEvent(EventName.checkUnlockUI)
    }

    onHide() {

    }

    onItemGetClick() {
        const Key = this.itemBox.string;
        const keys = Key.split("|");
        const id = Number(keys[0]);
        const count = Number(keys[1]);
        if (isNaN(id) || isNaN(count)) {
            ToastHelper.showTip("请按格式输入");
        } else {
            if (GameDef.SystemInclude.serverSettlement) {
                GServer.request("addItem", { item: { id, count } })
            } else {
                GetRewardHelper.getItemReward(id, count);
            }
        }
    }

    onRaceItemClick() {
        const Key = this.itemBox.string;
        const keys = Key.split("|");
        const id = Number(keys[0]);
        const count = Number(keys[1]);
        if (isNaN(id) || isNaN(count)) {
            ToastHelper.showTip("请按格式输入");
        } else {
            RaceData.s_instance.getManager("Knapsack").addGoods(id, count);
        }
    }

    ontimeSkipClick() {
        const Key = this.timeBox.string;
        const time = Number(Key);
        if (isNaN(time)) {
            ToastHelper.showTip("请输入数字");
        } else {
            if (GameDef.SystemInclude.serverSettlement) {
                GServer.request("addTime", { time })
            } else {
                GameDef.Debug.timeOffset += time;
            }
            // const debugTimeOffset = SaveLocalDataConfigHelper.s_instance.getDataItem("debugTimeOffset");
            // SaveLocalDataConfigHelper.s_instance.saveDataItem("debugTimeOffset", (debugTimeOffset ? debugTimeOffset : 0) + Number(time));
            ToastHelper.showTip("跳过" + time + "毫秒");
        }
    }

    onEmployeeGetClick() {
        const Key = this.employeeBox.string;
        const id = Number(Key);
        if (GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id)) {
            if (GameDef.SystemInclude.serverSettlement) {
                GServer.request("addEmployee", { id })
            } else {
                EmployeeManager.s_instance.addEmployeeById(id);
            }
            ToastHelper.showTip("添加员工成功");
        } else {
            ToastHelper.showTip("无效输入");
        }
    }

    onFloorOpenClick() {
        const Key = this.floorBox.string;
        const floor = Number(Key);
        if (isNaN(floor)) {
            ToastHelper.showTip("请输入数字");
        } else {
            this.completeBattle(floor);
            ToastHelper.showTip("开启楼层成功");
        }
    }

    onMainMissionChange() {
        const Key = this.mainMissionBox.string;
        const missionId = Number(Key);
        if (isNaN(missionId)) {
            ToastHelper.showTip("请输入数字");
        } else {
            const AchievementMissionTbls: AchievementMissionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllAchievementMissionTbl());
            const missionIndex = AchievementMissionTbls.findIndex(tbl => tbl.id === missionId);
            if (missionIndex > -1) {
                MissionManualManager.s_instance.getData().achievementMissionIndex = missionIndex;
                MissionManualManager.s_instance.setAchievementMission();
                Dispatcher.dispatchEvent(EventName.refAchevementMission);
                ToastHelper.showTip("已修改主线任务进度");
            } else {
                ToastHelper.showTip("id未找到");
            }
        }
    }

    onMineFloorChange() {
        const Key = this.MineFloorBox.string;
        const Floor = Number(Key);
        if (isNaN(Floor)) {
            ToastHelper.showTip("请输入数字");
        } else {
            MineManager.s_instance.getMineData().currentFloor = Floor;
            Dispatcher.dispatchEvent(EventName.refMineFloor);
            ToastHelper.showTip("已修改为" + Floor + "层");
        }
    }

    skipTime(E: cc.Event, time: string) {
        if (GameDef.SystemInclude.serverSettlement) {
            GServer.request("addTime", { time: Number(time) })
        } else {
            GameDef.Debug.timeOffset += Number(time);
        }
        ToastHelper.showTip("跳过" + time + "毫秒");
    }

    on100TimeBattle() {
        if (GameDef.Debug.whosyourdaddy) {
            GameDef.Debug.whosyourdaddy = false;
            ToastHelper.showTip("已关闭100倍战力");
        } else {
            GameDef.Debug.whosyourdaddy = true;
            ToastHelper.showTip("已开启100倍战力");
        }
    }

    private completeBattle(floor: number) {
        for (let i = 1; i <= 9; i++) {
            BattleManager.s_instance.completeFloor(floor, i);
        }
    }

    private openAllFloor() {
        for (let i = 2; i <= 9; i++) {
            this.completeBattle(i);
        }
    }

    @Debounce(1000)
    test1() {
        console.log(Date.now());
    }
    testTime() {
        WindowHelper.s_instance.openWnd("TestWindow");
    }
    private setMiniGameLevel() {
        const Key = this.mingameBox.string;
        let data = PropertyManager.s_instance.get("miniGameUser_info");
        if (isNaN(Number(Key))) {
            ToastHelper.showTip("请输入数字");
        } else if (Number(Key) > 1120) {
            ToastHelper.showTip("请输入小于数字");
        } else {
            data.nowLevel = Number(Key);
            ToastHelper.showTip("当前关卡已经修改");
        }
    }

    onGodClick() {
        const Key = this.GodBox.string;
        const keys = Key.split("|");
        const godId = Number(keys[0]);
        const level = Number(keys[1]);
        const count = Number(keys[2]);
        if (isNaN(godId) || isNaN(level) || isNaN(count)) {
            ToastHelper.showTip("请按格式输入");
        } else {
            GodManager.s_instance.addStatueData(godId, level, count, true);
        }
    }

    openSKillWindow() {
        WindowHelper.s_instance.openWnd("GMEmployeeWindow");
    }
    debuginfoToggle() {
        cc.debug.setDisplayStats(!cc.debug.isDisplayStats())
    }
}

const gmMap: {
    [key: string]: { label: string, handler: Function }
} = {
    "CoinUp": {
        label: "无限金币",
        handler: () => {
            if (GameDef.SystemInclude.serverSettlement) {
                GServer.request("addItem", { item: { id: 0, count: 1000000000000000 } })
            } else {
                PlayerManager.s_instance.addMoney(1000000000000000);
            }
            ToastHelper.showTip("无限金币");
        }
    },
    "CoinZero": {
        label: "清空金币",
        handler: () => {
            if (GameDef.SystemInclude.serverSettlement) {
                GServer.request("subItem", { item: { id: 0, count: GModel.knapsack.getStorageById(0) } })
            } else {
                PlayerManager.s_instance.subMoney(PlayerManager.s_instance.getMoney());
            }
            ToastHelper.showTip("清空金币");
        }
    },
    "DiamondUp": {
        label: "无限钻石",
        handler: () => {
            if (GameDef.SystemInclude.serverSettlement) {
                GServer.request("addItem", { item: { id: 1, count: 1000000000000000 } })
            } else {
                PlayerManager.s_instance.addDiamond(1000000000000000);
            }
            ToastHelper.showTip("无限钻石");
        }
    },
    "DiamondZero": {
        label: "清空钻石",
        handler: () => {
            if (GameDef.SystemInclude.serverSettlement) {
                GServer.request("subItem", { item: { id: 1, count: GModel.knapsack.getStorageById(1) } })
            } else {
                PlayerManager.s_instance.subDiamond(PlayerManager.s_instance.getDiamond());
            }
            ToastHelper.showTip("清空钻石");
        }
    },
    "TrophyUp": {
        label: "无限奖杯",
        handler: () => {
            if (GameDef.SystemInclude.serverSettlement) {
                GServer.request("addItem", { item: { id: 1, count: 1000000000000000 } })
            } else {
                PlayerManager.s_instance.addTrophy(1000000000000000);
            }
            ToastHelper.showTip("无限奖杯");
        }
    },
    "TrophyZero": {
        label: "清空奖杯",
        handler: () => {
            if (GameDef.SystemInclude.serverSettlement) {
                GServer.request("subItem", { item: { id: 2, count: GModel.knapsack.getStorageById(2) } })
            } else {
                PlayerManager.s_instance.subTrophy(PlayerManager.s_instance.getTrophy());
            }
            ToastHelper.showTip("清空奖杯");
        }
    }
}