import RaceConfirmWindow from "../../Scripts/Race/Window/RaceConfirmWindow";
import ManorCongratulationsWindow from "../Manor/Windows/ManorCongratulationsWindow";
import BanquetGroupPurchasesWindow from "./BanquetGroupPurchasesWindow";
import BanquetTaskWindow from "./BanquetTaskWindow";
import ChargeWindow from "./ChargeWindow";
import CommonRewardPreviewWindow from "./Common/CommonRewardPreviewWindow";
import CommonRuleWindow from "./Common/CommonRuleWindow";
import CommonSelectableRewardWindow from "./Common/CommonSelectableRewardWindow";
import CommonSellWindow from "./Common/CommonSellWindow";
import CommonTextWindow from "./Common/CommonTextWindow";
import SelectableChestWindow from "./Common/SelectableChestWindow";
import CommonChargeWindow from "./CommonChargeWindow";
import CommonConfirmEXWindow from "./CommonConfirmEXWindow";
import CommonConfirmWindow from "./CommonConfirmWindow";
import CommonItemConfirmWindow from "./CommonItemConfirmWindow";
import CommonItemListConfirmWindow from "./CommonItemListConfirmWindow";
import CommonReadyFightWindow from "./CommonReadyFightWindow";
import CongratulationWindow from "./CongratulationWindow";
import EmployeeSelectedWindow from "./EmployeeSelectedWindow";
import EmployeeShownWindow from "./EmployeeShownWindow";
import ExploreSelectedConfirmWindow from "./ExploreSelectedConfirmWindow";
import FieldGuideRewardWindow from "./FieldGuideRewardWindow";
import FriendDetailWindow from "./Friends/FriendDetailWindow";
import CommonFundWindow from "./Fund/CommonFundWindow";
import MaterialConvertWindow from "./MaterialConvertWindow";
import MaterialSelectWindow from "./MaterialSelectWindow";
import MaterialShopDiamondBuyConfirmWindow from "./MaterialShopDiamondBuyConfirmWindow";
import MissionWindow from "./MissionWindow";
import PeakArenaBetWindow from "./PeakArena/PeakArenaBetWindow";
import PeakArenaPreliminaryWindow from "./PeakArena/PeakArenaPreliminaryWindow";
import PeakArenaPrepareWindow from "./PeakArena/PeakArenaPrepareWindow";
import PeakArenaRecordWindow from "./PeakArena/PeakArenaRecordWindow";
import PeakArenaWindow from "./PeakArena/PeakArenaWindow";
import RankRewardWindow from "./RankRewardWindow ";
import EditSelectWindow from "./SalesStation/EditSelectWindow";
import FormulaSelectedWindow from "./SalesStation/FormulaSelectedWindow";
import SingleEmployeeSelectedWindow from "./SalesStation/SingleEmployeeSelectedWindow";
import TimePackageWindow from "./TimePackageWindow";

const WindowName = {
    MainWindow: "MainScene",
    RaceWindow: "RaceScene",

    Toast: "resources/Prefabs/Common/Toast",
    DebugToast: "resources/Prefabs/Common/DebugToast",
    RewardEffect: "resources/Prefabs/Common/RewardEffect",
    ObtainEffect: "resources/Prefabs/Common/ObtainEffect",
    MakeEffect: "resources/Prefabs/Common/MakeEffect",
    GoodsAwardEffect: "resources/Prefabs/Common/GoodsArward",
    Tip: "resources/Prefabs/Common/Tip",
    MissionIcon: "resources/Prefabs/Common/MissionIcon",
    TalentIcon: "resources/Prefabs/Common/TalentIcon",
    FacilityListItem: "resources/Prefabs/Common/FacilityListItem",
    MineBrick: "resources/Prefabs/Common/MineBrick",
    FacilityBubble: "resources/Prefabs/Common/Bubble",
    FacilityAddEmployeeBubble: "resources/Prefabs/Common/RecruitBtn",

    Facility: "resources/Windows/FacilityWindow",
    FacilityDetail: "resources/Windows/FacilityDetailWindow",
    FacilityDetailExWindow: "resources/Windows/FacilityDetailExWindow",
    FacilitySmallDetail: "resources/Windows/FacilitySmallDetailWindow",
    FacilityLevel: "resources/Windows/FacilityLevelWindow",
    FacilitySelect: "resources/Windows/FacilitySelectWindow",
    Make: "resources/Windows/MakeWindow",
    Personal: "resources/Windows/PersonalWindow",
    Knapsack: "resources/Windows/KnapsackWindow",
    BossOrder: "resources/Windows/BossOrderWindow",
    HamsterOrder: "resources/Windows/HamsterOrderWindow",
    Mission: "resources/Windows/MissionWindow",
    News: "resources/Windows/NewsWindow",
    MissionReward: "resources/Windows/MissionRewardWindow",
    ExtendSlot: "resources/Windows/ExtendSlotWindow",
    Accelerate: "resources/Windows/AccelerateWindow",
    Congratulation: "resources/Windows/CongratulationsWindow",
    MaterialDetail: "resources/Windows/MaterialDetailWindow",
    TakeawayOrder: "resources/Windows/TakeawayOrderWindow",
    Recruit: "resources/Windows/RecruitWindow",
    Employee: "resources/Windows/EmployeeWindow",
    EmployeeDetail: "resources/Windows/EmployeeDetailWindow",
    DismissalEmployee: "resources/Windows/DismissalEmployeeWindow",
    PropertyTip: "resources/Windows/PropertyTipWindow",
    SelectEmployee: "resources/Windows/SelectEmployeeWindow",
    MaterialObtain: "resources/Windows/MaterialObtainWidnow",
    MaterialDiamondObtain: "resources/Windows/MaterialDiamondObtainWidnow",
    Dialog: "resources/Windows/DialogWindow",
    OpenFloor: "resources/Windows/OpenFloorWindow",
    Message: "resources/Windows/MessageWindow",

    ExploreNote: "resources/Windows/ExploreNoteWindow",
    ExploreMissionNote: "resources/Windows/ExploreMissionNoteWindow",
    MaterialShop: "resources/Windows/MaterialShopWindow",
    MaterialShopRefreshConfirm: "resources/Windows/MaterialShopRefreshConfirmWindow",
    MaterialShopDiamondBuyConfirm: "resources/Windows/MaterialShopDiamondBuyConfirmWindow",
    Explore: "resources/Windows/ExploreWindow",
    Mine: "resources/Windows/MineWindow",
    MinePowerRecover: "resources/Windows/MinePowerRecoverWindow",
    MineAuto: "resources/Windows/MineAutoWindow",
    MineCoin: "resources/Windows/MineCoinWindow",
    MineExpStone: "resources/Windows/MineExpStoneWindow",
    MineItem: "resources/Windows/MineItemWindow",
    MissionManual: "resources/Windows/MissionManualWindow",
    DiamondUpgrade: "resources/Windows/DiamondUpgradeWindow",
    MissionDetail: "resources/Windows/MissionDetailWindow",
    RecruitDetail: "resources/Windows/RecruitDetailWindow",
    NewEmployeeDetail: "resources/Windows/NewEmployeeDetailWindow",
    Upgrade: "resources/Windows/UpgradeWindow",
    MineFacilityDetail: "resources/Windows/MineFacilityDetailWindow",
    EmployeeLevelUp: "resources/Windows/EmployeeLevelUpWindow",
    EmployeeBreakUp: "resources/Windows/EmployeeBreakUpWindow",
    SignIn: "resources/Windows/SignInWindow",
    Arrange: "resources/Windows/ArrangeWindow",
    ThiefDiamond: "resources/Windows/ThiefDiamondWindow",
    RubbishDiamond: "resources/Windows/RubbishDiamondWindow",
    Charge: "resources/Windows/ChargeWindow",
    ChargeOrigin: "resources/Windows/ChargeOriginWindow",
    MonthCardWindow: "resources/Windows/MonthCardWindow",
    MonthCardOriginWindow: "resources/Windows/MonthCardOriginWindow",
    GiftChargeWindow: "resources/Windows/GiftChargeWindow",
    ChargeGiftWindow: "resources/Windows/ChargeGiftWindow",
    FoodLevel: "resources/Windows/FoodLevelWindow",
    FoodLevelUp: "resources/Windows/FoodLevelUpWindow",
    NewFunction: "resources/Windows/NewFunctionWindow",
    EmployeePreview: "resources/Windows/EmployeePreviewWindow",
    NewBossOrder: "resources/Windows/NewBossOrderWindow",
    NewBossOrderGotoMake: "resources/Windows/NewBossOrderGotoMakeWindow",
    Chest: "resources/Windows/ChestWindow",
    ChestOpen: "resources/Windows/ChestOpenWindow",
    ChestGetReward: "resources/Windows/ChestGetRewardWindow",
    Fund: "resources/Windows/FundWindow",

    ForceGuide: "resources/Windows/ForceGuideWindow",
    FragSelectedWindow: 'resources/Windows/FragSelectedWindow',
    DiamondGift: "resources/Windows/DiamondGiftWindow",
    FreeDiamond: "resources/Windows/FreeDiamondWindow",

    Email: "resources/Windows/EmailWindow",
    EmailDetail: "resources/Windows/EmailDetailWindow",

    Option: "resources/Windows/OptionWindow",
    ResetProperty: "resources/Windows/ResetPropertyWindow",
    ResetSkill: "resources/Windows/ResetSkillWindow",
    ResetSuccess: "resources/Windows/ResetSuccessWindow",
    FirstPackage: "resources/Windows/FirstpackageWindow",
    ContinuedPackage: "resources/Windows/ContinuedPackageWindow",

    WishTree: "resources/Windows/WishTreeWindow",
    WishTreeDetail: "resources/Windows/WishTreeDetailWindow",
    FacilityWishDetail: "resources/Windows/FacilityWishDetailWindow",
    FacilityChestDetail: "resources/Windows/FacilityChestDetailWindow",

    ClearAds: "resources/Windows/ClearAdsWindow",
    ClearAdsOriWindow: 'resources/Windows/ClearAdsOriWindow',
    LuckyRewardAnimation: "resources/Windows/LuckyRewardAnimationWindow",
    Negotiation: "resources/Windows/NegotiationWindow",
    Victory: "resources/Windows/VictoryWindow",
    Defeat: "resources/Windows/DefeatWindow",
    CardRewardSettlement: "resources/Windows/CardRewardSettlementWindow",
    OpenRewardAnimation: "resources/Windows/OpenRewardAnimationWindow",
    ReadyFight: "resources/Windows/ReadyFightWindow",

    MaterialNotWindow: "resources/Windows/MaterialNotWindow",
    MaterialTransformWindow: "resources/Windows/MaterialTransformWindow",
    MaterialSelectWindow: "resources/Windows/MaterialSelectWindow",
    MaterialConvertWindow: 'resources/Windows/MaterialConvertWindow',
    EndBattle: "resources/Windows/EndBattleWindow",

    TimeEmployeeWindow: "resources/Windows/TimeEmployeeWindow",
    TimeUpgradeWindow: "resources/Windows/TimeUpgradeWindow",
    ChargeFailMessage: "resources/Windows/ChargeFailMessageWindow",
    VideoReward: "resources/Windows/VideoRewardWindow",
    RewardPackage: "resources/Windows/RewardPackageWindow",
    RewardEmployee: "resources/Windows/RewardEmployeeWindow",
    GM: "resources/Windows/GMWindow",
    GMLogin: "resources/Windows/GMLoginWindow",

    ExploreConfirm: "resources/Windows/ExploreConfirmWindow",
    MineResetConfirm: "resources/Windows/MineResetConfirmWindow",
    MineReadyFight: "resources/Windows/MineReadyFightWindow",

    FieldGuideWindow: "resources/Windows/FieldGuideWindow",
    ResetSkillSuccessWindow: "resources/Windows/ResetSkillSuccessWindow",

    AgeAppropriateWindow: "resources/Windows/AgeAppropriateWindow",

    RenameWindow: "resources/Windows/RenameWindow",
    ReplaceHeadWindow: "resources/Windows/ReplaceHeadWindow",
    ReplaceHeadFrameWindow: 'resources/Windows/ReplaceHeadFrameWindow',

    ReLink: "resources/Windows/ReLinkWindow",

    RaceOpen: "resources/Race/Windows/RaceOpenWindow",
    RaceTeamWindow: 'resources/Race/Windows/RaceTeamWindow',
    RaceFriendsWindow: 'resources/Race/Windows/RaceFriendsWindow',
    RaceConfirmWindow: 'resources/Race/Windows/RaceConfirmWindow',
    PointShop: "resources/Windows/PointShopWindow",

    CommonConfirm: "resources/Windows/CommonConfirmWindow",
    CommonItemListConfirmWindow: "resources/Windows/CommonItemListConfirmWindow",

    ExploreSelectedConfirmWindow: 'resources/Windows/ExploreSelectedConfirmWindow',
    CommonConfirmEX: "resources/Windows/CommonConfirmEXWindow",
    CommentFeedbackWindow: "resources/Windows/CommentFeedbackWindow",
    CommonItemConfirm: "resources/Windows/CommonItemConfirmWindow",
    UpGradeStarSuccessWindow: "resources/Windows/UpGradeStarSuccessWindow",
    TimeRecruitingWindow: "resources/Windows/TimeRecruitingWindow",
    RewardFourEmployeeWindow: "resources/Windows/RewardFourEmployeeWindow",

    TimePackage: "resources/Windows/TimePackageWindow",
    PrivacyWindow: "resources/Windows/PrivacyWindow",

    SceneChangeWindow: "resources/Windows/SceneChangeWindow",
    ChallengePassWindow: "resources/Windows/ChallengePassWindow",
    ChallengeReadyFightWindow: "resources/Windows/ChallengeReadyFightWindow",

    SkinConfirmWindow: "resources/Windows/SkinConfirmWindow",
    SkinSelectWindow: "resources/Windows/SkinSelectWindow ",

    HamsterOrderSum: "resources/Windows/HamsterOrderSumWindow",

    YearBeast: "resources/Windows/YearBeastWindow",

    EnemyWindow: "resources/Windows/EnemyWindow",
    EnemyAddTimes: "resources/Windows/EnemyAddTimesWindow",

    SpringFestival: "resources/Windows/SpringFestivalWindow",
    NewYear: "resources/Windows/NewYearWindow",
    NewYearRule: "resources/Windows/NewYearRuleWindow",
    JigsawGame: "resources/Windows/JigsawGameWindow",

    TimeFundWindow: "resources/Windows/TimeFundWindow",

    EmployeeAttributeDetail: "resources/Windows/EmployeeAttributeDetailWindow",
    CommonReadyFight: "resources/Windows/CommonReadyFightWindow",

    GameNoticeWindow: "resources/Windows/GameNoticeWindow",
    ExchangeWindow: "resources/Windows/ExchangeWindow",

    RecordShareWindow: "resources/Windows/RecordShareWindow",

    ArenaWindow: "resources/Windows/ArenaWindow",
    ArenaRewardWindow: "resources/Windows/ArenaRewardWindow",
    ArenaHistoryWindow: "resources/Windows/ArenaHistoryWindow",
    ArenaChallengeWindow: "resources/Windows/ArenaChallengeWindow",
    ArenaAddTimesWindow: "resources/Windows/ArenaAddTimesWindow",
    AddPhoneWindow: "resources/Windows/AddPhoneWindow",

    DailyActivityWindow: "resources/Windows/DailyActivityWindow",

    QuantityControlWindow: "resources/Windows/QuantityControlWindow",

    ArborDayWindow: "resources/Windows/ArborDayWindow",
    ArborDayFreeWindow: "resources/Windows/ArborDayFreeWindow",
    NewActivityWindow: "resources/Windows/NewActivityWindow",

    GodWindow: "resources/Windows/GodWindow",
    CreateGodWindow: "resources/Windows/CreateGodWindow",
    UpgodWindow: "resources/Windows/UpgodWindow",
    CongraGodWindow: "resources/Windows/CongraGodWindow",
    SuceessGodWindow: "resources/Windows/SuceessGodWindow",

    Radar: "resources/Windows/Radar/RadarWindow",
    RadarDetail: "resources/Windows/Radar/RadarDetailWindow",
    RadarPowerRecover: "resources/Windows/Radar/RadarPowerRecoverWindow",
    RadarSignal: "resources/Windows/Radar/RadarSignalWindow",
    RadarMap: "resources/Windows/Radar/RadarMapWindow",
    RadarRefresh: "resources/Windows/Radar/RadarRefreshWindow",
    RadarRetreat: "resources/Windows/Radar/RadarRetreatWindow",
    RadarOrder: "resources/Windows/Radar/RadarOrderWindow",
    RadarEntrance: "resources/Windows/Radar/RadarEntranceWindow",

    BatchUpGodWindow: "resources/Windows/BatchUpGodWindow",
    GodUpDetailsWindow: "resources/Windows/GodUpDetailsWindow",

    CompWindow: "resources/Windows/CompWindow",
    Comp2Window: "resources/Windows/Comp2Window",
    CommonRule: "resources/Windows/Common/CommonRuleWindow",
    CommonLongText: "resources/Windows/Common/CommonLongTextWindow",
    LogWindow: "resources/Windows/Common/LogWindow",

    CumulativeRechargeWindow: "resources/Windows/CumulativeRechargeWindow",
    PromotionRechargeWindow: "resources/Windows/PromotionRechargeWindow",
    PromotionRechargeWeekday: "resources/Windows/PromotionRechargeWeekdayWindow",
    NewbieTaskWindow: "resources/Windows/NewbieTaskWindow",
    NewbieTaskDetailWindow: "resources/Windows/NewbieTaskDetailWindow",
    TowerChallengeWindow: 'resources/Windows/TowerChallengeWindow',
    HangupRewardWindow: 'resources/Windows/HangupRewardWindow',
    TowerRewardWindow: 'resources/Windows/TowerRewardWindow',
    PeakArenaWindow: 'resources/Windows/PeakArena/PeakArenaWindow',
    PeakArenaRewardWindow: 'resources/Windows/PeakArena/PeakArenaRewardWindow',
    PeakArenaPrepareWindow: 'resources/Windows/PeakArena/PeakArenaPrepareWindow',
    PeakArenaPreliminaryWindow: 'resources/Windows/PeakArena/PeakArenaPreliminaryWindow',
    PeakArenaTrialHistoryWindow: 'resources/Windows/PeakArena/PeakArenaTrialHistoryWindow',
    PeakArenaTrialRankWindow: 'resources/Windows/PeakArena/PeakArenaTrialRankWindow',
    PeakArenaBetWindow: 'resources/Windows/PeakArena/PeakArenaBetWindow',
    PeakArenaSettlementWindow: 'resources/Windows/PeakArena/PeakArenaSettlementWindow',
    PeakArenaRecordWindow: 'resources/Windows/PeakArena/PeakArenaRecordWindow',


    WarOrderWindow: 'resources/Windows/WarOrderWindow',
    EmployeeSelectedWindow: "resources/Windows/EmployeeSelectedWindow",
    EmployeeShownWindow: 'resources/Windows/EmployeeShownWindow',
    CommonFund: "resources/Windows/Fund/CommonFundWindow",
    EmployeeSurmountWindow: 'resources/Windows/EmployeeSurmountWindow',
    AncientTree: "resources/Windows/AncientTree/AncientTreeWindow",
    CommonSelectableReward: "resources/Windows/Common/CommonSelectableRewardWindow",
    ChargeDailyBundle: "resources/Windows/Charge/ChargeDailyBundleWindow",
    SmallTreasuryWindow: "resources/Windows/Charge/SmallTreasuryWindow",
    EmployeeFormationWindow: "resources/Windows/EmployeeFormationWindow",

    SalesStationWindow: 'resources/Windows/SalesStation/SalesStationWindow',
    ComboPokedexWindow: 'resources/Windows/SalesStation/ComboPokedexWindow',
    FormulaSelectedWindow: 'resources/Windows/SalesStation/FormulaSelectedWindow',
    ManagerNominateWindow: 'resources/Windows/SalesStation/ManagerNominateWindow',
    SingleEmployeeSelectedWindow: 'resources/Windows/SalesStation/SingleEmployeeSelectedWindow',
    EditSelectWindow: 'resources/Windows/SalesStation/EditSelectWindow',
    SaleStationEmployeeWindow: "resources/Windows/SalesStation/SaleStationEmployeeWindow",
    SalesStationHangupInfoWindow: "resources/Windows/SalesStation/SalesStationHangupInfoWindow",

    CollectAwardWindow: "resources/Windows/CollectAwardWindow",
    AncientTreeEntrance: "resources/Windows/AncientTree/AncientTreeEntranceWindow",
    AncientTreeUpgradeConfirmWindow: "resources/Windows/AncientTree/AncientTreeUpgradeConfirmWindow",
    AncientTreeWaterConfirmWindow: "resources/Windows/AncientTree/AncientTreeWaterConfirmWindow",

    NewPackage: "resources/Windows/NewPlayerSevenDay/NewPackageWindow",
    NewPlayerSevenDayMissionWindow: "resources/Windows/NewPlayerSevenDay/NewPlayerSevenDayMissionWindow",
    CommonRewardPreviewWindow: "resources/Windows/Common/CommonRewardPreviewWindow",
    NewPlayerPackageWindow: "resources/Windows/NewPlayerSevenDay/NewPlayerPackageWindow",

    PlayerCommunityWindow: "resources/Windows/PlayerCommunityWindow",
    ServiceWindow: "resources/Windows/ServiceWindow",
    LevelPackageWindow: "resources/Windows/LevelPackage/LevelPackageWindow",
    NewPlayerRisePackageWindow: "resources/Windows/NewPlayerSevenDay/NewPlayerRisePackageWindow",
    SelectableChestWindow: "resources/Windows/Common/SelectableChestWindow",

    WheelSurf: "resources/Windows/WheelSurf",
    TestWindow: "resources/Windows/TestWindow",
    FriendsWindow: "resources/Windows/Friends/FriendsWindow",
    FriendDetailWindow: "resources/Windows/Friends/FriendDetailWindow",
    FriendsManagerWindow: "resources/Windows/Friends/FriendsManagerWindow",

    TestServerLoginWindow: "resources/Windows/TestServerLoginWindow",
    GMEmployeeWindow: "resources/Windows/GM/GMEmployeeWindow",
    GMSkillsWindow: "resources/Windows/GM/GMSkillsWindow",

    BanquetWindow: 'resources/Windows/BanquetWindow',
    RankRewardWindow: 'resources/Windows/RankRewardWindow',
    CommonChargeWindow: 'resources/Windows/CommonChargeWindow',
    BanquetTaskWindow: 'resources/Windows/BanquetTaskWindow',
    ExchangeTaskWindow: "resources/Windows/ExchangeTaskWindow",
    CatVendorWindow: "resources/Windows/CatVendorWindow",
    EmployerDetailWindow: 'resources/Windows/EmployerDetailWindow',

    IntegralChestWindow: 'resources/Windows/IntegralChestWindow',
    IntegralTaskDetailWindow: 'resources/Windows/IntegralTaskDetailWindow',
    CustomMaterialDetailWindow: 'resources/Windows/CustomMaterialDetailWindow',
    Combine1Window: 'resources/Windows/Combine1Window',
    Combine2Window: 'resources/Windows/Combine2Window',
    Combine3Window: 'resources/Windows/Combine3Window',
    Combine4Window: 'resources/Windows/Combine4Window',

    GreenHouseDialog: "Manor/ManorWindows/GreenHouseDialog",
    PlotUnlockWindow: "Manor/ManorWindows/PlotUnlockWindow",
    ManorCongratulationsWindow: "Manor/ManorWindows/ManorCongratulationsWindow",
    WorkbenchDialog: "Manor/ManorWindows/WorkbenchDialog",
    ManualWindow: "Manor/ManorWindows/ManualWindow",
    ManualDetailWindow: "Manor/ManorWindows/ManualDetailWindow",
    ManorDetailsWindow: "Manor/ManorWindows/ManorDetailsWindow",
    ManorBuildWindow: "Manor/ManorWindows/ManorBuildWindow",
    ManorBuildDetailWindow: "Manor/ManorWindows/ManorBuildDetailWindow",
    ManorShopWindow: "Manor/ManorWindows/ManorShopWindow",
    ManorBouquetDetailWindow: "Manor/ManorWindows/ManorBouquetDetailWindow",
    ManorPetDetailWindow: "Manor/ManorWindows/ManorPetDetailWindow",
    GreenHouseUnlockWindow: "Manor/ManorWindows/GreenHouseUnlockWindow",
    PetUpgradeDetailWindow: "Manor/ManorWindows/PetUpgradeDetailWindow",
    PetUpgradeWindow: "Manor/ManorWindows/PetUpgradeWindow",
    PetCongratsWindow: "Manor/ManorWindows/PetCongratsWindow",
    PetOneClickWindow: "Manor/ManorWindows/PetOneClickWindow",
    ManorPrivilegeWindow: "Manor/ManorWindows/ManorPrivilegeWindow",//庄园特权
    ManorPrivilegeSwitchWindow: "Manor/ManorWindows/ManorPrivilegeSwitchWindow",//特权选择种子
    AngleWindow: "Manor/ManorWindows/AngleWindow",//庄园捕鱼
    FieldGuideRewardWindow: "resources/Windows/FieldGuideRewardWindow",

    CommonTextWindow: "resources/Windows/Common/CommonTextWindow",
    CommonSellWindow: "resources/Windows/Common/CommonSellWindow",

    LoginLoongcheerWindow: "resources/Windows/LoginLoongcheerWindow",

    LoadingWindow: "resources/Windows/LoadingWindow",
    BanquetGroupPurchasesWindow: "resources/Windows/BanquetGroupPurchasesWindow",

    NewRadarMapWindow: "resources/Windows/Radar/NewRadarMapWindow",
    BossChallengeWindow: "resources/Windows/Radar/BossChallengeWindow",
    BossRecordWindow: "resources/Windows/Radar/BossRecordWindow",
    NewRadarWindow: "resources/Windows/Radar/NewRadarWindow",
    OverviewWindow: "resources/Windows/Radar/OverviewWindow",
    ExplorationWindow: "resources/Windows/Radar/ExplorationWindow",
    DailyRecordWindow: "resources/Windows/Radar/DailyRecordWindow",
    NewRadarTechWindow: "resources/Windows/Radar/NewRadarTechWindow",
    TechBuffOverviewWindow: "resources/Windows/Radar/TechBuffOverviewWindow",

    RadardFightBossWindow: "resources/Windows/Radar/RadardFightBossWindow",
    OfflineProductionMaterialsWindow: "resources/Windows/OfflineProductionMaterialsWindow",
    RadardFightResGrabbingWindow: "resources/Windows/Radar/RadardFightResGrabbingWindow",
    QijiePrivacyWindow: "resources/Windows/QijiePrivacyWindow"
    // CommonReadyFight: "resources/Windows/CommonReadyFightWindow",
} as const


export type FirstArg<F> = F extends (a: infer A) => any ? A : never;

export type WindowNameMap = {
    "CommonReadyFight": CommonReadyFightWindow,
    "CommonRule": CommonRuleWindow,
    "Mission": MissionWindow,
    "CommonItemConfirm": CommonItemConfirmWindow,
    "CommonFund": CommonFundWindow,
    "MaterialSelectWindow": MaterialSelectWindow,
    "MaterialConvertWindow": MaterialConvertWindow,
    "CommonSelectableReward": CommonSelectableRewardWindow,
    "EmployeeSelectedWindow": EmployeeSelectedWindow,
    "PeakArenaWindow": PeakArenaWindow,
    "Congratulation": CongratulationWindow,
    "EmployeeShownWindow": EmployeeShownWindow,
    "CommonRewardPreviewWindow": CommonRewardPreviewWindow,
    "FormulaSelectedWindow": FormulaSelectedWindow,
    "SingleEmployeeSelectedWindow": SingleEmployeeSelectedWindow,
    "EditSelectWindow": EditSelectWindow,
    "TimePackage": TimePackageWindow,
    "SelectableChestWindow": SelectableChestWindow,
    "CommonConfirm": CommonConfirmWindow,
    "CommonConfirmEX": CommonConfirmEXWindow,
    "RaceConfirmWindow": RaceConfirmWindow,
    "FriendDetailWindow": FriendDetailWindow,
    "ExploreSelectedConfirmWindow": ExploreSelectedConfirmWindow,
    "Charge": ChargeWindow,
    "RankRewardWindow": RankRewardWindow,
    "CommonChargeWindow": CommonChargeWindow,
    "BanquetTaskWindow": BanquetTaskWindow,
    'PeakArenaPrepareWindow': PeakArenaPrepareWindow,
    'PeakArenaPreliminaryWindow': PeakArenaPreliminaryWindow,
    "PeakArenaBetWindow": PeakArenaBetWindow,
    "PeakArenaRecordWindow": PeakArenaRecordWindow,
    "CommonTextWindow": CommonTextWindow,
    "ManorCongratulationsWindow": ManorCongratulationsWindow,
    "MaterialShopDiamondBuyConfirm": MaterialShopDiamondBuyConfirmWindow,
    "CommonItemListConfirmWindow": CommonItemListConfirmWindow,
    "CommonSellWindow": CommonSellWindow,
    "FieldGuideRewardWindow": FieldGuideRewardWindow,

};

export default WindowName;