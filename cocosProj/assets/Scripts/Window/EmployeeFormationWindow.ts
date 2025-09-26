import FormationListItems from "../../Scripts/Components/UI/FormationListItems";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;
export enum FormationMode {
	Normal,
	Finished,
}
@ccclass
@menu("Window/EmployeeFormationWindow")
export default class EmployeeFormationWindow extends BaseWindow {
	@property(cc.Label) title: cc.Label = null;
	@property(cc.Prefab) ItemPrefab: cc.Prefab = null;
	@property(cc.ScrollView) scrollView: cc.ScrollView = null;
	@property(cc.Node) content: cc.Node = null;
	@property(cc.Label) modeTxt: cc.Label = null;

	private itemList: FormationListItems[] = [];
	// private curMode: FormationMode = FormationMode.Normal;
	private FormationList: { key: string; title: string }[] = [
		{
			key: "Challenge",
			title: "",
		},
		{ key: "Common", title: "" },
	];
	initOnLoad(): void {
		this.FormationList[0].title = MultilingualAllCode.Global.common_tip.challenge;
		this.FormationList[1].title = MultilingualAllCode.Global.common_tip.dailyactive;

		this.refItem();
	}
	onShown() { }
	refItem() {
		this.itemList.forEach((item) => (item.node.active = false));
		this.FormationList.forEach((item, idx) => {
			if (!this.itemList[idx]) {
				let node = cc.instantiate(this.ItemPrefab);
				this.itemList[idx] = node.getComponent(FormationListItems);
				node.parent = this.content;
			}
			this.itemList[idx].node.active = true;
			let list = GameDef.SystemInclude.serverSettlement
				? GModel.employee.getEmployeeFormationInKey(item.key)
				: EmployeeManager.s_instance.getEmployeeFormationInKey(item.key);
			this.itemList[idx].init({
				key: item.key,
				defaultList: list,
				title: item.title,
			});
		});
	}
	onHandlerClick() { }
	onHide() { }
}
