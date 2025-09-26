import ArenaInfoListItem from "../../../Scripts/Components/UI/Arena/ArenaInfoListItem";
import EventName from "../../../Scripts/Config/EventName";
import EmployeeManager from "../../../Scripts/DataManager/EmployeeManager";
import FacilityManager from "../../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ArenaNetWorkHelper, { AreanaPlayerInfo } from "../../../Scripts/Helper/ArenaNetWorkHelper";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import RaceRankStar from "../../../Scripts/Race/Components/RaceRankStar";
import { EmployeeTbl } from "../../../Scripts/tblDataManager/EmployeeTbl";
import DateTool from "../../../Scripts/Utils/DateTool";
import Global from "../../../Scripts/Utils/Global";
import Loader from "../../../Scripts/Utils/Loader";
import numToString from "../../../Scripts/Utils/numToString";
import ScrollOptimizer from "../../../Scripts/Utils/ScrollOptimizer";
import WindowName from "../WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/PeakArena/ArenaWindow")
export default class ArenaWindow extends BaseWindow {
    @property(cc.Label) timeLab: cc.Label = null;
    @property(cc.Node) scrollNode: cc.Node = null;
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Prefab) ArenaInfoListItemPrefab: cc.Prefab = null;
    @property(RaceRankStar) Star: RaceRankStar = null;
    @property(cc.Node) noRank: cc.Node = null;
    @property(cc.Label) playername: cc.Label = null;
    @property(cc.Label) powerNum: cc.Label = null;
    @property(cc.Label) employNum: cc.Label = null;
    @property(cc.Label) selfScore: cc.Label = null;
    @property(cc.Sprite) playerIcon: cc.Sprite = null;
    @property(cc.Sprite) headFrame: cc.Sprite = null;
    private seasonTime: number = 0;//竞赛结束时间戳
    private rankNum: number = 0;//当前排行榜玩家总数
    private rankList: AreanaPlayerInfo[] = [];

    onShown(args?: any[]) {
        this.contentNode.removeAllChildren();
        this.initPanel();

        this.schedule(() => {
            this.updateRefTime();
        }, 60);

        this.updateArenaInfo();
        this.updateArenaTop100();
    }

    onHide() {

    }

    @message(EventName.updateArenaInfo)
    updateArenaInfo() {
        //个人信息
        ArenaNetWorkHelper.ArenaInfo().then(info => {
            //排名
            if (info.rank > 100) {
                this.noRank.active = true;
                this.Star.node.active = false;
            } else {
                this.Star.node.active = true;
                this.Star.init(info.rank, false);
                this.noRank.active = false;
            }

            //积分
            this.selfScore.string = numToString.s_instance.getNumStringOn10000(info.point);

            //赛季时间
            this.seasonTime = info.seasonTime;
            this.updateRefTime();
        }).catch(() => {
            this.onCloseBtnClicked();
            ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text8);
        })
    }

    @message(EventName.updateArenaTop100)
    updateArenaTop100Two() {
        //当前100名
        ArenaNetWorkHelper.ArenaTop100().then(info => {
            this.rankNum = info.data.length;
            info.data.sort((a, b) => b.rank - a.rank);
            this.rankList = info.data;
            this.updateChildren();
        })
    }

    updateArenaTop100() {
        //当前100名
        ArenaNetWorkHelper.ArenaTop100().then(info => {
            this.contentNode.removeAllChildren();
            this.rankNum = info.data.length;
            info.data.sort((a, b) => b.rank - a.rank);
            this.rankList = info.data;
            this._frameLoad(this._getItemGenerator(), 1);
        })
    }


    updateRefTime() {
        if (!ArenaNetWorkHelper.isChallengeableTime()) {
            WindowHelper.s_instance.closeWnd(WindowName.ArenaChallengeWindow);
        }

        if (this.seasonTime == 0) {
            return;
        }

        let curDateNow = GameDataManager.s_instance.getPerformTime();

        if (curDateNow >= this.seasonTime) {
            this.timeLab.string = MultilingualAllCode.ArenaTips_ch.text6;
            return
        }

        this.timeLab.string = MultilingualAllCode.ArenaTips_ch.text7 + DateTool.formatToDDHHMM(this.seasonTime - curDateNow);
    }

    initPanel() {
        //季赛剩余时间
        this.timeLab.string = ""

        //玩家个人信息
        //排名
        this.Star.node.active = false;
        this.noRank.active = false;
        //名字
        this.playername.string = Global.s_instance.avatar.playerName;
        //谈判值
        let totalNegociation = 0;
        const EmployeeList = EmployeeManager.s_instance.getEmployeeList();
        EmployeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
        const Limit = FacilityManager.s_instance.getDormitoryCapacity();
        const StaffCount = Math.min(EmployeeList.length, Limit);
        for (let i = 0; i < StaffCount; i++) {
            totalNegociation += EmployeeList[i].getBattlePoint();
        }
        this.powerNum.string = totalNegociation.toString();
        //员工数
        this.employNum.string = EmployeeList.length.toString();
        //积分
        this.selfScore.string = "";
        //头像
        const tbl2: EmployeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(Global.s_instance.avatar.playerIcon);
        Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
            this.playerIcon.spriteFrame = img;
        })
        //头像框
        const _tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(Global.s_instance.avatar.headFrame);
        if (_tbl) {
            Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
                this.headFrame.spriteFrame = img;
            })
        }
    }

    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.ArenaWindow);
    }

    //打开奖励面板
    onOpenRewardWndClick() {
        WindowHelper.s_instance.openWnd("ArenaRewardWindow");
    }

    //对战记录面板
    onOpenHistoryWndClick() {
        WindowHelper.s_instance.openWnd("ArenaHistoryWindow");
    }

    //防守阵容选择面板
    onOpenDefensiveWndClick() {
        //个人信息
        ArenaNetWorkHelper.ArenaInfo().then(info => {
            //自己的防守阵容员工id
            let defendUids = info.defendUids || [];
            WindowHelper.s_instance.openWnd("EmployeeSelectedWindow", null, [
                {
                    defaultUids: defendUids,
                    selectedCallback: (uids: number[]) => {
                        if (uids.length > 0) {
                            return new Promise((resolve, reject) => {
                                ArenaNetWorkHelper.ArenaChangeGuard(uids).then(data => {
                                    ToastHelper.showTip('更换防守阵容成功!!!');
                                    resolve({ closeWindow: true })
                                })
                            })
                        }
                    }
                }]);
        }).catch(() => {
            ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text8);
        })

    }

    //打开挑战面板
    openChallengeWndClick() {
        if (!ArenaNetWorkHelper.isChallengeableTime()) {
            ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text4);
            return
        }
        WindowHelper.s_instance.openWnd("ArenaChallengeWindow");
    }

    updateChildren() {
        if (this.contentNode.children.length == 0) {
            return;
        }

        if (this.rankList.length == 0) {
            return;
        }

        let length = this.contentNode.children.length;
        for (let i = 0; i < length; i++) {
            let item = this.contentNode.children[i];
            let info: AreanaPlayerInfo = this.rankList.filter(m => m.rank == i + 1)[0];
            if (info) {
                item.getComponent(ArenaInfoListItem).init(info);
                item.setPosition(cc.v2(0, 0));
            } else {
                this.contentNode.children[i].destroy();
            }
        }
    }

    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad(): void {
        this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
    }

    _initItem(index: number) {
        const item = cc.instantiate(this.ArenaInfoListItemPrefab);
        let info: AreanaPlayerInfo = this.rankList.filter(m => m.rank == index)[0];
        if (info) {
            item.getComponent(ArenaInfoListItem).init(info);
            item.setPosition(cc.v2(0, 0));
            this.contentNode.addChild(item);
        }
    }

    private *_getItemGenerator() {
        if (this.rankList.length == 0) {
            return;
        }
        if (this.rankList.length > 100) {
            for (let i = 0; i < 100; i++) {
                yield this._initItem(i + 1);
            }
        } else {
            for (let i = 0; i < this.rankList.length; i++) {
                yield this._initItem(i + 1);
            }
        }
    }

    openRuleWindow() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["arena"]);
    }

}