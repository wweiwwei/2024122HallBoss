import BaseComp from "../Framework/UI/BaseComp";

const { property } = cc._decorator;

export default class BaseMainUI extends BaseComp {
    @property(cc.Label)
    moneyLbl: cc.Label = null;

    @property(cc.Label)
    diamondLbl: cc.Label = null;

    @property(cc.Node)
    MissionRedDot: cc.Node = null;

    @property(cc.Node)
    topNode: cc.Node = null;

    @property(cc.Node)
    bottomNode: cc.Node = null;

    @property(cc.Node)
    leftNode: cc.Node = null;

    @property(cc.Node)
    rightNode: cc.Node = null;

    @property(cc.Node)
    topLeftNode: cc.Node = null;

    @property(cc.Label)
    MissionTip: cc.Label = null;

    @property(cc.Node)
    missionProgressNode: cc.Node = null;

    @property(cc.Node)
    bossOrderNode: cc.Node = null;

    @property(cc.Node)
    BossOrderRedDot: cc.Node = null;

    // @property(cc.Node)
    // LvMissionNode:cc.Node = null;

    @property(cc.Label)
    LvNameLabel: cc.Label = null;

    // @property(cc.Sprite)
    // LvRankSp: cc.Sprite = null;

    @property(cc.Label)
    ThrophyLabel: cc.Label = null;

    @property(cc.Node)
    facilityTips: cc.Node = null;

    @property([cc.Node])
    guideNodes: cc.Node[] = [];

    @property(cc.Animation)
    missionTipsAnim: cc.Animation = null;

    @property(cc.Node)
    scienceTips: cc.Node = null;

    @property(cc.Node)
    NewFormulaRedDot: cc.Node = null;

    @property(cc.Node)
    newGuide: cc.Node = null;

    @property(cc.Node)
    makeRedPoint: cc.Node = null;

    @property(cc.Node)
    buyNode: cc.Node = null;

    @property(cc.Button)
    buyBtn: cc.Button = null;

    @property(cc.Animation)
    makeAnim: cc.Animation = null;

    @property(cc.Button)
    cionBuyBtn: cc.Button = null;

    @property(cc.Node)
    cionbuyNode: cc.Node = null;

    @property(cc.Node)
    aKeyGetBtn: cc.Node = null;

    @property(cc.Node)
    aKeyMakeBtn: cc.Node = null;

    @property(cc.Material)
    btnMaterial: cc.Material[] = [];

    @property(cc.Label)
    playName: cc.Label = null;

    @property(cc.Sprite)
    PlayHeadSp: cc.Sprite = null;

    @property(cc.Sprite)
    PlayHeadFrameSp: cc.Sprite = null;

    @property(cc.Node)
    makeBtnNode: cc.Node = null;

    @property(cc.Node)
    buildingRedPoint: cc.Node = null;

    @property(cc.Node) recordShareNode: cc.Node = null;// 字节录屏按钮
    @property(cc.Node) ContactNode: cc.Node = null; // 字节客服按钮
    @property(cc.Node) addDesktopNode: cc.Node = null; // 字节添加桌面按钮
    @property(cc.Node) CollectAwardBtn: cc.Node = null; // 微信收藏按钮

    @property(cc.Node) ServiceNode: cc.Node = null; // 游逸的专属客服
    @property(cc.Node) PlayerCommunityNode: cc.Node = null; // 易美的玩家社区

    @property(cc.Button) leftScrollViewBtn: cc.Button = null;
    @property(cc.Button) rightScrollViewBtn: cc.Button = null;
    @property(cc.Layout) rightLayoutContent: cc.Layout = null;
    @property(cc.Layout) leftLayoutContent: cc.Layout = null;
    // @property(cc.Node) rightActivityNodes: cc.Node[] = [];
    // @property(cc.Node) leftActivityNodes: cc.Node[] = [];
    @property(cc.Prefab) DynamicBtnPrefab: cc.Prefab = null;
    @property(cc.Prefab) DynamicTimePackBtnPrefab: cc.Prefab = null;

    @property(cc.Node) globalmask: cc.Node = null;

    @property(cc.Node) TestSuiteNode: cc.Node = null;

    @property(cc.Node) LeftActivityBtnContainer: cc.Node = null;
    @property(cc.Node) RightActivityBtnContainer: cc.Node = null;

    @property(cc.Node) recruitRedTips: cc.Node = null//招聘红点
}