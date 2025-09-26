import ArenaRewardListItem from "../../Scripts/Components/UI/Arena/ArenaRewardListItem";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ArenaNetWorkHelper from "../../Scripts/Helper/ArenaNetWorkHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import RaceRankStar from "../../Scripts/Race/Components/RaceRankStar";
import { ArenaDailyPointRewardTbl } from "../../Scripts/tblDataManager/ArenaDailyPointRewardTbl";
import { ArenaPointRewardTbl } from "../../Scripts/tblDataManager/ArenaPointRewardTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import DateTool from "../../Scripts/Utils/DateTool";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ArenaRewardWindow")
export default class ArenaRewardWindow extends BaseWindow {
    @property(cc.Node)
    scrollNode: cc.Node = null;

    @property(cc.Node)
    contentNode: cc.Node = null;

    @property(cc.Prefab)
    ArenaRewardListItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    Daily: cc.Node = null;

    @property(cc.Node)
    season: cc.Node = null;

    @property([cc.Toggle])
    toggles: cc.Toggle[] = [];

    @property(cc.Node)
    rank: cc.Node = null;

    @property(cc.Node)
    noRank: cc.Node = null;

    @property(cc.Label)
    dailyTimeLab: cc.Label = null;

    @property(cc.Label)
    seasonTimeLab: cc.Label = null;

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(RaceRankStar)
    Star: RaceRankStar = null;

    @property(cc.Prefab)
    rewardPrefab: cc.Prefab = null;

    private curTab: number = 0;
    private seasonTime: number = 0;//竞赛结束时间戳
    private curRank: number = 101;

    onShown(args?: any[]) {
        this.contentNode.removeAllChildren();
        this.onToggleEvent(this.toggles[0], 0);
        //竞赛结束时间
        this.schedule(() => {
            this.updateRefTime();
        }, 60);
        this.updateArenaInfo();

        //结算时间
        this.schedule(() => {
            this.updateRefTimeDaily();
        }, 1);
    }

    onHide() {

    }

    updateRefTimeDaily() {
        if (!ArenaNetWorkHelper.isChallengeableTime()) {
            this.dailyTimeLab.string = MultilingualAllCode.ArenaTips_ch.text4;
            return;
        }

        let remain = DateTool.getTodayRemainTime(GameDataManager.s_instance.getPerformTime());
        let val = remain - DateTool.OneHour * 1;

        this.dailyTimeLab.string = MultilingualAllCode.ArenaTips_ch.text5 + DateTool.formatMillisecondTohhmmss(val);
    }

    @message(EventName.updateArenaInfo)
    updateArenaInfo() {
        //个人信息
        ArenaNetWorkHelper.ArenaInfo().then(info => {
            //排名
            this.curRank = info.point;
            //赛季时间
            this.seasonTime = info.seasonTime;
            this.updateRefTime();
            this.updateCont();
        }).catch(() => {
            this.onCloseBtnClicked();
            ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text8);
        })
    }

    updateRefTime() {
        if (this.seasonTime == 0) {
            return;
        }

        let curDateNow = GameDataManager.s_instance.getPerformTime();

        if (curDateNow >= this.seasonTime) {
            this.seasonTimeLab.string = MultilingualAllCode.ArenaTips_ch.text6;
            return
        }

        this.seasonTimeLab.string = MultilingualAllCode.ArenaTips_ch.text7 + DateTool.formatToDDHHMM(this.seasonTime - curDateNow);
    }


    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad(): void {
        this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
    }

    _initItem(info: ArenaPointRewardTbl | ArenaDailyPointRewardTbl) {
        const item = cc.instantiate(this.ArenaRewardListItemPrefab);
        item.getComponent(ArenaRewardListItem).init(info);
        item.setPosition(cc.v2(0, 0));
        this.contentNode.addChild(item);
    }

    private setReward(tbl: ArenaPointRewardTbl | ArenaDailyPointRewardTbl) {
        this.rewardContainer.removeAllChildren();
        const setReward = (id: number, count: number) => {
            const node = cc.instantiate(this.rewardPrefab);
            node.getComponent(KnapsackListItem).init(id, count, false);
            node.scale = 0.6;
            this.rewardContainer.addChild(node);
        }
        if (tbl.Coin > 0) {
            setReward(0, tbl.Coin);
        }
        if (tbl.Diamond > 0) {
            setReward(1, tbl.Diamond);
        }
        if (tbl.Item.length > 0) {
            for (let i = 0; i < tbl.Item.length; i += 2) {
                setReward(tbl.Item[i], tbl.Item[i + 1]);
            }
        }
        // if (tbl.Chest.length > 1) {
        //     for (let i = 0; i < tbl.Chest.length; i += 2) {
        //         setReward(tbl.Chest[i], tbl.Chest[i + 1]);
        //     }
        // }
    }

    updateContent(tbl: ArenaPointRewardTbl[] | ArenaDailyPointRewardTbl[]) {
        this.rewardContainer.removeAllChildren();
        this.noRank.active = false;
        this.rank.active = true;

        this.Star.getComponent(RaceRankStar).init(this.curRank, false);
        for (let i = 0; i < tbl.length; i++) {
            if (this.curRank >= tbl[i].Point[0] && this.curRank <= tbl[i].Point[1]) {
                this.setReward(tbl[i]);
            }
            // if (tbl[i].Rank[0] == tbl[i].Rank[1]) {
            //     if (this.curRank == tbl[i].Rank[0]) {
            //         this.setReward(tbl[i]);
            //     }
            // } else {
            //     if (this.curRank >= tbl[i].Rank[0] && this.curRank <= tbl[i].Rank[1]) {
            //         this.setReward(tbl[i]);
            //     }
            // }
        }
        // if (this.curRank > 100) {
        //     this.noRank.active = true;
        //     this.rank.active = false;
        // } else {

        // }
    }

    updateCont() {
        if (this.curTab == 0) {
            const dailyTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllArenaDailyPointRewardTbl());
            this.updateContent(dailyTbls);
        } else {
            const rankTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllArenaPointRewardTbl());
            this.updateContent(rankTbls);
        }
    }

    private * _getItemGenerator() {
        if (this.curTab == 0) {
            const dailyTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllArenaDailyPointRewardTbl());
            this.updateContent(dailyTbls);
            if (this.contentNode.children.length == 0) {
                for (let i = 0; i < dailyTbls.length; i++) {
                    yield this._initItem(dailyTbls[i]);
                }
            } else {
                for (let i = 0; i < dailyTbls.length; i++) {
                    this.contentNode.children[i].getComponent(ArenaRewardListItem).init(dailyTbls[i]);
                }
            }
        } else {
            const rankTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllArenaPointRewardTbl());
            this.updateContent(rankTbls);
            if (this.contentNode.children.length == 0) {
                for (let i = 0; i < rankTbls.length; i++) {
                    yield this._initItem(rankTbls[i]);
                }
            } else {
                for (let i = 0; i < rankTbls.length; i++) {
                    this.contentNode.children[i].getComponent(ArenaRewardListItem).init(rankTbls[i]);
                }
            }
        }
    }

    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.ArenaRewardWindow);
    }

    onToggleEvent(toggle: cc.Toggle, data) {
        this.Daily.active = false;
        this.season.active = false;
        this.curTab = data;
        if (data == 0) {
            this.Daily.active = true;
        } else if (data == 1) {
            this.season.active = true;
        }
        this._frameLoad(this._getItemGenerator(), 1);
    }
}