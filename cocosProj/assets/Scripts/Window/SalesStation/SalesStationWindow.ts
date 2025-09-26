import EmployeeOnSalesStation from "../../Components/Games/Roles/EmployeeOnSalesStation";
import EmployeeSelected from "../../Components/Games/Roles/EmployeeSelected";
import SalesStationItem from "../../Components/UI/SalesStation/SalesStationItem";
import EventName from "../../Config/EventName";
import EmployeeManager from "../../DataManager/EmployeeManager";
import FormulaManager from "../../DataManager/FormulaManager";
import SalesStationManager, {
	SalesStationData,
} from "../../DataManager/SalesStationManager";
import TreasureChestManager from "../../DataManager/TreasureChestManager";
import { Debounce, message } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import RuleTextHelper from "../../Helper/RuleTextHelper";
import SaleStationBuffHelper from "../../Helper/SalesStation/SaleStationBuffHelper";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import { FormulaAttrTbl } from "../../tblDataManager/FormulaAttrTbl";
import DateTool from "../../Utils/DateTool";
import numToString from "../../Utils/numToString";
import ProbabilityTool from "../../Utils/ProbabilityTool";
import WindowName from "../WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/SalesStation/SalesStationWindow")
export default class SalesStationWindow extends BaseWindow {
	@property(cc.Prefab) ItemPrefab: cc.Prefab = null;
	@property(cc.Node) stationContent: cc.Node = null;
	@property(cc.Prefab) customPrefab: cc.Prefab = null;
	@property(cc.Node) customContent: cc.Node = null; //顾客节点
	@property(cc.Prefab) employeePrefab: cc.Prefab = null;
	@property(cc.Node) employeeContent: cc.Node = null;
	@property(cc.Node) sliderMove: cc.Node = null; //编辑模式下移动，非编辑模式恢复
	@property([EmployeeSelected]) employeeList: EmployeeSelected[] = []; //收银员工节点
	@property([cc.Node]) comboTypeNode: cc.Node[] = [];
	@property(cc.Label) customChargeCount: cc.Label = null;

	private stationList: SalesStationItem[] = [];
	private mode: "normal" | "edit" | "pause" = "normal";

	private custom: { [idx: number]: EmployeeOnSalesStation } = {};
	private tempData: SalesStationData = null;

	private customList: EmployeeOnSalesStation[] = [];
	private customGenerateTimeCum: number = 0; //顾客生成累计间隔
	private shecdulTime = 0.5;
	onShown() {
		for (let i = 0; i < 6; i++) {
			let nd = cc.instantiate(this.ItemPrefab);
			nd.parent = this.stationContent;
			nd.position = cc.v2(
				i % 2 === 0 ? -230 : 250,
				(1 - Math.floor(i / 2)) * 300 - 210
			);
			this.stationList[i] = nd.getComponent(SalesStationItem);
		}
		SalesStationManager.s_instance.synHangupConsume();
		SalesStationManager.s_instance.isHaveSynHangupConsumeData();
		let customs = SalesStationManager.s_instance.getCustomListInfo();
		if (customs.length === 0) {
			SalesStationManager.s_instance.enterCustomerOnce();
		}
		this.refItem();
		this.syncCustomer();
		this.schedule(this.addCustomer, this.shecdulTime, cc.macro.REPEAT_FOREVER);
		SalesStationManager.s_instance.getConvertReturn();
		this.scheduleOnce(() => {
			SalesStationManager.s_instance.updateSalesStationUnlockInfo(11001);
			SalesStationManager.s_instance.updateSalesStationUnlockInfo(11002);
		}, 0.1);

		Dispatcher.dispatchEvent(EventName.hideCreatorBubble)
	}

	@message(EventName.refSalesStationCustom) //顾客有增删时调用
	@Debounce(0.2)
	syncCustomer() {
		let customs = SalesStationManager.s_instance.getCustomListInfo();
		customs.forEach((item) => {
			if (!this.custom[item.uniqueId]) {
				let node = cc.instantiate(this.customPrefab);
				node.parent = this.customContent;
				let comp = node.getComponent(EmployeeOnSalesStation);
				this.custom[item.uniqueId] = comp;
				this.custom[item.uniqueId].init(item.uniqueId);
				console.log("增加顾客", item.uniqueId);
			}
		});
		Object.keys(this.custom).forEach((key) => {
			if (customs.findIndex((item) => item.uniqueId === Number(key)) === -1) {
				this.custom[Number(key)].node.removeFromParent();
				delete this.custom[Number(key)];
				console.log(key, "顾客节点被移除");
			}
		});
	}
	stopAllCustom() {
		Object.keys(this.custom).forEach((key) => {
			this.custom[Number(key)].stopCustomState();
		});
	}
	startAllCustom() {
		this.stopAllCustom(); //防呆
		Object.keys(this.custom).forEach((key) => {
			this.custom[Number(key)].updateCustomState();
		});
	}
	addCustomer() {
		let dt = SaleStationBuffHelper.getCustomerInterval() / 1000;
		if (this.customGenerateTimeCum >= dt) {
			this.customGenerateTimeCum = 0;
			if (this.mode === "normal") {
				let max = SaleStationBuffHelper.getCustomGenerateMaxCount();
				let count = ProbabilityTool.getRandomInt(1, max);
				let time = (dt * 0.5) / count;
				for (let i = 0; i < count; i++) {
					cc.tween(this.node)
						.delay(time * i)
						.call(() => {
							SalesStationManager.s_instance.enterCustomerOnce();
						})
						.start();
				}
			}
		} else {
			this.customGenerateTimeCum += this.shecdulTime;
		}
	}
	@message([EventName.refSalesStation])
	@Debounce(0.5)
	refItem() {
		if (this.mode === "pause") {
			return;
		}
		this.tempData =
			this.mode === "edit"
				? SalesStationManager.s_instance.getTempEditStationInfo()
				: SalesStationManager.s_instance.getSalesStationData(); //编辑模式下数据会被改变
		this.stationList.forEach((item, idx) => {
			item.init(
				{
					refData: this.tempData.stationInfo[idx],
					index: idx,
					mode: this.mode,
				},
				{ comboTypeNodeRef: this.comboTypeNode[idx] }
			);
		});
		this.tempData.shopAssistantIdList.forEach((id, idx) => {
			if (idx < this.tempData.shopAssistantUnlockCount) {
				if (this.mode === "edit") {
					const expData = EmployeeManager.s_instance.getEmployeeExpDataById(id);
					this.employeeList[idx].node.active = true;
					this.employeeList[idx].showEmployeeOrAddBtn(
						true,
						expData ? expData.getId() : -1
					);
				} else {
					this.employeeList[idx].node.active = id > -1;
					if (id > -1) {
						const expData =
							EmployeeManager.s_instance.getEmployeeExpDataById(id);
						this.employeeList[idx].init(expData.getId());
					}
				}
			} else {
				this.employeeList[idx].node.active = false;
			}
		});
		this.customContent.active = this.mode !== "edit";
	}

	onHide() { }
	initOnLoad(): void { }
	onSettingBtnClick() {
		if (this.mode === "normal") {
			this.mode = "edit";
			this.stopAllCustom();
			SalesStationManager.s_instance.generateTempEditData();
			this.refItem();
			WindowHelper.s_instance.openWnd("EditSelectWindow", null, [
				this.onHandlerSetting.bind(this),
			]);
			cc.tween(this.sliderMove)
				.to(0.15, { position: cc.v2(0, 40) })
				.start();
		}
	}
	onHandlerSetting(data: string) {
		this.mode = "normal";
		if (data === "confirm") {
			SalesStationManager.s_instance.saveEditData();
		}

		SalesStationManager.s_instance.clearEditData();

		if (data === "cancel") {
			this.tempData = null
			this.refItem()
		}
		cc.tween(this.sliderMove)
			.to(0.15, { position: cc.v2(0, 0) })
			.start();
		//编辑模式下，认为不刷新顾客，即当作即时刷新
		this.refItem();
		this.startAllCustom();
	}
	onManagermentBtnClick() {
		this.mode = "pause";
		this.stopAllCustom();
		WindowHelper.s_instance.openWnd("SaleStationEmployeeWindow", () => {
			this.mode = "normal";
			this.refItem();
			this.startAllCustom();
		});
	}
	onComboPokedexBtnClick() {
		this.mode = "pause";
		this.stopAllCustom();
		WindowHelper.s_instance.openWnd("ComboPokedexWindow", () => {
			this.mode = "normal";
			this.refItem();
			this.startAllCustom();
		});
	}
	onCloseBtnClicked(event: any, data: any): void {
		if (this.mode === "edit") {
			WindowHelper.s_instance.closeWnd(WindowName["EditSelectWindow"]);
		}
		this.stopAllCustom();
		SalesStationManager.s_instance.clearEditData();
		SalesStationManager.s_instance.syncLogicTime();
		super.onCloseBtnClicked(event, data);
	}

	onEmployeeChangeClick(_: never, idx: string) {
		if (this.mode !== "edit") {
			return;
		}
		WindowHelper.s_instance.openWnd("SingleEmployeeSelectedWindow", null, [
			{
				title: MultilingualAllCode.SalesStationWindow.text1,
				defaultEmployeeId: this.tempData.shopAssistantIdList[idx],
				LvLimit: 30,
				enableCallback: (id: number) => {
					this.tempData.shopAssistantIdList[idx] = id;
					this.refItem();
					return true;
				},
				disableCallback: () => {
					this.tempData.shopAssistantIdList[idx] = -1;
					this.refItem();
					return true;
				},
			},
		]);
	}
	openRuleWindow() {
		WindowHelper.s_instance.openWnd("CommonRule", null, ["salesStation"]);
	}
	openHangupState() {
		let infos = SalesStationManager.s_instance.getHangupStatisticsInfo();
		console.log("test- infos =", infos);
		if (infos.length === 0) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nosalesinfo);
		} else {
			let allText: string[] = [];
			infos.forEach((info) => {
				let stringList: string[] = [];
				stringList.push(
					`${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text2)} \n${DateTool.formatDate(
						info.startTime,
						"MM-DD hh:mm"
					)}->${DateTool.formatDate(info.endTime, "MM-DD hh:mm")}\n`
				);
				console.log("test- stringList 1=", `${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text2)} \n${DateTool.formatDate(
					info.startTime,
					"MM-DD hh:mm"
				)}->${DateTool.formatDate(info.endTime, "MM-DD hh:mm")}\n`)
				stringList.push(
					`${LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.SalesStationWindow.text3, [`${DateTool.formatToDDHHMM(info.endTime - info.startTime)}`]))}\n\n`
				);
				console.log("test- stringList 2=", `${LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.SalesStationWindow.text3, [`${DateTool.formatToDDHHMM(info.endTime - info.startTime)}`]))}\n\n`
				)
				stringList.push(`${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text4)}\n`);
				console.log("test- stringList 3=", `${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text4)}\n`)
				console.log("test- info.knapsackInfo =", info.knapsackInfo)
				Object.keys(info.knapsackInfo)
					// .map((id) => Number(id))
					.forEach((id) => {
						console.log("test- id =", id)
						var formulaTbl: FormulaAttrTbl = FormulaManager.s_instance.getFormulaTblById(parseInt(id));
						console.log("test- formulaTbl =", formulaTbl)
						stringList.push(`${formulaTbl.Name}: ${LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.SalesStationWindow.text5, [`${info.knapsackInfo[id]}`]))};\n`);
						console.log("test- stringList 4=", `${formulaTbl.Name}: ${LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.SalesStationWindow.text5, [`${info.knapsackInfo[id]}`]))};\n`)
					});
				stringList.push(`\n`);
				if (Object.keys(info.knapsackInfo).length === 0) {
					stringList.push(`${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text6)}\n`);
					console.log("test- stringList 4-1=", `${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text6)}\n`)
				} else {
					if (info.isPay) {
						stringList.push(`${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text7)}\n`);
						console.log("test- stringList 5=", `${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text7)}\n`)
					} else {
						stringList.push(`${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text8)}\n`);
						console.log("test- stringList 6=", `${LanguageTool.setLabelString(MultilingualAllCode.SalesStationWindow.text8)}\n`)
					}
				}
				info.profit.forEach((item) => {
					if (item.id === 0) {
						stringList.push(`${LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.SalesStationWindow.text9, [`${numToString.s_instance.getNumStringOn10000(item.count)}`]))}\n`);
						console.log("test- stringList 7=", `${LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.SalesStationWindow.text9, [`${numToString.s_instance.getNumStringOn10000(item.count)}`]))}\n`)
					} else if (item.id === 2) {
						stringList.push(`${LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.SalesStationWindow.text10, [`${numToString.s_instance.getNumStringOn10000(item.count)}`]))}\n`
						);
						console.log("test- stringList 8=", `${LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.SalesStationWindow.text10, [`${numToString.s_instance.getNumStringOn10000(item.count)}`]))}\n`)
					} else {
						//
						stringList.push(
							`id${item.id}: ${numToString.s_instance.getNumStringOn10000(
								item.count
							)}\n`
						);
						console.log("test- stringList 9=", `id${item.id}: ${numToString.s_instance.getNumStringOn10000(
							item.count
						)}\n`)
					}
				});
				allText.push(stringList.join(""));
			});

			WindowHelper.s_instance.openWnd("SalesStationHangupInfoWindow", null, [
				{
					text: allText.join("\n-------------------------\n\n"),
					title: MultilingualAllCode.SalesStationWindow.text11,
				},
			]);
		}
	}
}
