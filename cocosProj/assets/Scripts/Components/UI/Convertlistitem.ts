import GameDataManager from "../../DataManager/GameDataManager";
import BaseComp from "../../Framework/UI/BaseComp";
import NodeHelper from "../../Utils/NodeHelper";
import KnapsackListItem from "./Knapsack/KnapsackListItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Make/Convertlistitem')
export default class Convertlistitem extends BaseComp {

    @property(cc.Node) selected: cc.Node = null;
    @property(cc.Label) itemName: cc.Label = null;
    @property(cc.Label) count: cc.Label = null;

    @property(KnapsackListItem) itemComp: KnapsackListItem = null;

    @property(cc.Label) labelList: cc.Label[] = [];
    labelColorList: cc.Color[] = [];
    public GoodId: number;
    initOnLoad(): void {
        this.labelList.forEach((lb, idx) => {
            this.labelColorList[idx] = lb.node.color
        })
    }
    /*
     * 初始化
     * @param id 填写0为金币，1为钻石，2为奖杯，其他Id为物品ID，Id超过110000将读取建筑数据
     * @param count 数量
     * 
     */
    init(id: number, count: number, setZindex = true, numberIsRed: boolean = false, playAnim: boolean = false, itemType: number = -1) {
        this.itemComp.init(id, count, setZindex, numberIsRed, playAnim, itemType)
        this.itemComp.hideCount()
        this.count.string = count.toString()
        let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id)
        if (tbl) {
            this.itemName.string = tbl.Name
        }
    }
    changeState(state: ConvertlistitemState) {
        this.selected.active = state === ConvertlistitemState.active;
        if (state === ConvertlistitemState.disable) {
            NodeHelper.setNodeGray(this.node);
            this.labelList.forEach((lb, idx) => {
                lb.node.color = cc.Color.GRAY
            })
        }
        else {
            NodeHelper.setNodeNormal(this.node);
            this.labelList.forEach((lb, idx) => {
                lb.node.color = this.labelColorList[idx]
            })
        }
    }
    hideCount() {

    }

    showRedCount() {

    }

    onItemClicked() {

    }

}
export enum ConvertlistitemState {
    normal,
    active,
    disable,
}