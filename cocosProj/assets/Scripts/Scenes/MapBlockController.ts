import FloorBlock from "../Components/Games/FloorBlock";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import BattleManager from "../DataManager/BattleManager";
import { message } from "../Framework/Decorator";
import BaseComp from "../Framework/UI/BaseComp";
import Loader from "../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class MapBlockController extends BaseComp {

    @property(cc.Node)
    MapBlockArea: cc.Node = null;

    @property(cc.Prefab)
    FloorBlockPrefab: cc.Prefab = null;

    @property(cc.Node)
    BeforeCaveArea: cc.Node = null;

    private CaveNodes: cc.Node[][];
    private FloorBlockList: cc.Node[] = [];

    private beforeCaveFacility: Map<number, cc.Node> = new Map();

    @message(EventName.initMapBlock)
    init(CaveNodes: Array<Array<cc.Node>>) {
        this.CaveNodes = CaveNodes;
        this.refMapBlock();
        this.buildBeforeCave();
    }

    @message(EventName.refMapBlock)
    refMapBlock() {
        const challengeable = GameDef.SystemInclude.serverSettlement ? GModel.facility.getAllChallengeableFloor() : BattleManager.s_instance.getAllChallengeableFloor();
        this.FloorBlockList.forEach(node => node.destroy());
        this.FloorBlockList = [];
        if (challengeable) {
            challengeable.x.forEach(x => {
                const cave = this.CaveNodes[challengeable.floor][x];
                const block = cc.instantiate(this.FloorBlockPrefab);
                block.getComponent(FloorBlock).init(challengeable.floor, x);
                if (cc.isValid(this.MapBlockArea, true)) this.MapBlockArea.addChild(block);
                block.setPosition(this.MapBlockArea.convertToNodeSpaceAR(cave.convertToWorldSpaceAR(cc.v2(0, 0))));
                this.FloorBlockList.push(block);
            })
        }
    }

    buildBeforeCave() {
        const allLock = GameDef.SystemInclude.serverSettlement ? GModel.facility.getLockFacility() : BattleManager.s_instance.getLockFacility();
        allLock.forEach(tbl => {
            Loader.loadFacilityPrefab(tbl.Facility, (p: cc.Prefab) => {
                const node = cc.instantiate(p);
                this.BeforeCaveArea.addChild(node);
                const cave = this.CaveNodes[tbl.Floor[0]][tbl.Floor[1]];
                node.setPosition(this.MapBlockArea.convertToNodeSpaceAR(cave.convertToWorldSpaceAR(cc.v2(GameDef.CaveWidth / 2, 0))));
                node.removeComponent(BaseComp);
                this.beforeCaveFacility.set(tbl.Facility, node);
            })
        })
    }

    @message(EventName.UnderGroundFacilityBuild)
    destroyBeforeCave(FacilityId: number) {
        const facility = this.beforeCaveFacility.get(FacilityId);
        if (facility) {
            facility.destroy();
            this.beforeCaveFacility.delete(FacilityId);
        }
    }

    @message(EventName.showMapBlock)
    showMapBlock() {
        this.MapBlockArea.active = true;
    }

    @message(EventName.hideMapBlock)
    hideMapBlock() {
        this.MapBlockArea.active = false;
    }

}
