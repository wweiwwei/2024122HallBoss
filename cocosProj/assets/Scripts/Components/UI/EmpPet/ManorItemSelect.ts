import { PetsData } from "../../../DataManager/ManorManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import ScrollOptimizer from "../../../Utils/ScrollOptimizer";
import BattleSelectIconItem from "../BattleSelectIconItem";


const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class ManorItemSelect extends BaseComp {
	@property(cc.Prefab) itemPrefab: cc.Prefab = null;
	@property(cc.Node) container: cc.Node = null;
	@property(cc.Node) ScrollNode: cc.Node = null;

	private SelectItems: BattleSelectIconItem[] = [];

	private petList: PetsData[] = [];
	private clickCallBack: Function = null;
	init() {
	}

	initPetList(petList: PetsData[], defaultItem = -1, cb?: Function, equipCheck?: boolean) {
		this.petList = petList;
		this.clickCallBack = cb
		this.SelectItems.forEach(item => item.node.active = false)
		this.petList.forEach((item, idx) => {
			if (!this.SelectItems[idx]) {
				let nd = cc.instantiate(this.itemPrefab)
				nd.parent = this.container
				this.SelectItems[idx] = nd.getComponent(BattleSelectIconItem)
			}
			this.SelectItems[idx].node.active = true;
			this.SelectItems[idx].initPet(item, { cb: this.click_cb.bind(this), equipCheck })
		})
		this.selectItem(defaultItem)
	}
	selectItem(uid: number) {
		this.SelectItems.forEach((item) => {
			if (item.node.active) {
				item.selectedPet(uid)
			}
		})
	}
	click_cb(id: number) {
		if (this.clickCallBack) {
			this.clickCallBack(id)
		}
	}

	/** 除了item创建，所有操作都靠回调完成 */
	commonInit(petList: PetsData[],
		initFunc: (item: BattleSelectIconItem[]) => void,
		selectFunc: (uniqueId: number, item: BattleSelectIconItem[]) => void,
		equipCheck: boolean) {
		petList.forEach(item => {
			let nd = cc.instantiate(this.itemPrefab)
			nd.parent = this.container
			const comp = nd.getComponent(BattleSelectIconItem)
			comp.initPet(item, {
				cb: (uniqueId: number) => {
					selectFunc(uniqueId, this.SelectItems)
				},
				equipCheck
			})
			this.SelectItems.push(comp)
		})
		initFunc(this.SelectItems)
	}

	private ScrollOptimizer: ScrollOptimizer;

	initOnLoad(): void {
		// this.ScrollOptimizer = new ScrollOptimizer(this.ScrollNode);
	}
	hideNode() {
		this.node.active = false;
	}
}
