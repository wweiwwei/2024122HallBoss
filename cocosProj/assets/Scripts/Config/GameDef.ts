import PlatformConfig from "./PlatformConfig";

export default class GameDef {

    static isBeginInitData = false
    // 该配置会从服务器获取，此处修改无效
    static serverConfig = {
        forceRemoveUpdateCache: true, // 强行移除热更缓存的标记
        forceRemoveMark: "1", // 本次强行移除标志
        snkWechatOrderStamp: 0, // snk微信支付新逻辑启用的订单时间戳
    }

    static SystemInclude = {
        ForceGuide: true, //强引导
        ManorForceGuide: true, //庄园强引导
        ManorForceGuideBeginStamp: 1679241600000, // 在这个时间戳以前达到财富自由称号的玩家都不会开启庄园引导
        Charge: true, //充值系统
        ThrowError: false, //抛出异常
        NetWorkSaveFirst: true, //网络存档优先
        IsHotUpdate: true, //是否开启热更
        CdKey: true, // 兑换码功能
        ChargeRecover: true, // 充值订单恢复功能
        ClipData: true, //剪贴板功能
        Carnival: true, //嘉年华
        SaveToServerTime: 60, //数据更新间隔（上报服务器）
        isIntelligent: false, // 达人
        cumulativeRecharge: true, // 累充
        peakArean: true,
        banquet: true,//宴会入口
        warOrder: true,
        serverSettlement: false, // 服务器结算
        rightBtnsShrinkShowCount: 4,//右侧边栏收起模式下最多展示几个icon（不计客服相关按钮）
        LeftBtnsShrinkShowCount: 4,//左侧边栏收起模式下最多展示几个icon（不计相关按钮）
        facilityDecorate: true,//建筑装饰页面入口
        employeePet: true,//员工宠物入口
        Manor: true,//庄园入口
        surmount2: true,//二次突破入口
        isResetManorAndguide: false,//是否重置庄园和庄园引导
        /** 是否读取远程表 */
        get loadRemoteTable(): boolean {
            return !(GameDef.isBrowserTest ||
                cc.sys.platform == cc.sys.WECHAT_GAME ||
                cc.sys.platform == cc.sys.BYTEDANCE_GAME ||
                GameDef.SystemInclude.isIntelligent ||
                PlatformConfig.serverCode == "loongcheer")
        },
        isRelease: PlatformConfig.NativePackageCfg.isNewPackage,  //是否是正式服
        serverCode: PlatformConfig.serverCode, // 服务器类型 test，domestic，loongcheer
        isShowLog: true, //是否展示log
        MiniGameCfg: 0,//新手小游戏0关闭，1开启且不可跳，2开启可跳过。浏览器测试模式下使用此配置。
    }

    static get isBrowserTest() {
        return CC_PREVIEW
    }

    static get remoteVersion(): string { return (HandsomeMiniGameSDK._platform > 0 || cc.sys.platform === cc.sys.WECHAT_GAME) ? PlatformConfig.miniVersion : PlatformConfig.remoteVersion }
    // oppo的提审包版本，每次打提审包把版本号加一下
    static oppoPackVersion: number = 2

    static Debug = {
        showAllTree: false, //即使没到等级也显示所有科技，不需要清数据，设置之后立即生效
        unlimitDomitory: false, //宿舍上限100，不需要清数据，设置之后立即生效
        unlimitSignIn: false, //签到奖励获取不受限制
        quickManufacture: false, //制作食物时间减少为1秒，设置后立即生效
        testButton: false, //设置窗口的测试按钮显示，设置后立即生效
        unlimitEmployeeFrag: false, //员工初始999碎片
        whosyourdaddy: false, //战斗力100倍
        unlimitPower: false, //员工体力恢复1000倍
        loadTestSaveData: false, //读取测试用存档
        loadPlayerData: false, //读取玩家存档，这个选项开启时会取消向服务器存档，这个设置关闭时一定要清数据，避免影响玩家存档
        timeOffset: 0, //增加的时间（毫秒），用于测试延时功能
        btVersion: false, //测试用, 需要清数据刷新，初始满级科技，全建筑，大量金钱，钻石，奖杯，所有物品
        drawcall: false, //DrawCall测试模式，开启后点击设施会消失
        touch: false, //主场景拖动debug模式 
        GM: false, //gm系统
    }
    // static fristEnterManor: number[] = [1000016, 1];//首次进入庄园赠送物品,id|数量|id数量,不会弹窗，直接给

    static PlayerData: string = "HelloBoss_PlayerData";
    static StaffData: string = "HelloBoss_StaffData";
    static FacilityData: string = "HelloBoss_FacilityData";
    static KnapsackData: string = "HelloBoss_KnapsackData";
    static FormulaData: string = "HelloBoss_FormulaData";
    static OrderData: string = "HelloBoss_OrderData";
    static BossOrderData: string = "HelloBoss_BossOrderData";
    static MissionData: string = "HelloBoss_MissionData";
    static NewPlayerSevenDayData: string = "HelloBoss_NewPlayerSevenDayData";
    static NewsData: string = "HelloBoss_NewsData";
    static EmployeeData: string = "HelloBoss_EmployeeData";
    static EmailData: string = "HelloBoss_EmailData";
    static CardPoolData: string = "HelloBoss_CardPoolData";
    static MineData: string = "HelloBoss_MineData";
    static ExploreData: string = "HelloBoss_ExploreData";
    static GuidanceData: string = "HelloBoss_GuidanceData";
    static PlayerId: string = "HelloBoss_PlayerId";
    static GameSetting: string = "HelloBoss_GameSetting";
    static GameSetting2: string = "HelloBoss_GameSetting2";
    static MaterialObtainData: string = "HelloBoss_MaterialObtainData";
    static MissionManualData: string = "HelloBoss_MissionManualData";
    static MaterialShopData: string = "HelloBoss_MaterialShopData";
    static NewBossOrderData: string = "HelloBoss_NewBossOrderData";
    static CollectionData: string = "HelloBoss_CollectionData";
    static TreasureChestData: string = "HelloBoss_TreasureChestData";
    static IntegralChestData: string = "HelloBoss_IntegralChestData";
    static StatueData: string = "HelloBoss_StatueData";
    static ForceGuideData: string = "HelloBoss_ForceGuideData";
    static ForceGuideManorData: string = "HelloBoss_ForceGuideManorData";
    static BattleData: string = "HelloBoss_BattleData";
    static PropertyData: string = "HelloBoss_PropertyData";
    static MiniGameData: string = "HelloBoss_MiniGameData";
    static VersionData: string = "HelloBoss_VersionData";
    static RadarData: string = "HelloBoss_RadarData";
    static StatisticsData: string = "HelloBoss_StatisticsData";
    static MineAndRaceShop: string = "HelloBoss_MineAndRaceShop";
    static RaceShop: string = "HelloBoss_RaceShop";
    static MineShop: string = "HelloBoss_MineShop";
    static PackData: string = "HelloBoss_PackData";
    static ChallengePassManager: string = "HelloBoss_ChallengePassManager";
    static SkinManager: string = "HelloBoss_SkinManager";
    static TalentEffectManager: string = "HelloBoss_TalentEffectManager";
    static CumulativeRechargeManager: string = "HelloBoss_CumulativeRechargeManager";
    static NewbieTaskManager: string = "HelloBoss_NewbieTaskManager";
    static ChargeData: string = "HelloBoss_ChargeData";
    static YearBeastManager: string = "YearBeastManager";
    static EnemyManager: string = "EnemyManager";
    static NewYear: string = "NewYear";
    static AncinetTreeData: string = "HelloBoss_AncinetTreeData";
    //static EquipManager: string = "EquipManager";
    static DailyActivity: string = "DailyActivity";
    static GodData: string = "GodData_Test";
    static MaterialTransformManager: string = "HelloBoss_MaterialTransformManager";
    static TowerChallengeManager: string = "HelloBoss_TowerChallengeManager";
    static SalesStationManager: string = "HelloBoss_SalesStationManager";
    static WarOrderManager: string = "HelloBoss_WarOrderManager";
    static BanquetManager: string = "HelloBoss_BanquetManager";
    static ExchangeTaskManager: string = "HelloBoss_ExchangeTaskManager";
    static CatVendorTaskManager: string = "HelloBoss_CatVendorTaskManager";
    static GameSimpleDataCacheManager: string = "HelloBoss_GameSimpleDataCacheManager";

    static MineMaxPower: number = 180; //挖矿最大体力
    static MineVideoPowerRecover: number = 60; //挖矿视频恢复体力
    static MineMaxItemPower: number = 300; //挖矿能够通过物品恢复的体力上限，基本用不到了
    static MinePowerRecoverInterval: number = 120000; //挖矿体力恢复间隔
    static MinePowerVideoTime: number = 5; //挖矿视频恢复体力次数
    static MineItemVideoTime: number = 10; //挖矿道具视频次数，挖矿道具已废弃

    static TrophyConstant: number = 50; //奖杯奖励的基础值

    static facebookNum: string = "Facebook粉專：HelloBossGame";
    static facebook: string = "HelloBossGame"; // 复制到粘贴板的内容

    //
    /**
     * 填写国内渠道号以便适配群号
     * 
     */
    static QQ = {
        "Test": {
            Channel: 99,
            qqNum: "官方群:703126438，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "703126438",
        },
        "boss": {
            Channel: 3,
            qqNum: "官方群:703126438，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "703126438",
        },
        "city": {
            Channel: 4,
            qqNum: "官方群:641839143，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "641839143"
        },
        "wechatGame": {
            Channel: 5,
            qqNum: "官方群:219117684，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "219117684"
        },
        "ios": {
            Channel: 6,
            qqNum: "官方群:667829924，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "667829924"
        },
        "softCore": {
            Channel: 7,
            qqNum: "官方群:432909815，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "432909815"
        },
        "hardCore": {
            Channel: 8,
            qqNum: "官方群:432909815，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "432909815"
        },
        "animalIOS": {
            Channel: 9,
            qqNum: "官方群:1025729855，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "1025729855"
        },
        "bossBaize": {
            Channel: 10,
            qqNum: "官方群:874268026，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "874268026"
        },
        "bytedanceGame": {
            Channel: 5,
            qqNum: "官方群:219117684，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "432909815"
        },
        "googlePlay": {
            Channel: 11,
            qqNum: "官方群:219117684，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "432909815"
        },
        "newAnimal": {
            Channel: 12,
            qqNum: "官方群:1025729855，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "1025729855"
        },
        "YouYi": {
            Channel: 13,
            qqNum: "官方群:1025729855，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "1025729855"
        },
        "YouYiIOS": {
            Channel: 14,
            qqNum: "官方群:1025729855，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "1025729855"
        },
        "YouYiWeChat": {
            Channel: 15,
            qqNum: "官方群:1025729855，领取最新福利码。",
            email: "客服联系邮箱：lijiacan@handsome.fun",
            emailNum: "lijiacan@handsome.fun",
            qq: "1025729855"
        }
    };

    static FacilityPrefabDirOrigin: string = "Prefabs/Facility/";
    static SoundDir: string = "Sounds/";

    static get ManorBuildingImgDir(): string { return `${(PlatformConfig.miniGameType === "meituan" || HandsomeMiniGameSDK._platform > 0 || cc.sys.platform === cc.sys.WECHAT_GAME) ? "resources/" : ""}Manor/Textures/Building/` }
    static get ManorBuildingIconDir(): string { return `${(PlatformConfig.miniGameType === "meituan" || HandsomeMiniGameSDK._platform > 0 || cc.sys.platform === cc.sys.WECHAT_GAME) ? "resources/" : ""}Manor/Textures/Icon/build/` }
    static get ManorBuildingPrefabDir(): string { return `${(PlatformConfig.miniGameType === "meituan" || HandsomeMiniGameSDK._platform > 0 || cc.sys.platform === cc.sys.WECHAT_GAME) ? "resources/" : ""}Manor/Prefabs/Building/` }

    static AngleImg: string = "resources/Textures/DynamicTextures/angle/";
    static TalentEffImg: string = "resources/Textures/DynamicTextures/part3/TalentIcon/";
    static JingsawImg: string = "resources/Textures/DynamicTextures/spring/";
    static MaterialTexDir: string = "resources/Textures/DynamicTextures/part1/Materials/";
    static MakeTagTexDir: string = "resources/Textures/DynamicTextures/part2/MakeTagIcon/";
    static FacilityTagTexDir: string = "resources/Textures/DynamicTextures/part2/FacilityTag/";
    static FacilityPrefabDir: string = "resources/Prefabs/Facility/";
    static NewPlayerSevenDayMissionThemeyPrefabDir: string = "resources/Prefabs/SevenDayTheme/";
    static EmployeeIconTexDir: string = "resources/Textures/DynamicTextures/part1/EmployeeIcon/";
    static SkillTexDir: string = "resources/Textures/DynamicTextures/part2/Skill/";
    static SpineTexDir: string = "resources/Spine/";
    static ChestSpineDir: string = "resources/ChestSpine/";
    static MissionIconTexDir: string = "resources/Textures/DynamicTextures/part3/MissionIcon/";
    static TalentIconTexDir: string = "resources/Textures/DynamicTextures/part1/Employee/";
    static LvIconTexDir: string = "resources/Textures/DynamicTextures/part2/LvIcon/";
    static DialogIconTexDir: string = "resources/Textures/Dialog/GuideDialog/";
    static TreasureChestTexDir: string = "resources/Textures/DynamicTextures/part1/Materials/";
    static CurrencyTexDir: string = "resources/Textures/DynamicTextures/part1/Currency/";
    static ExploreMapDir: string = "resources/Textures/DynamicTextures/ExploreMap/";
    static ChargeGiftTexDir: string = "resources/Textures/DynamicTextures/part2/StoreGift/";
    static SkinImg: string = "resources/Textures/Dialog/FacilityDetail/skin/";
    static Topup: string = "resources/Textures/Dialog/Topup/";
    static God: string = "resources/Textures/DynamicTextures/God/";
    static Employee: string = "resources/Textures/DynamicTextures/part1/Employee/";
    static Chest: string = "resources/Textures/DynamicTextures/part3/Chest/";
    static PackBannerDir: string = "resources/Textures/DynamicTextures/Pack/banners/";
    static PackTitleDir: string = "resources/Textures/DynamicTextures/Pack/title/";
    static ActivityDir: string = "resources/Textures/DynamicTextures/Activity/";
    static FundDir: string = "resources/Textures/Dialog/Fund/";
    static MainEntranceDir: string = "resources/Textures/DynamicTextures/part3/MainEntrance/"; // 日常活动
    static LargeImgDir: string = "resources/Textures/DynamicTextures/LargeImg/";
    static AncientTreeDir: string = "resources/Textures/DynamicTextures/AncientTree/"
    static NewPlayerPackageDir: string = "resources/Textures/DynamicTextures/part3/NewPlayerPackage/";

    static OneMinute: number = 60000;
    static TwoMinute: number = 120000;
    static ThreeMin: number = 180000;
    static FiveMin: number = 300000;
    static TenMinute: number = 600000;
    static TwentyMinute: number = 1200000;
    static ThirtyMinute: number = 1800000;
    static OneHour: number = 3600000;
    static TwoHour: number = 7200000;
    static FourHour: number = 14400000;
    static EightHour: number = 28800000;
    static OneDay: number = 86400000;

    static CaveWidth: number = 160;
    static CaveHeight: number = 210;
    static CaveColumn: number = 11;
    static CaveRow: number = 12;

    static RewardEffectCount: number = 8;

    static SoundBgm: string = "sound_bgm";
    static SoundBuild: string = "sound_build";
    static SoundOpenWnd: string = "sound_open_wnd";
    static SoundCloseWnd: string = "sound_close_wnd";
    static SoundMineBgm: string = "sound_mining_bgm";
    static SoundMineKnock: string = "sound_mining_knock";
    static SoundToast: string = "sound_toast";
    static SoundClick: string = "sound_click";
    static SoundGetMan: string = "sound_getman";
    static SoundReward: string = "sound_reward";
    static SoundUnlockFloor: string = "sound_unlockfloor";
    static SoundNewEmployee: string = "sound_new_employee";
    static SoundKnowledge: string = "sound_knowledge";
    static SoundTurnPage: string = "sound_fanye";
    static SoundFacilityLevelUp: string = "sound_flevelup";
    static SoundCard: string = "sound_card";
    static SoundFight: string = "sound_fightbgm";
    static SoundCloseCurtain: string = "sound_chuanlianhe";
    static SoundOpenCurtain: string = "sound_chuanliankai";
    static SoundBattleReady: string = "sound_ready";
    static SoundUnlockCave: string = "sound_unlock_cave";
    static SoundBattle: string = "sound_battle";
    static SoundDefeat: string = "sound_defeat";
    static SoundFiveDraw: string = "sound_five_draw";
    static SoundGoldCard: string = "sound_gold_card";
    static SoundNormalCard: string = "sound_normal_card";
    static SoundPurpleCard: string = "sound_purple_card";
    static SoundSingleDraw: string = "sound_single_draw";
    static SoundVictory: string = "sound_victory";

    static DormitoryCapacity = 1; //宿舍基础容量
    static LargeDormitoryCapacity = 2; //大宿舍基础容量
    static BaseDormitory = 2; //初始员工上限

    static typeICardUp: number = 1000; // 第一类月卡增加产量buff
    static typeIICardUp: number = 1000; // 第一类月卡减少原料buff
    static exp_stone_tips_pro: number = 3; // 经验石礼包推送概率（10为100%）
    static Business_Bible_count_pro: number = 3;// 商业宝典礼包推送概率（10为100%）

    static AchievementMissionSpecialEvent = {
        AchievementWeakGuide: "AchievementWeakGuide",
        EmployeeFacilityWeakGuide: "EmployeeFacilityWeakGuide",
        HamsterOrderCount: "HamsterOrderCount",
        BattleGuide: "BattleGuide"
    }

    static SystemUnlockId = {
        materialShop: 9010,
        bossOrder: 9008,
        employee: 9003,
        news: 9009,
        signIn: 9012,
        rubbish: 9013,
        dailyMission: 9007,
        thief: 9014,
        explore: 9004,
        mine: 9005,
        takeAwayOrder: 9006,
        employeeInFacility: 9015,
        chest: 9016,
        diamondGift: 9017,
        chestEntrance: 9018,
        wishTree: 9019,
        Fund: 9020,
        cionTips: 9021,
        monthCard: 9022,
        charge: 9023,
        firstPackage: 9025,
        clearAd: 9026,
        videoDiamond: 9027,
        Race: 9029,
        Challenge: 9030,
        YearBeast: 9031,
        Enemy: 9032,
        TalentEffect: 9033,
    }

    static FacilityId = {
        Well: 140016,
        Knapsack: 140005,
        Cave: 140004,
        Chest: 140017,
        WishTree: 140018,
        Radar: 140019,
        Ruintower: 140022, //员工碎片转换
        MaterialTransform: 140020, //员工碎片转换
        MaterialConvert: 140021, //
        AncientTree: 140023, //知识古树
        SalesStation: 140025,//售卖小店
    }

    static BossOrderRequire = {
        min: 5,
        max: 15
    };

    // 战斗配置（谈判）
    static Battle = {
        enterSpeed: 1400, //角色进场速度
        leaveSpeed: 1400, //角色离场速度
        battleDuration: 0.1, //战斗持续时间
        initOffset: 500, //角色离场和入场的位移量
        cycle: 0.2, //角色大小变化周期
        maxScaleY: 2.85, //最大scale，原始为2.75
        minScaleY: 2.65 //最小scale，原始为2.75
    }

    static CardPool = {
        recruitStaffCount: 59,// 抽卡每累积60次必出橙(60-1)
        Guarantee: 25, //保底金卡数量
        Single: 220, //单抽钻石价格
        FiveDraw: 1100, //五连抽钻石价格
        TheDraw: 2000, //十连抽钻石价格
        oneHundredDraw: 20000, //十连抽钻石价格
        FragRange: [1, 3], //碎片范围
        free: "gkey_3898",
        half: "gkey_5340",
        normal: "gkey_4523"
    }

    static expStoneId = 30010;
    static bookId = 30013;
    static mineCointId = 30015;
    static ticketId = 30019;
    static skillLockId = 30020;
    static skillTicketId = 30059;
    static DewId = 30064;
    static ManorDewId = 30093; // 庄园露水id
    static ManorSunId = 30092; // 庄园阳光id
    static ManorBlanketId = 30094; // 庄园围巾id
    static ManorSprayId = 30095; // 庄园喷雾id
    static ManorPlantCostId = [30096, 30098, 30097] // 庄园种植植物消耗物品，除虫，营养，水
    static ManorPetCostId = [30099, 30101, 30100] // 庄园培养宠物消耗物品，除虫，营养，水
    static ManorPetMaterialId = [30103, 30104, 30105, 30106, 30107] // 庄园宠物万能材料id
    static AncientTreeAfkRewardIds = [2, 30068, 30067]; //古树挂机奖励id
    static AncientTreeAfkSettlementInterval = 300000; //古树挂机奖励刷新间隔
    static AncientTreeDailyWaterLimit = 3; //古树每日浇水次数限制
    // 材料获取钻石消耗
    static materialDiamondCost = [50, 75, 100, 150, 200, 250, 300, 350, 400, 450, 500]

    static BossOrderStageScaler = [1, 1.1, 1.2, 1.3];
    static BossOrderMaxCountPerDay = 3;

    static todayFreeCionVideoCount: number = 5; // 每日金币视频领取次数

    static MaterialShopConst = {
        freeFreshCount: 3,
        refreshInterval: 7200000,
        discountRange: [0.1, 0.5],
        discountItemCount: [1, 2],
        videoItemCount: [1, 2],
        refreshDiamondRequire: 20
    }
    static MaterialVideoObtainCount = 10;
    static Spe_Mat_Arr = [30005, 30006, 30007, 30008, 30009]
    static RomanNum: Array<string> = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
    static employeeOnScene = {
        moveSpeed: 70, //场上员工移动速度
        changeFloor: 0.3, //更换楼层的概率
        idle: 0.3, //待机概率
        move: 0.4, //在本层闲逛概率
        idleDuration: 3, //单次待机时长（秒）
        talk: 0.3, //角色相遇时交谈的概率(角色在待机状态或者闲逛状态可以触发交谈，上下楼状态不会触发)
        talkColdDown: 30 //角色相遇后（无论触发对话成功或者失败）多长时间不会触发对话（秒）
    }
    static Passer = {
        interval: 5, //刷新地面路人的间隔(秒)
        probability: 0.5, //刷新时出现新路人的概率
        maxCount: 5, //同时在场的路人数量
        minSpeed: 80, //路人最小速度
        maxSpeed: 120 //路人最大速度
    }
    static missionTree = {
        top: 100, //科技树顶部间距
        bottom: 0, //科技树底部间距
        width: 150, //左右层级间距
        height: 250 //上下层级间距
    }

    static talentTree = {
        top: 100, //科技树顶部间距
        bottom: 0, //科技树底部间距
        width: 150, //左右层级间距
        height: 250 //上下层级间距
    }
    // 许愿树
    static wishTreeLayout = {
        top: 320, //顶部间距
        bottom: 100, //底部间距
        width: 300, //左右层级间距
        height: 400 //上下层级间距
    }
    //垃圾参数
    static rubbish = {
        interval: [30, 30], //垃圾刷新间隔（秒）
        count: [1, 3], //每次刷新的垃圾数量范围
        maxCount: 20, //同时在场的最大垃圾数量
        pickTime: 5, //员工捡垃圾读条时间
        pickColdDown: 10, //员工遇到垃圾后（无论扫没扫垃圾）多长时间不会触发清扫垃圾（秒）
        DiamondLimit: 50, //每天钻石上限
        NailLimit: 50, //钉子上限
        HammerLimit: 50 //锤子上限
    }
    // 小偷参数
    static Thief = {
        interval: [120, 300], //小偷刷新间隔（秒）
        life: [15, 30], //小偷生命值上限
        normalSpeed: 70, //小偷常规速度
        runSpeed: 105, //小偷跑步速度
        changeFloor: 0.5, //小偷行动中切换楼层的概率
        DiamondLimit: 50, //每天钻石上限
        NailLimit: 50, //钉子上限
        HammerLimit: 50, //锤子上限
        hitColdDown: 10 //员工遇到小偷后（无论是否打了）多长时间不会触发打小偷（秒）
    }
    // 古井
    static Mine = {
        DiamondLimit: 50, //每天钻石上限
        NailLimit: 50, //钉子上限
        HammerLimit: 50, //锤子上限
        resetRequire: 50, //重置层数需要的钻石
        resetFloor: 500, //多少层以后显示重置按钮
        battleDelay: 2, //自动战斗延迟（秒）
    }
    // 探险参数
    static Explore = {
        DiamondLimit: 50, //每日钻石上限
        VideoTime: 10, //每日视频加速次数
        FreeRefresh: 3 //每日免费刷新次数
    }
    static DiamondGift = {
        BaseDiamond: 50, //礼包基础钻石
        Count: 5, //每天礼包次数限制
        Interval: [120000]//礼包间隔时间（毫秒）
    }
    // 开发者的报恩
    static RewardVideo = {
        desc: "观看视频x次可领取",
        daily: 10, //每天可以看视频次数的上限
    }
    static AccVideoDiamond = {
        3: 30,
        5: 70,
        10: 150
    }
    static orderSetting = {
        hamsterOrderInterval: 5, //地鼠订单间隔（秒）
    }
    static BossOrderConfig = {
        Interval: 30, //订单刷新间隔（秒）
        Count: 30, //每天老总订单的数量
        Activity: 5, //每单获取的活跃度
        PriceUpProbability: 0.2,//高价订单概率
        PriceUpRange: [10, 40],//订单涨价范围（百分比）
        TitleStr: "x的大订单"//标题的文本模板，x为员工名字
    }

    // 员工参数
    static EmployeeConst = {
        FirstPackage: 14001, //首充礼包赠送角色ID
        PowerRecoverInterval: 300000, //体力恢复间隔（毫秒）
        FacilityPowerCostInterval: 30000, //入驻设施体力消耗间隔（毫秒）(未生效)
        ExplorePowerCostInterval: 30000, //探险体力消耗间隔（毫秒）
        resetPropertyRequire: 50,
        resetSkillRequire: 50,
        timeNurseGift: 14006,
        costReNameDiamond: 50,// 修改名字花费钻石
        strengthAttack: 35, //每点力量的攻击力
        witCrit: 3, //每点智力增加的暴击万分比
        speedAgility: 3, //每点速度增加闪避万分比
        monsterDefautAttack: 0.11, //怪物默认攻击系数（谈判*系数=攻击）
    }

    static buffStringBreath = {
        DurationToMin: 1,//从不透明到透明的时间（秒）
        DurationToMax: 1,//从透明到不透明的时间（秒）
        MinOpacity: 120, //最小不透明度 0为完全消失
        MaxOpacity: 255, //最大不透明度 255最大
        easingType: 'sineInOut' //缓动曲线类型，可填参数参考https://docs.cocos.com/creator/api/zh/classes/Easing.html
    }
    // 制作飞入参数
    static makeEffet = {
        totalTime: 0.5, //曲线飞入时间
        highOffset: 600, //高度偏移量（贝塞尔曲线中点相对于终点的y值）
        easingType: 'sineOut' //缓动曲线类型，可填参数参考https://docs.cocos.com/creator/api/zh/classes/Easing.html
    }
    // 开宝箱动画参数
    static chestRewardAnim = {
        OpenDuration: 0.1, //宝箱奖励飞出时间
        OpenY: 800, //宝箱奖励向上位移距离
        OpenEasingType: 'sineOut', //宝箱奖励向上飞出缓动类型
        EndDuration: 0.5, //最后宝箱整体向上位移的时间
        EndY: 700, //最后宝箱整体向上位移的距离
        EndEasingType: 'sineOut' //最后宝箱整体向上位移的缓动类型
    }
    // 默认标签红色
    static defaultLabelRed = cc.color(255, 35, 35);
    // 第三层解锁的任务ID
    static FirstFloorUnlock = 220023;

    // 员工最大属性值
    static maxProperty = 550;

    static MaterialGiftWeight = 3;
    // 订单系数
    static OrderCoefficient = {
        //金币
        Coin: {
            1: 1, //地鼠订单系数
            2: 1.5, //外卖订单系数
            3: 2 //老总订单系数
        },
        //奖杯
        Trophy: {
            1: 1, //地鼠订单系数
            2: 1.5, //外卖订单系数
            3: 2 //老总订单系数
        }
    }

    // 订单刷新权重，最左边代表最新解锁的菜的权重
    static FormulaWeights = {
        1: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], //地鼠订单
        2: [2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1], //外卖订单
        3: [2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1], //老总订单
        4: [2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1], //探险笔记
        5: [2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1], //饕餮需求
    }

    static RaceConfig = {
        initCoin: 500000, //嘉年华初始金币
        initSlot: 4, //嘉年华初始做菜槽
        battlePowerCost: 50, //战斗体力消耗
        caveLimit: 3, //玩家最大可占领矿洞数量
        slotUpgradeCost: [0, 0, 0, 0, 50000, 300000, 600000, 1000000], // 升级做菜槽的消耗
        StageTargetOpen: [0, 3600000 * 12, 3600000 * 28],// 阶段目标开始第一阶段为0(换算为毫秒)
        // StageTargetOpen: [0, 5*60000, 10*60000],// 测试
        registerCost: 1000000, // 嘉年华报名消耗(乘lv)
    }
    static FreeVideoConfig = {
        Make: [0, 0], // 批量制作
        ExploreSpeedUp: 5,  // 探险加速次数
        ShopFreeUpdate: 3, // 商店免费刷新次数
        freeRecruit: 1, // 免费招募
        freeBaptizeProperty: 1,// 免费洗练属性
        freeBaptizeSkill: 1,    // 免费洗练技能
    }

    // 小游戏配置
    static miniGameConfig = {
        PowerInit: 10, //每日体力
        TipsVideoAddCount: 3, // 观看视频奖励提示次数
        GiftProgress: 2, // 通过机关给奖励
        resetLevel: 500, // 水管小游戏多少关可以重置
        resetCost: 200, // 水管小游戏重置需要多少钻石
    }

    static changebleEmployee = {
        id1: 12003,
        id2: 14014,
        id3: 14015,
    }

    //自动做菜时间及数量上限
    static AutoMakeTime = 2 * 60 * 60 * 1000;
    static AutoMakeMaxCount = 100000;

    static privilegeAutoMaxTime = 8//小时制

    static BattleEnemyGenerate = {
        enemy: {
            bas: { min: 0.85, max: 1.03 },// 外敌入侵3-10名
            high: { min: 1, max: 1.1 } // 外敌入侵1-2名
        },
        yearBeast: {
            0: { min: 0.85, max: 0.95 },//咸鱼第1轮
            1: { min: 0.9, max: 1 },//咸鱼第2轮
            2: { min: 1, max: 1.1 },//咸鱼第3轮
        }
    }

    // 战斗力计算系数
    static battlePoint = {
        life: 1, // 生命系数，公式：生命*系数
        attack: 7, //攻击系数，公式：攻击*系数
        hit: 10, //命中系数，公式：（命中万分比-10000）*系数
        agility: 10, //闪避系数，公式：命中万分比*系数
        crit: 10, //暴击系数，公式：暴击万分比*系数
        crit_immune: 10, //暴击抗性，公式：暴击抗性万分比*系数
        crit_damage: 10, //暴击伤害，公式：(暴击伤害万分比-15000)*系数
        crit_Resistance: 10, //暴击伤害减少，公式：暴击伤害减少万分比*系数
        damage_enforce: 10, //增伤系数：增伤万分比*系数
        defend: 10, //减伤系数，公式：减伤万分比*系数
    }

    //仓库免费领材料的红点提示阈值，低于阈值才会显示红点[110001, 110002, 110003, 110004, 110005]
    static KnapsackMaterialObtainConfig = {
        110001: 1000000000,
        110002: 1000000000,
        110003: 1000000000,
        110004: 1000000000,
        110005: 1000000000,
    };
    //建筑装饰上层左右解锁分别需要的消耗
    //下层，左中右解锁分别需要的消耗
    static FacilityDecorateUnlock: [number[], number[], number[], number[], number[]] = [
        [],//上层左是默认解锁的，不用填
        [0, 30000000, 30011, 300, 30012, 300],//物品id数量
        [0, 10000000, 30011, 100, 30012, 100],
        [0, 30000000, 30011, 300, 30012, 300],
        [0, 100000000, 30011, 500, 30012, 500]
    ];
    static SalesStaion = {//售卖店基本参数
        CustomGenerateMaxCountOfcounter: 3.0,//最大顾客数是柜台的倍数
        CustomChooseItemInterval: 2.0,//商品驻停进度条时间
        CustomSpeed: 100,//顾客移动速度，每秒px
    }

    //限时礼包最多弹多少次
    static giftShowMax: number = 100;

    // 新人活动
    static ActivityGatherNew = {
        Max: 300,// 通过游戏获得最大的道具值
        MaxBuy: 3,//全部礼包可以购买或者兑换最大值
        // 第一个数字和返回数字 1.咸鱼之王 2.外敌入侵 3.地鼠订单 4.老板订单 5.蜗牛订单 6.古井挖矿 7.打小偷 8.捡垃圾 一一对应
        Weight: [[1, 3], [1, 3], [1, 3], [3, 5], [10, 20], [1, 3], [1, 3], [1, 3], [1, 2]],
        Time_Day: 3, // 活动开始时间和结束时间
        ActivityGather_Des1: "新人活动",
        ActivityGather_Des2: "通过游戏中的玩法获得小树苗，小树苗可换购大量资源",
    };

    static ReShopPackageInfo: {
        [id: number]: {
            employee: number; //礼包员工
            imgIndex: number; //礼包图片
            openTime: number[]; //开启时间区间，会按两周的间隔轮替
            toggleIndex: number; //商场页面索引
            preEmployee: number; //前置员工，拥有这个员工的情况下礼包才会显示
            addTime: number; //小护士礼包解锁之后多久解锁（与上一条并行）
        };
    } = {
            2069: {
                employee: 14013,
                imgIndex: 0,
                // 4月4号到4月11号
                openTime: [1649001600001, 1649606400000],
                toggleIndex: 2, //商场的索引
                preEmployee: 14006, //雪人的前置是小护士
                addTime: 86400000,
            },
            2090: {
                employee: 14020,
                imgIndex: 1,
                // 4月11号到4月18号
                openTime: [1649606400001, 1650211200000],
                toggleIndex: 3, //商场的索引
                preEmployee: 14013, //悟空的前置是雪人
                addTime: 86400000 * 2,
            }
        }


    static CoinFacilityCapacityLimit = 360; //金币建筑容量上限（分钟）
    static NewPlayerSevenDayPointItemId = 30070; //新人七天任务的积分id

    static MAX_WheelSurfLuckyValue = 120; // 幸运水晶值

    static costPinkToLuckySpin = {
        one: 60,
        five: 300,
    }

    static ManorBlock = {
        horizontal: 30,
        vertical: 21,
        width: 65,
        height: 65,
    }

    static GlobalSiknName = new Set(["img_cave_bg", "img_stair_entranceBottom2", "img_stairimg_stair_entranceTop2", "img_cave_margin_black_left", "img_cave_margin_black_right", "img_cave_margin_double", "img_cave_underground_left", "img_cave_underground_right"
        , "img_game_cave_challenge_stair", "img_game_cave_prospect_0", "img_game_cave_prospect_1", "img_game_cave_style0_0", "img_game_cave_style0_1"
        , "img_game_cave_style0_2", "img_game_cave_style0_3", "img_game_cave_style0_4", "img_game_cave_style0_5", "img_game_cave_style0_6"
        , "img_game_cave_style0_7", "img_game_cave_style0_8", "img_stair_entranceBottom1", "img_stair_entranceTop1", "img_game_cave_challenge"]);

    // 小金库金币奖励
    static treasuryCoin = [
        1, // 初出茅庐
        5000000, // 新手老板
        10000000, // 资深老板
        20000000, // 财大气粗
        30000000, // 成功人士
        50000000, // 财富自由
        100000000, // 富甲一方
        200000000, // 富可敌国
        500000000, // 富甲天下
        1000000000, // 挥金如土，凭亿近人
    ];

    /** 头像框buff，同一组头像框取最大值，不同组头像框可以叠加 */
    static headFrameBuff = [
        [[30839, 500], [30838, 300], [30837, 200]],
        [[30831, 500], [30832, 300], [30833, 200]],
        [[30825, 500], [30826, 300], [30827, 200]],
        [[30804, 200], [30805, 100], [30806, 50]],
        [[30813, 200], [30814, 100], [30815, 50]],
        [[30819, 200], [30820, 100], [30821, 50]],
    ]

    /** 全局皮肤Buff */
    static globalSkinBuff = {
        30077: 500,
        30089: 500,
        30111: 700,
    }
}

export enum ConfigId {

}