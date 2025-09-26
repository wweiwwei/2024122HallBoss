import FacilityDecoratePrefab from "../../Scripts/Components/UI/FacilityDetail/FacilityDecoratePrefab";
import FacilityLevelPrefab from "../../Scripts/Components/UI/FacilityDetail/FacilityLevelPrefab";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/FacilityDetailExWindow")
export default class FacilityDetailExWindow extends BaseWindow {
	@property(cc.Node) container: cc.Node = null;
	@property(cc.Prefab) facilityDetailPrefab: cc.Prefab = null;
	@property(cc.Prefab) facilityDecoratePrefab: cc.Prefab = null;

	private decorate: FacilityDecoratePrefab = null;
	private levelInfo: FacilityLevelPrefab = null;
	private facilityid: number = -1;
	onShown(args?: any[]) {
		this.facilityid = args[0]
		this.onchange(null, "1")
	}
	onHide() {
	}
	onchange(e: cc.Event, data: string) {
		if (data === "1") {
			if (!this.levelInfo) {
				let nd = cc.instantiate(this.facilityDetailPrefab)
				nd.parent = this.container
				this.levelInfo = nd.getComponent(FacilityLevelPrefab)
			}
			this.levelInfo.node.active = true;
			this.levelInfo.init(this.facilityid)
			if (this.decorate) { this.decorate.node.active = false }
		} else if (data === "2") {
			if (this.decorate) {
				this.decorate.node.destroy()
				this.decorate = null;
			}
			let nd = cc.instantiate(this.facilityDecoratePrefab)
			nd.parent = this.container
			this.decorate = nd.getComponent(FacilityDecoratePrefab)
			this.decorate.node.active = true;
			this.decorate.init(this.facilityid)
			if (this.levelInfo) { this.levelInfo.node.active = false }
		}
	}
}
