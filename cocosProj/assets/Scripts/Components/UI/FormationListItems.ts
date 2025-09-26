import EmployeeManager, {
	EmployeeExp,
} from "../../DataManager/EmployeeManager";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import RacePreviewIcon from "../../Race/Components/RacePreviewIcon";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Comps/FormationListItems")
export default class FormationListItems extends BaseComp {
	@property(cc.Prefab) racePreviewIconPrefab: cc.Prefab = null;
	@property(cc.ScrollView) scrollView: cc.ScrollView = null;
	@property(cc.Node) content: cc.Node = null;
	@property(cc.Label) title: cc.Label = null;

	@property(cc.Button) editBtn: cc.Button = null;
	@property(cc.Button) delBtn: cc.Button = null;

	private Formationkey: string = "";
	private SelectedList: number[] = [];
	private compList: RacePreviewIcon[] = [];
	private employeeListMap: Map<number, EmployeeExp> = new Map();
	init(args: { key: string; defaultList: number[]; title: string }) {
		this.Formationkey = args.key;
		this.title.string = args.title;
		this.showEditMode(true);
		const employeeList = EmployeeManager.s_instance.getEmployeeList();
		employeeList.forEach((item) => {
			this.employeeListMap.set(item.getUniqueId(), item);
		});
		this.SelectedList = args.defaultList.filter((item) =>
			this.employeeListMap.has(item)
		);
		this.refItems();
	}
	refItems() {
		this.compList.forEach((item) => (item.node.active = false));
		this.SelectedList.forEach((id, idx) => {
			if (!this.compList[idx]) {
				let node = cc.instantiate(this.racePreviewIconPrefab);
				node.scale = 0.5;
				this.compList[idx] = node.getComponent(RacePreviewIcon);
				node.parent = this.content;
			}
			this.compList[idx].node.active = true;
			this.compList[idx].init(this.employeeListMap.get(id).getBattleObject());
		});
	}
	onDelBtnClicked() {
		this.SelectedList = [];
		this.refItems();
	}
	onEditBtnClicked() {
		let defendUids = this.SelectedList || [];
		WindowHelper.s_instance.openWnd("EmployeeSelectedWindow", null, [
			{
				defaultUids: defendUids,
				selectedCallback: (uids: number[]) => {
					if (uids.length > 0) {
						this.SelectedList = uids;
						this.refItems();
						EmployeeManager.s_instance.setEmployeeFormationInKey(
							this.Formationkey,
							this.SelectedList
						);
						EmployeeManager.s_instance.cancelAutoFormation()
						ToastHelper.showTip(
							MultilingualAllCode.Global.common_tip.change_succ
						);
						return new Promise((resolve, reject) => {
							resolve({ closeWindow: true });
						});
					}
				},
			},
		]);
	}
	showEditMode(bshow: boolean) {
		this.editBtn.node.active = bshow;
		this.delBtn.node.active = bshow;
	}
	getSelectState() {
		return { key: this.Formationkey, selectedList: this.SelectedList };
	}
}
