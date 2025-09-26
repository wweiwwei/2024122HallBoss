import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import { RadarMission, RadarEventType, RadarOrderEvent, RadarBattleEvent } from "../../../Scripts/DataManager/Radar/RadarManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import BattleObject from "../../../Scripts/Helper/Battle/BattleObject";
import BattleHelper from "../../../Scripts/Helper/BattleHelper";
import BattleInfoBuilder from "../../../Scripts/Helper/BattleInfoBuilder";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import Loader from "../../../Scripts/Utils/Loader";
import NodeHelper from "../../../Scripts/Utils/NodeHelper";
import { ReadyFightInitObject } from "../CommonReadyFightWindow";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarMapBase extends BaseComp {

    @property(cc.Node)
    canChallenge: cc.Node = null;

    @property(cc.Node)
    finished: cc.Node = null;

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property(sp.Skeleton)
    spine: sp.Skeleton = null;

    @property(cc.Material)
    spineGrayMaterial: cc.Material = null;

    @property(cc.Material)
    spineNormalMaterial: cc.Material = null;

    private _data: RadarMission;
    private index: number;

    init(data: RadarMission, index: number) {
        this._data = data;
        this.index = index;
        this.nameLabel.string = (index + 1).toString();
        this.refresh();
    }

    @message(EventName.refRadarEvent)
    refresh() {
        this.canChallenge.active = this._data.progress === this.index;
        this.finished.active = this._data.progress > this.index;
        // this.node.getChildByName("role").active = this._data.progress >= this.index

        let normalMaterial: cc.Material = GlobalResource.getNormalMaterial();
        let greyMaterial: cc.Material = GlobalResource.getGreyMaterial();
        NodeHelper.TraverseAllChild(this.node, (node: cc.Node) => {
            if (node.name !== "role") {
                const sp = node.getComponent(cc.RenderComponent);
                if (sp) {
                    sp.setMaterial(0, this._data.progress >= this.index ? normalMaterial : greyMaterial);
                }
            } else {
                const sp = node.getComponent(cc.RenderComponent);
                if (sp) {
                    sp.setMaterial(0, this._data.progress >= this.index ? this.spineNormalMaterial : this.spineGrayMaterial);
                }
            }
        })

        if (this._data.events[this.index].type === RadarEventType.Order) {
            const e = this._data.events[this.index] as RadarOrderEvent;
            const tbl = GameDataManager.s_instance.getConfigPool().getRadarOrderTextTblById(e.textId);
            this.loadSpine(tbl.img);
        } else if (this._data.events[this.index].type === RadarEventType.Battle) {
            const e = this._data.events[this.index] as RadarBattleEvent;
            this.loadSpine(e.team[0].img);
        } else if (this._data.events[this.index].type === RadarEventType.Dialogue) {

        }
    }

    private loadSpine(spineName: string) {
        Loader.loadEmployeeSpine(spineName, (img: sp.SkeletonData) => {
            this.spine.skeletonData = img;
            this.spine.animation = "idle";
        })
    }

    @CLICKLOCK(0.5, false)
    handleClick() {
        if (this._data.progress === this.index) {
            const event = this._data.events[this.index];
            if (event.type === RadarEventType.Battle) {
                const e = this._data.events[this.index] as RadarBattleEvent;
                const battleTbl = GameDataManager.s_instance.getConfigPool().getRadarBattleTblById(e.id);
                const info = new ReadyFightInitObject(
                    battleTbl.enemyStaff[0],
                    battleTbl.name,
                    e.team.map(i => new BattleObject(i)),
                    ItemDataHelper.formatItemsFromList(battleTbl.rewards),
                    (uids: number[], isSkip) => {
                        const i = BattleInfoBuilder.buildRadarFightInfo(uids, e, isSkip);
                        BattleHelper.s_instance.initWithInfo(i);
                    },
                    () => { },
                    {
                        attackLimit: battleTbl.limit,
                        showSkipBtn: true,
                    },
                )
                WindowHelper.s_instance.openWnd("CommonReadyFight", null, [info, null]);
            } else if (event.type === RadarEventType.Order) {
                WindowHelper.s_instance.openWnd("RadarOrder", null, [event]);
            } else if (event.type === RadarEventType.Dialogue) {
                console.error("对话类型未完成");
            } else {
                console.error("不存在该雷达事件类型");
            }
        } else if (this._data.progress < this.index) {
            ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text8);
        } else {
            ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text9);
        }
    }

}
