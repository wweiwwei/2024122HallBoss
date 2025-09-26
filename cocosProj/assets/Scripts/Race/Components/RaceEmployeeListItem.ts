import { PropertyIndex } from "../../Window/EmployeeBreakUpWindow";
import Icon from "../../Components/UI/Icon";
import { EmployeeWorkingState } from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import RaceWindowName from "../Window/RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/UI/EmployeeListItem')
export default class EmployeeListItem extends BaseComp {
    @property(Icon)
    iconComp: Icon = null;

    @property([cc.Label])
    propertyLabels: cc.Label[] = [];

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property(cc.Label)
    lvLabel: cc.Label = null;

    @property([cc.Color])
    nameLabelColors: cc.Color[] = [];

    @property(cc.Node)
    EmotionNode: cc.Node = null;

    @property([cc.SpriteFrame])
    EmotionImgs: cc.SpriteFrame[] = [];

    @property(cc.Node)
    PropertyNode: cc.Node = null;

    @property(cc.Node)
    lvNode: cc.Node = null;

    @property(cc.Label)
    stateLabel: cc.Label = null;

    @property(cc.Label)
    negotiationLabel: cc.Label = null;

    private UniqueId: number;
    private inited = false;

    init(UniqueId: number) {
        this.UniqueId = UniqueId;
        this.inited = true;
        this.refresh();
    }

    @message(RaceEventName.refEmployee)
    refresh() {
        if (!this.inited) return;
        this.refEmotion();
        this.refProperty();
        this.refInfo();
        const expData = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(this.UniqueId);
        this.iconComp.init(expData.getId());
    }

    private refInfo() {
        const data = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(this.UniqueId);
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(data.getId());
        this.nameLabel.string = tbl.Name;
        this.nameLabel.node.color = this.nameLabelColors[tbl.Quality > 3 ? 3 : tbl.Quality];
        this.lvNode.active = true;
        this.lvLabel.string = (data.level + 1).toString();
        this.negotiationLabel.string = data.getBattlePoint().toString();
        const WorkState = data.getWorkingState();
        this.stateLabel.node.active = WorkState !== EmployeeWorkingState.Free;
        if (WorkState === EmployeeWorkingState.Exploring) {
            this.stateLabel.string = MultilingualAllCode.GameDef.ExploringStr;
            this.stateLabel.node.color = cc.color(254, 202, 87);
        } else if (WorkState === EmployeeWorkingState.Working || WorkState === EmployeeWorkingState.Relaxing) {
            const allWorking = RaceData.s_instance.getManager("Facility").getAllEmplyeeSlot();
            let fid: number = Number(Object.keys(allWorking).filter(id => allWorking[id] === this.UniqueId)[0]);
            const Ftbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(fid);


            this.stateLabel.string =
                Ftbl.Type === 2 ? LanguageTool.paramAppend(MultilingualAllCode.GameDef.RelaxingStr, [Ftbl.Name]) : LanguageTool.paramAppend(MultilingualAllCode.GameDef.WorkingStr, [Ftbl.Name])
            this.stateLabel.node.color = cc.color(130, 209, 244);
        }
    }

    private refEmotion() {
        const data = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(this.UniqueId);
        this.EmotionNode.active = true;
        const powerdata = data.getPower();
        const progress = powerdata.currentPower / powerdata.maxPower;
        if (progress < 0.33) {
            this.EmotionNode.getComponent(cc.Sprite).spriteFrame = this.EmotionImgs[0];
        } else if (progress < 0.67) {
            this.EmotionNode.getComponent(cc.Sprite).spriteFrame = this.EmotionImgs[1];
        } else {
            this.EmotionNode.getComponent(cc.Sprite).spriteFrame = this.EmotionImgs[2];
        }
    }

    private refProperty() {
        const data = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(this.UniqueId);
        this.PropertyNode.active = true;
        const attr = data.getAttr();
        this.propertyLabels[PropertyIndex.STRENGTH].string = Math.floor(attr.finalProperty.strength).toString();
        this.propertyLabels[PropertyIndex.WIT].string = Math.floor(attr.finalProperty.wit).toString();
        this.propertyLabels[PropertyIndex.SPEED].string = Math.floor(attr.finalProperty.speed).toString();
    }

    onItemClick() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceEmployee, () => {
            RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceEmployeeDetail, () => {
                RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceEmployee);
            }, [0, this.UniqueId]);
        });
    }
}
