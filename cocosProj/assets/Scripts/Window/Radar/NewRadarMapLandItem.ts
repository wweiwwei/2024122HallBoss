import EventName from "../../Config/EventName";
import GameDataManager from "../../DataManager/GameDataManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import PropertyManager from "../../DataManager/PropertyManager";
import NewRadarManager, { RadarData, RadarMissionData } from "../../DataManager/Radar/NewRadarManager";
import RadarManager, { RadarBattleEvent, RadarEvent, RadarEventType, RadarMission } from "../../DataManager/Radar/RadarManager";
import { CLICKLOCK } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import UIListItem from "../../Framework/UI/UIListItem";
import BattleObject from "../../Helper/Battle/BattleObject";
import { BattleProcessor } from "../../Helper/Battle/BattleProcessor";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import BattleHelper from "../../Helper/BattleHelper";
import BattleInfoBuilder from "../../Helper/BattleInfoBuilder";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import ArrayTool from "../../Utils/ArrayTool";
import Loader from "../../Utils/Loader";
import { RadarBossTbl } from "../../tblDataManager/RadarBossTbl";
import { RadarMapTbl } from "../../tblDataManager/RadarMapTbl";
import { RadarMonsterTbl } from "../../tblDataManager/RadarMonsterTbl";
import { ReadyFightInitObject } from "../CommonReadyFightWindow";
import NewRadarMapLandMonsterItem from "./NewRadarMapLandMonsterItem";
import RadarResourceItem from "./RadarResourceItem";
import { FightBossData } from "./RadardFightBossWindow";

const decorationPos = {
    1: [-9, -29],
    2: [-24, -38],
    3: [2.5, -38],
    4: [-1, -21],
    5: [0, 45],
    6: [-16, -17],
    7: [13, -38],
    8: [0, -39],
    9: [-34, -33],
}
const { ccclass, property } = cc._decorator;
@ccclass
export default class NewRadarMapLandItem extends UIListItem {

    @property(cc.Sprite) landSp: cc.Sprite = null
    @property(cc.Sprite) decorationSp: cc.Sprite = null
    @property(cc.Node) landBg2: cc.Node = null
    @property(cc.Node) employeeNode: cc.Node = null
    @property(sp.Skeleton) spine: sp.Skeleton = null;
    @property(cc.Prefab) monsterPrefab: cc.Prefab = null
    @property(cc.Prefab) resPrefab: cc.Prefab = null
    private rdData: RadarMissionData = null;
    // private index: number = -1;
    private monsterHome: cc.Node = null
    private monsterScript: NewRadarMapLandMonsterItem = null
    private resScript: RadarResourceItem = null

    initSpine() {
        this.spine.skeletonData = null
    }

    init(radarMissionData: RadarMissionData) {
        this.rdData = radarMissionData
        // radarMissionData.events.forEach((element, index) => {
        this.createMonsterNode(radarMissionData, Number(GameDataManager.s_instance.getUserId()), false)
        // });
    }

    createResNode(resourceArr: any[]) {
        if (resourceArr.length > 0)
            for (let index = 0; index < resourceArr.length; index++) {
                const element = resourceArr[index];
                if (this.state.tbl.id == element.pos) {
                    // console.log("资源")
                    if (!this.resScript) {
                        let node = cc.instantiate(this.resPrefab)
                        node.zIndex = 200
                        node.setParent(this.monsterHome)
                        this.resScript = node.getComponent(RadarResourceItem)
                        node.setPosition(this.node.position)
                        this.resScript.initPos()
                    }
                    this.resScript.setState({ id: element.id, resLandId: element.playerId, time: "", resourceId: element.resourceId, queueInfo: element.queueInfo })
                    break
                }
                else {
                    if (this.resScript)
                        this.resScript.isShowRes(false)
                }
            }
    }

    hideMonster() {
        if (this.monsterScript)
            this.monsterScript.node.active = false
    }

    createMonsterNode(radarMissionData: RadarMissionData, userId: number, isHadeOther: boolean = false) {
        for (let index = 0; index < radarMissionData.events.length; index++) {
            const element = radarMissionData.events[index];
            if (this.state.tbl.id == element.pos) {
                if (!this.monsterScript) {
                    let node = cc.instantiate(this.monsterPrefab)
                    node.zIndex = 200
                    node.setParent(this.monsterHome)
                    this.monsterScript = node.getComponent(NewRadarMapLandMonsterItem)
                    node.setPosition(this.node.position)
                }
                if (this.monsterScript)
                    this.monsterScript.node.active = true
                this.monsterScript.init(radarMissionData, index, userId)
            }
            else if (isHadeOther) {
                if (this.monsterScript)
                    this.monsterScript.node.active = false
            }
        }
    }

    state: { tbl: RadarMapTbl }
    setState(state: this["state"]) {
        this.monsterHome = this.node.parent
        this.state = state
        this.initLand()
        this.showBg2()
    }

    initLand() {
        let res = "resources/Textures/Dialog/radar/newRadar/";

        let loadLandImg = (name: string, succ: Function, fail?: Function) => {
            return Loader.loadRes(res + name, cc.SpriteFrame, succ, fail);
        }
        loadLandImg("radar-land" + this.state.tbl.land, (sf: cc.SpriteFrame) => {
            this.landSp.spriteFrame = sf
        })

        if (this.state.tbl.decoration) {
            loadLandImg("radar-landPendant" + this.state.tbl.decoration, (sf: cc.SpriteFrame) => {
                this.decorationSp.spriteFrame = sf
                let pos = decorationPos[this.state.tbl.decoration]
                this.decorationSp.node.setPosition(pos[0], pos[1])
            })
        }
    }

    showBg2() {
        if (this.state.tbl.grid[0] == 12) {
            this.landBg2.active = true
        }
        if (this.state.tbl.grid[0] % 2 == 0) {
            if (this.state.tbl.screen == 1 && this.state.tbl.grid[1] == 1) {
                this.landBg2.active = true
            }
        }
        else if (this.state.tbl.grid[0] % 2 != 0) {
            if (this.state.tbl.screen == 3 && this.state.tbl.grid[1] == 4) {
                this.landBg2.active = true
            }
        }
    }
    initOnLoad() { }


    private loadSpine(spineName: string) {
        Loader.loadEmployeeSpine(spineName, (img: sp.SkeletonData) => {
            this.spine.skeletonData = img;
            this.spine.animation = "idle";
        })
    }
}
