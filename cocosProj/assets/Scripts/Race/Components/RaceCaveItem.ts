import Employee from "../../Components/Games/Roles/Employee";
import GameDataManager from "../../DataManager/GameDataManager";
import BaseComp from "../../Framework/UI/BaseComp";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import Loader from "../../Utils/Loader";
import RaceCaveHelper from "../Data/RaceCaveHelper";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import RaceWindowName from "../Window/RaceWindowName";
import RacePreviewIcon from "./RacePreviewIcon";


const { ccclass, property, menu } = cc._decorator;
@ccclass
export default class RaceCaveItem extends BaseComp {
    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Sprite)
    bgSp: cc.Sprite = null;

    @property(cc.Sprite)
    frameSp: cc.Sprite = null;

    @property(cc.Label)
    produceLabel: cc.Label = null;

    @property(cc.Label)
    bossNameLabel: cc.Label = null;

    @property(cc.Node)
    bossNode: cc.Node = null;

    @property(cc.ProgressBar)
    bossLifeProgress: cc.ProgressBar = null;

    @property(cc.Label)
    bossLifeLabel: cc.Label = null;

    @property(cc.Node)
    bossIconContainer: cc.Node = null;

    @property(cc.Prefab)
    bossIconPrefab: cc.Prefab = null;

    @property(cc.Node)
    pickNode: cc.Node = null;

    @property(cc.Label)
    pickPlayerCountLabel: cc.Label = null;

    public caveId: number;

    init(caveId: number) {
        this.caveId = caveId;
        const tbl = GameDataManager.s_instance.getConfigPool().getRaceCaveTblById(caveId);
        Loader.loadExploreMapImg(tbl.Img, (img: cc.SpriteFrame) => {
            this.bgSp.spriteFrame = img;
        })
        Loader.loadExploreMapImg("quality" + tbl.Quality, (img: cc.SpriteFrame) => {
            this.frameSp.spriteFrame = img;
        })
        this.nameLbl.string = tbl.Name;
        this.produceLabel.string = tbl.Produce.toString();
        const icon = cc.instantiate(this.bossIconPrefab);
        this.bossIconContainer.addChild(icon);
        const bossId = tbl.Guard;
        const bossTbl = GameDataManager.s_instance.getConfigPool().getRaceMonsterTblById(bossId);
        const obj = BattleCalculateHelper.getBattleObjByMTbl(bossTbl);
        icon.getComponent(RacePreviewIcon).init(obj);
        icon.getComponent(RacePreviewIcon).hideNego()
        this.refresh();
    }

    refresh() {
        const tbl = GameDataManager.s_instance.getConfigPool().getRaceCaveTblById(this.caveId);
        const data = RaceCaveHelper.s_instance.getData();
        if (!data) return
        const caveData = data.cave.find(x => x.id == this.caveId);
        if (!caveData) return;
        if (caveData.bossLife > 0) {
            const bossId = tbl.Guard;
            const bossTbl = GameDataManager.s_instance.getConfigPool().getRaceMonsterTblById(bossId);
            this.bossNameLabel.string = bossTbl.Name;
            this.bossLifeProgress.progress = caveData.bossLife / bossTbl.Negotiation;
            this.bossLifeLabel.string = "gkey_3800" + caveData.bossLife + "/" + bossTbl.Negotiation;
            this.bossNode.active = true;
            this.pickNode.active = false;
        } else {
            this.bossNode.active = false;
            this.pickNode.active = true;
            this.pickPlayerCountLabel.string = caveData.pickingPlayerCount.toString();
        }
    }
    onClick() {
        const data = RaceCaveHelper.s_instance.getData();
        if (!data) return
        const caveData = data.cave.find(x => x.id == this.caveId);
        if (!caveData) return;
        if (caveData.bossLife > 0) {
            RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceCaveAttack, null, [this.caveId]);
        } else {
            RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceCaveDefend, null, [this.caveId]);
        }
    }

}
