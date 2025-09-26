import GameDef from "../Config/GameDef";
import { SaveLocalDataConfigHelper } from "../DataTool/SaveLocalDataConfigHelper";
import SoundTool from "../DataTool/SoundTool";
import { ConfigPool } from "../tblDataManager/ConfigPool";
import DialogueHelper from "../Helper/DialogueHelper";
import FacilityManager from "./FacilityManager";
import MissionManager from "./MissionManager";
import NetworkManager from "./NetworkManager";
import NodePoolManager from "./NodePoolManager";
import PlayerManager from "./PlayerManager";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import SDKManager from "./SDKManager";
import FormulaManager from "./FormulaManager";
import OrderManager from "./OrderManager";
import GuidanceManager from "./GuidanceManager";
import KnapsackManager from "./KnapsackManager";
import MaterialShopManager from "./MaterialShopManager";
import MineManager from "./MineManager";
import MissionManualManager from "./MissionManualManager";
import PropertyManager from "./PropertyManager";
import VersionManager from "./VersionManager";
import BattleManager from "./BattleManager";
import CollectionManager from "./CollectionManager";
import ForceGuideManager from "./ForceGuideManager";
import TreasureChestManager from "./TreasureChestManager";
import NewsManager from "./NewsManager";
import ExploreManager from "./ExploreManager";
import EmployeeManager from "./EmployeeManager";
import CardPoolManager from "./CardPoolManager";
import NewBossOrderManager from "./NewBossOrderManager";
import WindowHelper from "../Helper/WindowHelper";
import MineAndRaceShopManager from "./MineAndRaceShopManager";
import ChallengePassManager from "./ChallengePassManager";
import Global from "../Utils/Global";
import SkinManager from "./SkinManager";
import YearBeastManager from "./YearBeastManager";
import EnemyManager from "./EnemyManager";
import NewYearManager from "./NewYearManager";
import StatisticsManager from "./StatisticsManager";
import { Debounce } from "../Framework/Decorator";
import GodManager from "./GodManager";
import RadarManager from "./Radar/RadarManager";
import PackManager from "./Pack/PackManager";
import TalentEffectManager from "./TalentEffectManager";
import NewbieTaskManager from "./NewbieTaskManager";
import SaveDataHelper from "../Helper/SaveData/SaveDataHelper";
import ChargeManager from "./Pack/ChargeManager";
import MaterialTransformManager from "./MaterialTransformManager";
import TowerChallengeManager from "./TowerChallengeManager";
import CumulativeRechargeManager from "./CumulativeRechargeManager";
import AncientTreeManager from "./AncientTree/AncientTreeManager";
import WarOrderManager from "./WarOrderManager";
import NewPlayerSevenDayManager from "./NewPlayerSevenDayManager";
import SalesStationManager from "./SalesStationManager";
import WheelSurfManager from "./WheelSurfManager";
import BanquetManager from "./BanquetManager";
import IntegralChestManager from "./IntegralChestManager";
import GameSimpleDataCacheManager from "./GameSimpleDataCacheManager";
import ManorManager from "./ManorManager";
import ExchangeTaskManager from "./ExchangeTaskManager";
import ForceGuideManorManager from "./ForceGuideManorManager";
import CatVendorMandager from "./CatVendorMandager";
import HeroCollectionManager from "./HeroCollectionManager";

export default class GameDataManager {
    private static _instance: GameDataManager;

    public static get s_instance(): GameDataManager {
        if (!GameDataManager._instance) {
            GameDataManager._instance = new GameDataManager();
        }
        return GameDataManager._instance;
    }

    private configPool: ConfigPool = new ConfigPool();
    private playerId: string;
    private serverData;
    private userId: string;
    private now: number = 0;
    private setting: { music: boolean, effect: boolean };
    private performTimePass = 0;
    public dataInited = false;

    constructor() {
        window["GTable"] = this.configPool;
        this.playerId = SaveLocalDataConfigHelper.s_instance.getDataItem(GameDef.PlayerId);
        if (this.playerId == null) {
            this.playerId = SDKManager.s_instance.getDeviceId();
            SaveLocalDataConfigHelper.s_instance.saveDataItem(GameDef.PlayerId, this.playerId);
        }
        this.setting = SaveLocalDataConfigHelper.s_instance.getDataItem(GameDef.GameSetting) || { music: true, effect: true };
        if (cc) {
            cc['GameMgr'] = this;
        }
    }
    //实例化Manager，防止数据丢失

    initData() {
        GameDef.isBeginInitData = true
        console.log("初始化数据");
        DialogueHelper.s_instance;
        NodePoolManager.s_instance;
        FormulaManager.s_instance.initData();
        OrderManager.s_instance;
        GuidanceManager.s_instance;
        FacilityManager.s_instance.initData();
        KnapsackManager.s_instance;
        MaterialShopManager.s_instance;
        MineManager.s_instance;
        MissionManager.s_instance;
        MissionManualManager.s_instance;
        PlayerManager.s_instance;
        PlayerManager.s_instance.DataFix();
        MissionManualManager.s_instance.checkInitData();
        // MissionManualManager.s_instance.AchievementDemandFix();
        MissionManager.s_instance.MissionDemandFix();
        PropertyManager.s_instance;
        BattleManager.s_instance;
        CollectionManager.s_instance;
        ForceGuideManager.s_instance;
        ForceGuideManorManager.s_instance;
        GuidanceManager.s_instance;
        MaterialShopManager.s_instance;
        TreasureChestManager.s_instance;
        NewsManager.s_instance;
        ExploreManager.s_instance;
        HeroCollectionManager.s_instance;
        EmployeeManager.s_instance;
        CardPoolManager.s_instance;
        NewBossOrderManager.s_instance;
        MineAndRaceShopManager.s_instance;
        ChallengePassManager.s_instance;
        SkinManager.s_instance;
        YearBeastManager.s_instance;
        EnemyManager.s_instance;
        NewYearManager.s_instance;
        GodManager.s_instance;//神像
        RadarManager.s_instance;//雷达
        PackManager.s_instance;
        TalentEffectManager.s_instance;
        NewbieTaskManager.s_instance;
        ChargeManager.s_instance;
        StatisticsManager.s_instance;  // 统计模块，最后初始化
        NewYearManager.s_instance//.refDailyMission();
        this.refreshTime();
        FormulaManager.s_instance.checkUnlockDelete();
        BattleManager.s_instance.dataFix();
        FacilityManager.s_instance.dataFix();
        MaterialTransformManager.s_instance;
        CumulativeRechargeManager.s_instance;
        TowerChallengeManager.s_instance;
        AncientTreeManager.s_instance;
        WarOrderManager.s_instance;
        NewbieTaskManager.s_instance.dataFix();
        SalesStationManager.s_instance;
        NewPlayerSevenDayManager.s_instance;
        WheelSurfManager.s_instance;
        BanquetManager.s_instance;
        IntegralChestManager.s_instance;
        GameSimpleDataCacheManager.s_instance;
        ExchangeTaskManager.s_instance;
        CatVendorMandager.s_instance;

        this.dataInited = true;
        ManorManager.s_instance;
        console.log("初始化数据完成");
    }

    setUserId(data) {
        this.userId = data;
    }

    getUserId() {
        return this.userId;
    }

    getConfigPool(): ConfigPool {
        return this.configPool;
    }

    setDateNow(data) {
        this.performTimePass = 0;
        this.now = data;
        console.log("时间刷新", this.now);
    }

    // 服务器时间，20秒刷新一次
    getDateNow(): number {
        return this.now + GameDef.Debug.timeOffset;
    }

    refreshTime() {
        NetworkManager.getServerTime().then((data) => {
            this.now = data;
            this.performTimePass = 0;
            console.log("时间刷新", this.now);
        }).catch(() => {
            if (Global.s_instance.isNeedReLink()) {
                WindowHelper.s_instance.openWnd("ReLink");
            }
        })
    }

    NetWordCheck(succ?: Function) {
        console.log("check network");
        NetworkManager.getServerTime().then((data) => {
            if (succ) succ();
        }).catch(() => {
            WindowHelper.s_instance.openWnd("ReLink");
        })
    }

    addPerformTime(time: number) {
        this.performTimePass += time;
    }

    // 服务器刷新时间，会根据准确的服务器时间加上update进行偏移计算
    getPerformTime() {
        return this.getDateNow() + this.performTimePass;
    }

    getPerformIntSecond() {
        let _performTime = this.getPerformTime();
        return _performTime - (_performTime % 1000);
    }

    getSDKManager() {
        return SDKManager.s_instance;
    }

    getDeviceId() {
        return this.playerId;
    }

    checkSystemOpen(id: number): boolean {
        const tbl = GameDataManager.s_instance.getConfigPool().getSystemUnlockTblById(id);
        const isUnlock = MissionManager.s_instance.isMissionComplete(tbl.MissionId[0]);
        return isUnlock;
    }

    getMusicSwitch(): boolean {
        return this.setting.music;
    }

    getEffectSwitch(): boolean {
        return this.setting.effect;
    }

    setMusicSwitch(flag: boolean) {
        this.setting.music = flag;
        if (flag) {
            SoundTool.playMusic(GameDef.SoundBgm, true);
        } else {
            SoundTool.stopMusic();
        }
        SaveLocalDataConfigHelper.s_instance.saveDataItem(GameDef.GameSetting, this.setting);
    }

    setEffectSwitch(flag: boolean) {
        this.setting.effect = flag;
        SaveLocalDataConfigHelper.s_instance.saveDataItem(GameDef.GameSetting, this.setting);
    }

    getHamsterOrderMax(): number {
        let tbl = this.getConfigPool().getSystemUnlockTblById(9001);

        for (let i = 0; i < tbl.MissionId.length; i++) {
            if (!MissionManager.s_instance.isMissionComplete(tbl.MissionId[i])) {
                return i;
            }
        }
        return 4;
    }

    @Debounce(100)
    saveToServer() {
        // 存档接口v2
        SaveDataHelper.s_instance.save();
    }

    // 存档接口v2
    saveToServerNoDelay() {
        SaveDataHelper.s_instance.save();
    }

    release() {
        BattleManager.release();
        CardPoolManager.release();
        CollectionManager.release();
        EmployeeManager.release();
        ExploreManager.release();
        FacilityManager.release();
        FormulaManager.release();
        ForceGuideManager.release();
        GuidanceManager.release();
        KnapsackManager.release();
        MaterialShopManager.release();
        MineManager.release();
        MissionManager.release();
        MissionManualManager.release();
        NewBossOrderManager.release();
        NewsManager.release();
        PlayerManager.release();
        OrderManager.release();
        PropertyManager.release();
        TreasureChestManager.release();
        VersionManager.release();
        BaseMgr.Mgrs = [];
        GameDataManager._instance = null;
        ChallengePassManager.release();
        SkinManager.release();
        YearBeastManager.release();
        EnemyManager.release();
        NewYearManager.release();
    }
}

declare global {
    /** 游戏配置表 */
    const GTable: ConfigPool;
}
