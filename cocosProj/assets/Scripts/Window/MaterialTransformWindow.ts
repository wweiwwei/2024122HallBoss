import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import MaterialTransformManager, { MaterialTransformType } from "../../Scripts/DataManager/MaterialTransformManager";
import { ItemData } from "../../Scripts/DataManager/NewBossOrderManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { MaterialTbl } from "../../Scripts/tblDataManager/MaterialTbl";
import { UpStarTbl } from "../../Scripts/tblDataManager/UpStarTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import { RewardData } from "./CongratulationWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MaterialTransformWindow")
export default class MaterialTransformWindow extends BaseWindow {
	@property(cc.Button) sourceBtn: cc.Button = null;
	@property(cc.Button) targetBtn: cc.Button = null;
	@property(cc.Prefab) knapsackListItem: cc.Prefab = null;

	@property(cc.Label) todayRemain: cc.Label = null;
	@property(cc.Node) slider: cc.Node = null;
	@property(cc.Label) sliderCount: cc.Label = null;
	@property(cc.Button) transformBtn: cc.Button = null;
	private selectState = {
		sourceId: -1,
		targetId: -1,
		count: 0,
		todayRemain: 0,
		demandToStar5: 0,
		canTransformCount: 0

	};
	onShown(args?: any[]) {
		this.updateSelectBtn();
	}
	onHide() { }
	//用来兑换的源，应当是员工满星后多出的ss或s碎片
	onSourceBtnClick() {
		const StorageData = KnapsackManager.s_instance.getAllGoods();
		const employee = EmployeeManager.s_instance.getEmployeeList();
		const fullStarIdList = employee
			.filter((item) => {
				return (
					(item.getStar() === 5 || item.getStar() === 6 || item.getStar() === 7) &&
					GameDataManager.s_instance
						.getConfigPool()
						.getEmployeeTblById(item.getId()).Quality >= 3
				);
			})
			.map((item) => item.getId());
		const idList = Object.keys(StorageData);
		const canTransform: ItemData[] = [];
		idList.forEach((id) => {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(Number(id));
			if (Math.floor(StorageData[id]) > 0 && tbl && tbl.Type === 101) {
				if (fullStarIdList.includes(tbl.EmployeeId)) {
					canTransform.push({
						id: Number(id),
						count: Math.floor(StorageData[id]),
					});
				}
			}
		});
		WindowHelper.s_instance.openWnd(
			"MaterialSelectWindow",
			(args: any) => {
				if (args === "选中材料") {
					this.onTargetBtnClick();
				}
			},
			[
				{
					items: canTransform,
					select_call: (id: number) => {
						this.selectState.sourceId = id;
						this.selectState.targetId = -1;
						this.updateSelectBtn();
					},
					title: "源材料选择",
				},
			]
		);
	}

	//限定都是唯一，所以应当可以根据员工类型id得到员工信息，再得到员工星级
	getSourceStar(id: number) {
		let star = 5;
		const employee = EmployeeManager.s_instance.getEmployeeList();
		employee
			.filter((item) => {
				return (
					(item.getStar() === 5 || item.getStar() === 6 || item.getStar() === 7) &&
					GameDataManager.s_instance
						.getConfigPool()
						.getEmployeeTblById(item.getId()).Quality >= 3
				);
			})
			.some((item) => {
				if (item.getId() === id) {
					star = item.getStar();
					return true;
				}
				return false;
			});
		return star;
	}

	//用于兑换的目标，应当是员工未满五星/六星(与源相关)，且是限定或唯一员工，且等级应和源一样s或ss
	//最多可兑换到升级至五星/六星(与源相关)星的碎片
	onTargetBtnClick() {
		if (!(this.selectState.sourceId > -1)) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.selectfrag);
			return;
		}
		const tbls: MaterialTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllMaterialTbl()
		);
		const _employeeId = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(this.selectState.sourceId).EmployeeId;
		const sourceStar = this.getSourceStar(_employeeId);
		const _employee = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(_employeeId);
		const canTransform: ItemData[] = [];
		const employee = EmployeeManager.s_instance.getEmployeeList();
		const unfullStarIdList = employee
			.filter((item) => {
				return (
					item.getStar() < sourceStar &&
					GameDataManager.s_instance
						.getConfigPool()
						.getEmployeeTblById(item.getId()).Quality >= 3
				);
			})
			.map((item) => item.getId());
		tbls
			.filter((tbl) => tbl.Type === 101)
			.forEach((tbl) => {
				if (unfullStarIdList.includes(tbl.EmployeeId)) {
					const __employee = GameDataManager.s_instance
						.getConfigPool()
						.getEmployeeTblById(tbl.EmployeeId);
					let count = this.caculateDemandForStar(__employee.id, sourceStar);

					if (
						_employee.Quality === __employee.Quality &&
						__employee.Unique === 1 &&
						count > 0
					) {
						console.log(__employee.id);
					}
					if (
						_employee.Quality === __employee.Quality &&
						__employee.Unique === 1 &&
						count > 0
					) {
						canTransform.push({ id: tbl.id, count: 1 });
					}
				}
			});
		WindowHelper.s_instance.openWnd("MaterialSelectWindow", null, [
			{
				items: canTransform,
				select_call: (id: number) => {
					if (this.selectState.sourceId > -1) {
						this.selectState.targetId = id;
					} else {
						this.selectState.targetId = -1;
						ToastHelper.showTip(MultilingualAllCode.Global.toasttip.selectfrag);
					}
					this.updateSelectBtn();
				},
				title: "目标材料选择",
			},
		]);
	}
	//限定唯一员工距离升到*星需要转换多少碎片(算上玩家本身通过碎片或者万能碎片的情况)
	caculateDemandForStar(employeeId: number, start: number): number {
		let employeeList = EmployeeManager.s_instance.getEmployeeList();
		let employees = employeeList
			.filter((item) => item.getId() === employeeId)
			.sort((itemA, itemB) => itemB.getStar() - itemA.getStar());
		if (employees.length === 0 || employees[0].getStar() >= start) {
			//自己没有这个员工,或者已经有一个五星
			return 0;
		}
		//30017,30018,s万能及SS万能碎片
		let tbls: UpStarTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllUpStarTbl()
		);
		let chipId = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(employees[0].getId()).Frag[0];
		let chipCount = KnapsackManager.s_instance.getGoodsById(chipId);
		if (employees[0].getQuality() === 3) {
			let universalChip = KnapsackManager.s_instance.getGoodsById(30017);
			universalChip = 0; //不再算入万能碎片
			let need = 0;
			tbls.forEach((tbl) => {
				if (tbl.Star <= start && employees[0].getStar() < tbl.Star) {
					need += tbl.Ups;
				}
			});
			let ret =
				chipCount + universalChip >= need
					? 0
					: need - chipCount - universalChip;
			return ret;
		} else if (employees[0].getQuality() === 4) {
			let universalChip = KnapsackManager.s_instance.getGoodsById(30018);
			universalChip = 0; //不再算入万能碎片
			let need = 0;
			tbls.forEach((tbl) => {
				if (tbl.Star <= start && employees[0].getStar() < tbl.Star) {
					need += tbl.Upss;
				}
			});
			let ret =
				chipCount + universalChip >= need
					? 0
					: need - chipCount - universalChip;
			return ret;
		}
		return 0;
	}
	updateSelectBtn() {
		if (this.selectState.sourceId > -1) {
			const StorageData = KnapsackManager.s_instance.getAllGoods();
			this.sourceBtn.node.children[0].active = false;
			this.sourceBtn.node.children[1].removeAllChildren();
			let nd = cc.instantiate(this.knapsackListItem);
			nd.parent = this.sourceBtn.node.children[1];
			nd.getComponent(cc.Button).interactable = false;
			// console.log("	Math.floor(StorageData[this.selectState.sourceId]) =", Math.floor( KnapsackManager.s_instance.getAllGoods()[this.selectState.sourceId]))
			nd.getComponent(KnapsackListItem).init(
				this.selectState.sourceId,
				Math.floor(StorageData[this.selectState.sourceId])
			);
			this.sourceBtn.node.children[2].getComponent(cc.Label).string =
				GameDataManager.s_instance
					.getConfigPool()
					.getMaterialTblById(this.selectState.sourceId).Name;
		} else {
			this.selectState.targetId = -1;
			this.sourceBtn.node.children[0].active = true;
			this.sourceBtn.node.children[1].removeAllChildren();
			this.sourceBtn.node.children[2].getComponent(cc.Label).string = "";
			this.sourceBtn.node.children[3].getComponent(cc.Label).string = "";
		}
		this.selectState.canTransformCount = Math.floor(KnapsackManager.s_instance.getAllGoods()[this.selectState.sourceId])
		if (this.selectState.targetId > -1) {
			const _employeeId = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(this.selectState.targetId).EmployeeId;
			const _SourceemployeeId = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(this.selectState.sourceId).EmployeeId;
			const sourceStar = this.getSourceStar(_SourceemployeeId);
			this.selectState.demandToStar5 = this.caculateDemandForStar(
				_employeeId,
				sourceStar
			);
			this.targetBtn.node.children[0].active = false;
			this.targetBtn.node.children[1].removeAllChildren();
			let nd = cc.instantiate(this.knapsackListItem);
			nd.parent = this.targetBtn.node.children[1];
			nd.getComponent(cc.Button).interactable = false;
			nd.getComponent(KnapsackListItem).init(this.selectState.targetId, 1);
			nd.getComponent(KnapsackListItem).countLbl.node.active = false;
			this.targetBtn.node.children[2].getComponent(cc.Label).string =
				GameDataManager.s_instance
					.getConfigPool()
					.getMaterialTblById(this.selectState.targetId).Name;
			this.targetBtn.node.children[3].getComponent(cc.Label).string =
				this.selectState.count.toString();
		} else {
			this.selectState.demandToStar5 = 0;
			this.targetBtn.node.children[0].active = true;
			this.targetBtn.node.children[1].removeAllChildren();
			this.targetBtn.node.children[2].getComponent(cc.Label).string = "";
			this.targetBtn.node.children[3].getComponent(cc.Label).string = "";
		}
		let a = Math.floor(KnapsackManager.s_instance.getAllGoods()[this.selectState.sourceId])
		this.selectState.todayRemain = a ? a : 0
		MaterialTransformManager.s_instance.getTodayRemain(
			this.getCurTransferType()
		);
		this.todayRemain.string = ""
		// this.getCurTransferType() === MaterialTransformType.unKnow
		// 	? ""
		// 	: `gkey_5788:${MaterialTransformManager.s_instance.getTodayRemain(
		// 		this.getCurTransferType()
		// 	)}`;
		this.sourceBtn.node.children[3].getComponent(
			cc.Label
		).string = `${this.selectState.count}/${this.selectState.todayRemain}`;
		if (
			this.selectState.sourceId > -1 &&
			this.selectState.targetId > -1 &&
			this.selectState.canTransformCount > 0
		) {
			this.slider.getComponent(cc.Slider).enabled = true;
		} else {
			this.slider.getComponent(cc.Slider).enabled = false;
		}
	}

	onSliderChange() {
		let pro = this.slider.getComponent(cc.Slider).progress;
		this.slider.getComponent(cc.ProgressBar).progress = pro;
		if (this.selectState.canTransformCount > 0) {
			this.selectState.count = Math.max(
				1,
				Math.floor(this.selectState.canTransformCount * pro)
			);
			this.sliderCount.string = this.selectState.count.toString();
			this.sourceBtn.node.children[3].getComponent(
				cc.Label
			).string = `${this.selectState.count}/${this.selectState.canTransformCount}`;
			this.targetBtn.node.children[3].getComponent(cc.Label).string =
				this.selectState.count.toString();
		} else {
			this.sliderCount.string = "0";
		}
	}
	onChangeBtnClick(event: cc.Event, data: string) {
		if (
			this.selectState.sourceId > -1 &&
			this.selectState.targetId > -1 &&
			this.selectState.canTransformCount > 0
		) {
			if (data === "add") {
				this.selectState.count = Math.min(
					this.selectState.canTransformCount,
					this.selectState.count + 1
				);
				this.sliderCount.string = this.selectState.count.toString();
				this.slider.getComponent(cc.Slider).progress =
					this.selectState.count / this.selectState.canTransformCount;
				this.slider.getComponent(cc.ProgressBar).progress =
					this.selectState.count / this.selectState.canTransformCount;
			} else if (data === "sub") {
				this.selectState.count = Math.max(1, this.selectState.count - 1);
				this.sliderCount.string = this.selectState.count.toString();
				this.slider.getComponent(cc.Slider).progress =
					this.selectState.count / this.selectState.canTransformCount;
				this.slider.getComponent(cc.ProgressBar).progress =
					this.selectState.count / this.selectState.canTransformCount;
			}
			this.sourceBtn.node.children[3].getComponent(
				cc.Label
			).string = `${this.selectState.count}/${this.selectState.canTransformCount}`;
		}
	}
	onTransformBtnClick() {
		if (!(this.selectState.sourceId > -1)) {
			this.onSourceBtnClick();
			return;
		}
		if (!(this.selectState.targetId > -1)) {
			this.onTargetBtnClick();
			return;
		}
		// if (
		// 	MaterialTransformManager.s_instance.getTodayRemain(
		// 		this.getCurTransferType()
		// 	) >= this.selectState.count &&
		// 	this.selectState.count > 0
		// ) 
		{
			if (
				KnapsackManager.s_instance.getGoodsById(this.selectState.sourceId) >=
				this.selectState.count
			) {
				WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					"gkey_5789",
					() => {
						// if (
						// 	MaterialTransformManager.s_instance.getTodayRemain(
						// 		this.getCurTransferType()
						// 	) >= this.selectState.count
						// ) 
						// {
						if (
							KnapsackManager.s_instance.getGoodsById(
								this.selectState.sourceId
							) >= this.selectState.count
						) {
							KnapsackManager.s_instance.subGoods(
								this.selectState.sourceId,
								this.selectState.count
							);
							// MaterialTransformManager.s_instance.addTodayUsed(
							// 	this.selectState.count,
							// 	this.getCurTransferType()
							// );
							let data: RewardData[] = [];
							data.push({
								id: this.selectState.targetId,
								count: this.selectState.count,
							});
							GetRewardHelper.getItemRewardByList(data);
							WindowHelper.s_instance.openWnd("Congratulation", null, [
								{
									reward: data,
									skipObtain: true,
								},
							]);

							const _employeeId = GameDataManager.s_instance
								.getConfigPool()
								.getMaterialTblById(this.selectState.targetId).EmployeeId;
							const sourceStar = this.getSourceStar(_employeeId);
							if (this.caculateDemandForStar(_employeeId, sourceStar) === 0) {
								this.selectState.targetId = -1;
							}
							this.updateSelectBtn();
							this.onSliderChange();
						} else {
							ToastHelper.showTip(
								MultilingualAllCode.Global.toasttip.exchangemax
							);
							this.updateSelectBtn();
						}

						// } else {
						// 	ToastHelper.showTip(
						// 		MultilingualAllCode.Global.toasttip.exchangefragmax
						// 	);
						// 	this.updateSelectBtn();
						// }
					},
					null,
				]);
			} else {
				ToastHelper.showTip(
					MultilingualAllCode.Global.toasttip.exchangefragmax
				);
				this.updateSelectBtn();
			}
		}
		// else {
		// 	this.updateSelectBtn();
		// 	ToastHelper.showTip(MultilingualAllCode.Global.toasttip.exchangemax);
		// }
	}
	getCurTransferType(): MaterialTransformType {
		if (this.selectState.sourceId > 0) {
			const _employeeId = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(this.selectState.sourceId).EmployeeId;
			const _employee = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(_employeeId);
			switch (_employee.Quality) {
				case 3:
					return MaterialTransformType.S;
				case 4:
					return MaterialTransformType.SS;
				default:
					return MaterialTransformType.unKnow;
			}
		} else {
			return MaterialTransformType.unKnow;
		}
	}
}
