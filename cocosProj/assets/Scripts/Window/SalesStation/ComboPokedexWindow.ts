import ComboPokedexListItem from "../../../Scripts/Components/UI/SalesStation/ComboPokedexListItem";
import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import SalesStationManager from "../../../Scripts/DataManager/SalesStationManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import SaleStationBuffHelper from "../../../Scripts/Helper/SalesStation/SaleStationBuffHelper";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/SalesStation/ComboPokedexWindow")
export default class ComboPokedexWindow extends BaseWindow {

    @property(cc.ScrollView) togglesScrollView: cc.ScrollView = null;
    @property(cc.Node) togglesContent: cc.Node = null;
    @property([cc.Toggle]) toggles: cc.Toggle[] = [];

    @property(cc.Prefab) comboPokedexPrefab: cc.Prefab = null;
    @property(cc.ScrollView) comboPokedexScrollView: cc.ScrollView = null;
    @property(cc.Node) comboPokedexContent: cc.Node = null;

    private ComboPokedex: ComboPokedexListItem[] = [];
    private sort_type: string = 'gold';
    onHide() {
    }
    onShown() {
        this.refresh()
    }
    @message([EventName.refSalesStationCombo])
    refresh() {
        let ComboDatas = SalesStationManager.s_instance.getAllComboData()
        this.ComboPokedex.forEach(item => item.node.active = false)
        Object.keys(ComboDatas)
            .map(id => Number(id))
            .filter(id => {
                let tbl = GameDataManager.s_instance.getConfigPool().getSaleStationComboTblById(id)
                if (tbl.formulas.length !== 3) {
                    let count = SaleStationBuffHelper.getExtraDIYComboCount()
                    return count > 0;
                } else {
                    return true;
                }
            })
            .filter(id => {
                if (this.sort_type === 'gold') {
                    return GameDataManager.s_instance.getConfigPool().getSaleStationComboTblById(id).type === 1;
                } else if (this.sort_type === 'Trophy') {
                    return GameDataManager.s_instance.getConfigPool().getSaleStationComboTblById(id).type === 2;
                } else if (this.sort_type === 'balance') {
                    return GameDataManager.s_instance.getConfigPool().getSaleStationComboTblById(id).type === 3;
                } else {
                    return true
                }
            })
            .forEach((id, idx) => {
                if (!this.ComboPokedex[idx]) {
                    let node = cc.instantiate(this.comboPokedexPrefab)
                    node.parent = this.comboPokedexContent
                    this.ComboPokedex[idx] = node.getComponent(ComboPokedexListItem)
                }
                this.ComboPokedex[idx].node.active = true
                this.ComboPokedex[idx].init(id)
            })
        this.comboPokedexScrollView.scrollToTop()
    }
    onToggleClick(_: any, data: string) {
        let list: string[] = ['gold', 'Trophy', 'balance']
        if (list.includes(data)) {
            this.sort_type = data
            this.refresh()
        }
    }
}



