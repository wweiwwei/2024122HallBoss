import Employee from "../../Scripts/Components/Games/Roles/Employee";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import SkillListItem from "../Components/UI/EmployeeDetail/SkillListItem";
import Icon from "../Components/UI/Icon";
import EmployeeManager, { EmployeeExp } from "../DataManager/EmployeeManager";
import KnapsackManager from "../DataManager/KnapsackManager";
import { ItemDataHelper } from "../DataManager/NewBossOrderManager";
import GameActivityHelper from "../DataManager/Pack/GameActivityHelper";
import { Item } from "../Entity/Item";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { ContinuedPackageTbl } from "../tblDataManager/ContinuedPackageTbl";
import { FirstpackageTbl } from "../tblDataManager/FirstpackageTbl";
import { RewardData } from "./CongratulationWindow";
import WindowName from "./WindowName";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/ContinuedPackageWindow")
export default class ContinuedPackageWindow extends BaseWindow {
	// @property(cc.Prefab) skillItemPrefab: cc.Prefab = null;
	@property(cc.Node) employeeNode: cc.Node = null;
	@property(cc.Prefab) EmployeePrefab: cc.Prefab = null;
	@property(cc.Prefab) iconItem: cc.Prefab = null;

	@property(cc.Node) gotoBtn: cc.Node = null;
	@property(cc.Node) iconItemRoot: cc.Node = null;
	@property(cc.Node) getRewardBtn: cc.Node = null;
	@property(cc.Prefab) rewardPrefab: cc.Prefab = null;
	@property(cc.Float) employeeScale = 3;
	@property(cc.Node) showItemNodes: cc.Node = null
	@property(SkillListItem) skillItem: SkillListItem = null;
	@property(SkillListItem) skillItem2: SkillListItem = null;

	/**本次指定金额 */
	@property(cc.Label) numLabel: cc.Label = null

	/**连冲次数 */
	@property(cc.Label) dayNum: cc.Label = null;


	private tbls: ContinuedPackageTbl[] = []
	onShown(args?: any[]) {
		this.gotoBtn.active = false
		this.tbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllContinuedPackageTbl()
		);

		const employeeNode = cc.instantiate(this.EmployeePrefab);
		this.employeeNode.addChild(employeeNode);
		const id1 = this.tbls[0].reward[0];
		const employeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id1);
		employeeNode.scale = this.employeeScale;
		employeeNode.getComponent(Employee).init(id1, true);
		if (employeeTbl.SpecialSkill[0])
			this.skillItem.init(employeeTbl.SpecialSkill[0])


		this.showReward();
		this.dayNum.string = PlayerManager.s_instance.getData().rechargeNum.toString()
	}

	private isHaveReward(num) {
		let data = PlayerManager.s_instance.getData().haveRechargeReward.find((d) => {
			if (d == num)
				return d
		})
		if (data) {
			return true
		}
		return false
	}


	@message(EventName.AddRechargeNum)
	showReward() {
		if (!cc.isValid(this.node)) return
		this.iconItemRoot.active = false
		this.showItemNodes.active = false
		let tbl = this.tbls.find((d) => {
			if (PlayerManager.s_instance.getData().rechargeNum == 0) {
				return d
			}
			else if (PlayerManager.s_instance.getData().rechargeNum >= d.num && !this.isHaveReward(d.id))
				return d
		})

		if (!tbl) {
			let copyArr = this.tbls.slice()
			tbl = copyArr.find((d) => {
				if (!this.isHaveReward(d.id))
					return d
			})
		}
		if (!tbl) {
			this.getRewardBtn.active = false
			WindowHelper.s_instance.closeWnd(WindowName.ContinuedPackage, () => { })
			return
		}

		// this.numLabel.string = (tbl.require / 100).toString()
		this.showItemNodes.children.forEach((d) => {
			d.destroy()
		})
		const items = ItemDataHelper.formatItemsFromList(tbl.reward);
		if (tbl.num == 1) {
			let a = items.shift()
			items.map(item => {
				const node = cc.instantiate(this.rewardPrefab);
				node.getComponent(KnapsackListItem).init(item.id, item.count, false);
				node.parent = this.showItemNodes
			})

			const item = cc.instantiate(this.iconItem);
			this.iconItemRoot.addChild(item);
			item.getComponent(Icon).init(a.id)
			item.y = -37
			this.iconItemRoot.active = true
			this.iconItemRoot.on(cc.Node.EventType.TOUCH_START, () => {
				this.onOpenHeroItem(a.id)
			})
		}
		else {
			this.showItemNodes.active = true
			items.map(item => {
				const node = cc.instantiate(this.rewardPrefab);
				node.getComponent(KnapsackListItem).init(item.id, item.count, false);
				node.parent = this.showItemNodes
			})
		}

		this.numLabel.string = tbl.require.toString()

		this.dayNum.string = PlayerManager.s_instance.getData().rechargeNum.toString()
		// this.gotoBtn.active = !PlayerManager.s_instance.isGetRechargeReward() || GameActivityHelper.s_instance.getPlayerMoney() < tbl.require / 100;
		// this.gotoBtn.active = KnapsackManager.s_instance.getGoodsById(30079) < tbl.require
		// this.getRewardBtn.active = KnapsackManager.s_instance.getGoodsById(30079) >= tbl.require//PlayerManager.s_instance.isGetRechargeReward() && GameActivityHelper.s_instance.getPlayerMoney() > tbl.require / 100;
	}

	onOpenHeroItem(id: number) {
		const exp = new EmployeeExp(9999999, id);
		WindowHelper.s_instance.openWnd("EmployeePreview", null, [exp]);
	}

	// 去商场
	onGotoClick() {
		WindowHelper.s_instance.closeWnd(WindowName.ContinuedPackage, () => {
			WindowHelper.s_instance.openWnd("ChargeOrigin", null, [
				{ shopType: "normal", defaultPage: 2 },
			]);
		});
	}

	// 领取奖励
	onGetRewardClick() {
		// if (!PlayerManager.s_instance.isGetRechargeReward()) {
		// 	ToastHelper.showTip("gkey_3222")
		// 	return
		// }
		let tbl = this.tbls.find((d) => {
			if (PlayerManager.s_instance.getData().rechargeNum == 0) {
				return d
			}
			else if (PlayerManager.s_instance.getData().rechargeNum >= d.num && !this.isHaveReward(d.id))
				return d
		})


		if (!tbl) {
			let copyArr = this.tbls.slice()
			tbl = copyArr.find((d) => {
				if (!this.isHaveReward(d.id))
					return d
			})
		}
		if (KnapsackManager.s_instance.getGoodsById(30079) < tbl.require) {
			WindowHelper.s_instance.openWnd("CommonConfirm", null, [
				"粉钻不足，请先购买粉钻，粉钻可用于购买游戏内付费内容",
				() => {
					WindowHelper.s_instance.openWnd("ChargeOrigin", null, [
						{ shopType: "normal", defaultPage: 2 },
					]);
				}])
			return
		}


		if (KnapsackManager.s_instance.subGoods(30079, tbl.require)) {
			PlayerManager.s_instance.getData().haveRechargeReward.push(tbl.id)
			PlayerManager.s_instance.addRechargeNum()//记录充值次数
			let items = ItemDataHelper.formatItemsFromList(tbl.reward);
			if (tbl.num == 1) {
				let a = items.shift()
				EmployeeManager.s_instance.addEmployeeById(a.id, true, () => {
					this.showReward()
				})
			}
			else {
				WindowHelper.s_instance.openWnd("Congratulation", () => {
					this.showReward()
				}, [{ reward: items }]);
			}
		}
	}

	onHide() { }
}
