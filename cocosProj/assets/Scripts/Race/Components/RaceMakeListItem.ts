import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import { MaterialTbl } from "../../tblDataManager/MaterialTbl";
import Loader from "../../Utils/Loader";
import NodeHelper from "../../Utils/NodeHelper";
import numToString from "../../Utils/numToString";
import RaceBuffHelper from "../Data/RaceBuffHelper";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceDemandItem from "./RaceDemandItem";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class RaceMakeListItem extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Label)
    levelLbl: cc.Label = null;

    @property(cc.Label)
    orderCountLbl: cc.Label = null;

    @property(cc.Node)
    orderTipsNode: cc.Node = null;

    @property(cc.Node)
    demandContainer: cc.Node = null;

    @property(cc.Prefab)
    demandPrefab: cc.Prefab = null;

    @property(cc.ProgressBar)
    progress: cc.ProgressBar = null;

    @property(cc.Label)
    progressLbl: cc.Label = null;

    @property(cc.Animation)
    levelUpAnim: cc.Animation = null;

    @property(cc.Label)
    storageLabel: cc.Label = null;

    @property(cc.Node)
    NameLabelContainer: cc.Node = null;

    @property(cc.Prefab)
    NameLabelPrefab: cc.Prefab = null;

    private id: number = -1;

    init(id: number) {
        // this.node.zIndex = 1;
        this.id = id;
        let formulaTbl = RaceData.s_instance.getManager("Formula").getFormulaTblById(id);
        let materialTbl: MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
        this.nameLbl.string = materialTbl.Name;

        Loader.loadMaterialImg(materialTbl.Image, (sp: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = sp;
        })

        for (let i = 0; i < formulaTbl.InputMaterial.length; ++i) {
            let node = cc.instantiate(this.demandPrefab);
            node.getComponent(RaceDemandItem).init(formulaTbl.InputMaterial[i], Math.floor(formulaTbl.InputQuantity[i] * RaceBuffHelper.getFormulaMaterialsReduceBuff(id)));
            this.demandContainer.addChild(node);
        }
        this.scheduleOnce(() => {
            this.demandContainer.children.forEach(node => {
                const id = node.getComponent(RaceDemandItem).materialId;
                const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
                let label = cc.instantiate(this.NameLabelPrefab);
                label.getComponent(cc.Label).string = tbl.Name;
                this.NameLabelContainer.addChild(label);
                NodeHelper.setPosInNodeSpace(label, cc.v2(0, -60), node.getChildByName("demandIcon"));
                this.schedule(() => {
                    NodeHelper.setPosInNodeSpace(label, cc.v2(0, -60), node.getChildByName("demandIcon"));
                }, 0.1, 3)
            })
        }, 0.1)


        this.refreshExp();
        this.refreshLevel();


        this.levelUpAnim.on(cc.Animation.EventType.FINISHED, function () {
            this.levelUpAnim.node.active = false;
            this.refreshLevel();
        }, this);

        this.refStorage();
    }

    @message(RaceEventName.refStorage)
    refStorage() {
        if (this.id > 0) {
            this.storageLabel.string = numToString.s_instance.getNumString(RaceData.s_instance.getManager("Knapsack").getGoodsById(this.id));
        }
    }

    refreshExp() {
        let tbl = RaceData.s_instance.getManager("Formula").getFormulaTblById(this.id);
        let info = RaceData.s_instance.getManager("Formula").getFormulaExp(this.id);


        if (info.level < RaceData.s_instance.getConfig().getFormulaLevelLimit() - 1) {
            this.progressLbl.string = `${info.exp}/${tbl.Condition[0]}`;
            this.progress.progress = info.exp / tbl.Condition[0];
        } else {
            this.progressLbl.string = "Max";
            this.progress.progress = 1;
        }

        let orderCount = RaceData.s_instance.getManager("Order").getCountByFormulaId(this.id);
        if (orderCount == 0) {
            this.orderCountLbl.node.active = false;
            this.orderTipsNode.active = false;
        } else {
            this.orderCountLbl.node.active = true;
            this.orderTipsNode.active = true;
            this.orderCountLbl.string = orderCount.toString();
        }
    }

    refreshLevel() {
        let info = RaceData.s_instance.getManager("Formula").getFormulaExp(this.id);
        this.levelLbl.string = 'Lv.' + (info.level + 1)
    }

    @message(RaceEventName.formulaUpgrade)
    levelUp(id: number) {
        if (id == this.id) {
            this.levelUpAnim.node.active = true;
            this.levelUpAnim.play(null, 0);
        }
    }

    // showDetail() {
    //     RaceWindowHelper.s_instance.openWnd(RaceWindowName.FoodLevel, null, [this.id]);
    // }

    onClicked() {
        if (RaceData.s_instance.getManager("Order").addOrder(this.id, this.node.convertToWorldSpaceAR(cc.v2()))) {
            this.refreshExp();
        }
    }
}