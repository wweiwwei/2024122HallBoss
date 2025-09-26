import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import EmployeeManager, {
	EmployeeExp,
	SurmountKey,
} from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import KnapsackManager from "../../DataManager/KnapsackManager";
import PlayerManager from "../../DataManager/PlayerManager";
import TalentEffectManager from "../../DataManager/TalentEffectManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import { NewTalentEffectTbl } from "../../tblDataManager/NewTalentEffectTbl";
import { SurmountConsumeTbl } from "../../tblDataManager/SurmountConsumeTbl";
import { SurmountTbl } from "../../tblDataManager/SurmountTbl";
import ArrayTool from "../../Utils/ArrayTool";
import EmpSurmountAttrItem from "./EmpSurmountAttrItem";
import Icon from "./Icon";
import KnapsackListItem from "./Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class EmpSurmountItem extends BaseComp {
	@property(Icon) iconComp: Icon = null;
	@property(cc.Button) breakupBtn: cc.Button = null;
	@property(cc.Button) attrBreakupBtn: cc.Button = null;
	@property(cc.Node) launch: cc.Node = null;
	@property(cc.Node) break: cc.Node = null;
	@property(cc.ScrollView) bufScroll: cc.ScrollView = null;
	@property(cc.Node) bufContent: cc.Node = null;
	@property(cc.Node) bufItemClone: cc.Node = null;
	@property(cc.ScrollView) demandScroll: cc.ScrollView = null;
	@property(cc.Node) demandContent: cc.Node = null;
	@property(cc.Prefab) knapsackListItem: cc.Prefab = null;
	@property(cc.Node) AttrComps: cc.Node[] = [];
	@property(cc.Node) AttrInfoNodes: cc.Node[] = [];
	@property(KnapsackListItem) upgradeDemand: KnapsackListItem = null;
	@property(KnapsackListItem) upgradecoinDemand: KnapsackListItem = null;

	@property(cc.Node) upgradeLv: cc.Node = null;
	@property(KnapsackListItem) upgradeLv10: KnapsackListItem = null;
	@property(cc.Label) surmountLvTip: cc.Label = null;
	@property(cc.Prefab) aniBreakup: cc.Prefab = null;
	@property(cc.Prefab) aniAttrLvup: cc.Prefab = null;
	private static curSelected: SurmountKey = "Attack";
	private AttrItems: { [name: string]: EmpSurmountAttrItem } = {};
	private AttrinfoItems: { [name: string]: cc.Node } = {};

	private surmountTbls: { [quality: number]: SurmountTbl[] } = {};
	private surmountConsumeTbl: { [quality: number]: SurmountConsumeTbl[] } = {};
	private materialId = 30068;//资质石id
	private material2Id = 30067;//进化id
	private expData: EmployeeExp;
	private keyList: string[] = [];
	init(expData: EmployeeExp) {
		this.expData = expData;
		let tbls: SurmountTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllSurmountTbl()
		);
		tbls.forEach((tbl) => {
			if (!this.surmountTbls[tbl.EmployeeQuality]) {
				this.surmountTbls[tbl.EmployeeQuality] = [];
			}
			this.surmountTbls[tbl.EmployeeQuality][tbl.Lv - 1] = tbl;
		});
		let tbls2: SurmountConsumeTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllSurmountConsumeTbl()
		);
		tbls2.forEach((tbl2) => {
			if (!this.surmountConsumeTbl[tbl2.EmployeeQuality]) {
				this.surmountConsumeTbl[tbl2.EmployeeQuality] = [];
			}
			this.surmountConsumeTbl[tbl2.EmployeeQuality][tbl2.Lv - 1] = tbl2;
		});
		let keys = this.expData.getSurmountKeys()
		keys.forEach((key, idx) => {
			this.AttrItems[key] = this.AttrComps[idx].getComponent(EmpSurmountAttrItem);
			this.AttrinfoItems[key] = this.AttrInfoNodes[idx];
			this.keyList.push(key);
		})
		this.updateAttrs();
	}

	@message(EventName.SurmountStateChange)
	updateAttrs() {
		let surmount = this.expData.getSurmount();
		let surmountkeys = this.expData.getSurmountKeys();
		let exist = KnapsackManager.s_instance.getGoodsById(this.materialId);
		let openCount = this.expData.getEmployeeOpenSurmountCount()//最高可以突破几次
		surmountkeys.forEach((key) => {
			let lv: number = surmount[key];
			this.AttrItems[key].init({ Lv: lv, maxLv: Math.min(openCount * 10, surmount.surmountLevel + 1), attrname: key, click_call: this.onClickAttr.bind(this), });
			this.AttrItems[key].setSelected(EmpSurmountItem.curSelected);
			let mtr = exist >= this.surmountConsumeTbl[this.expData.getQuality()][Math.min(lv, openCount * 10 - 1)][key + "Consume"] && lv < openCount * 10 && lv <= surmount.surmountLevel;
			let gold = PlayerManager.s_instance.getMoney() >= this.surmountConsumeTbl[this.expData.getQuality()][Math.min(surmount[EmpSurmountItem.curSelected], openCount * 10 - 1)]["GoldConsume"];
			this.AttrItems[key].setRedTag(mtr && gold);
		});
		let surmountLv = surmount.surmountLevel;
		let demandMaterial = exist >= this.surmountConsumeTbl[this.expData.getQuality()][Math.min(surmount[EmpSurmountItem.curSelected], openCount * 10 - 1)][EmpSurmountItem.curSelected + "Consume"];
		let demandgold = PlayerManager.s_instance.getMoney() >= this.surmountConsumeTbl[this.expData.getQuality()][Math.min(surmount[EmpSurmountItem.curSelected], openCount * 10 - 1)].GoldConsume;
		this.attrBreakupBtn.interactable = surmountLv >= surmount[EmpSurmountItem.curSelected] && demandMaterial && demandgold && surmountLv < openCount * 10;
		let can = surmountkeys.every((key) => surmount[key] >= surmountLv + 1);
		this.breakupBtn.node.active = can && (openCount !== 2 || GameDef.SystemInclude.surmount2);
		this.launch.active = !can;
		this.break.active = can;
		if (can) {
			this.upgradeLv10.node.active = surmountLv < openCount * 10;
			this.upgradeLv10.init(this.material2Id, this.surmountTbls[this.expData.getQuality()][Math.min(openCount * 10 - 1, surmountLv)].Consume, true, true);
		}
		surmountkeys.forEach((key) => {
			let lv: number = surmount[key];
			if (lv >= 0) {
				console.log(EmpSurmountItem.curSelected);
				let showNext = key === EmpSurmountItem.curSelected && surmount[EmpSurmountItem.curSelected] <= surmountLv && lv < openCount * 10;
				let surmounttbl = this.surmountTbls[this.expData.getQuality()][!showNext ? lv - 1 : Math.min(lv, openCount * 10 - 1)]; //属性不可升级时显示下一级效果
				if (surmounttbl) {
					let nd = this.AttrinfoItems[key];
					let rate = ["Hit", "Agility", "Crit_Immune", "Crit", "Crit_Damage", "Crit_Resistance"].some((item) => item == key);
					nd.getChildByName("value").getComponent(cc.Label).string = rate ? `+${surmounttbl[key] / 100}%` : `+${surmounttbl[key]}`;
					nd.getChildByName("value").color = showNext ? cc.Color.GREEN : cc.Color.BLACK;
				} else {
					this.AttrinfoItems[key].getChildByName("value").getComponent(cc.Label).string = `+0`;
					this.AttrinfoItems[key].getChildByName("value").color = cc.Color.BLACK;
				}
			}
		});

		let tbls = this.surmountConsumeTbl[this.expData.getQuality()];
		let lv = surmount[EmpSurmountItem.curSelected];
		let tbl = tbls[lv >= tbls.length ? tbls.length - 1 : lv];
		this.upgradeDemand.node.active = lv < openCount * 10;
		this.upgradecoinDemand.node.active = lv < openCount * 10;
		this.upgradeDemand.init(0, tbl.GoldConsume, true, true);
		this.upgradecoinDemand.init(this.materialId, tbl[EmpSurmountItem.curSelected + "Consume"], true, true);

		this.iconComp.init(this.expData.getId(), this.expData.getStar());
		this.surmountLvTip.string = `${surmountLv}/${openCount * 10}`;
	}
	onClickAttr(attrname: SurmountKey) {
		EmpSurmountItem.curSelected = attrname;
		this.updateAttrs();
	}
	public zindexCount = 1;
	onSurmountAttrLevelup() {
		let op = () => {
			let tbls: NewTalentEffectTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewTalentEffectTbl())
			var tempTblArr = tbls.filter((tbl) => {//未点亮技能
				if (tbl.bufftype == 2004) {
					return tbl
				}
			})
			let level = this.expData.getSurmountAttr(EmpSurmountItem.curSelected)
			for (let i = 0; i < tempTblArr.length; i++) {
				const tbl = tempTblArr[i];
				const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tbl.id)
				if ((level + 1) <= tbl.LimitRelease && !isUpdate) {
					if (i == 0) {
						ToastHelper.showTip("gkey_6127");
						return false
					}
					else {
						const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tempTblArr[i - 1].id)
						if (i > 0 && (level + 1) >= tempTblArr[i - 1].LimitRelease && !isUpdate) {
							ToastHelper.showTip("gkey_6127");
							return false
						}
					}
				}
			}
			return true
		}

		if (!op())
			return
		let node = cc.instantiate(this.aniAttrLvup);
		node.parent = this.AttrItems[EmpSurmountItem.curSelected].node;
		this.zindexCount++;
		this.AttrItems[EmpSurmountItem.curSelected].node.zIndex = this.zindexCount;
		node.getComponent(cc.Animation).play("NodeUpGrade-1", 0);
		node.getComponent(cc.Animation).on("stop", () => {
			node.removeFromParent();
		});
		this.expData.levelupSurmountAttr(EmpSurmountItem.curSelected);
		let index = this.keyList.indexOf(EmpSurmountItem.curSelected);
		if (index > -1) {
			//自动跳下一个可升级项
			for (let i = 1; i <= this.keyList.length; i++) {
				let key = this.keyList[index + (i % this.keyList.length)];
				let surmount = this.expData.getSurmount();
				if (surmount[key] === surmount.surmountLevel) {
					EmpSurmountItem.curSelected = key as SurmountKey;
					break;
				}
			}
		}
		this.updateAttrs();
	}
	onSurmountLevelup() {
		let surmount = this.expData.getSurmount();
		let openCount = this.expData.getEmployeeOpenSurmountCount()
		if (openCount === 2 && !GameDef.SystemInclude.surmount2) {
			ToastHelper.showTip('暂未开放')
			return
		}
		if (surmount.surmountLevel < openCount * 10) {
			let exist = KnapsackManager.s_instance.getGoodsById(30067);
			if (exist >= this.surmountTbls[this.expData.getQuality()][surmount.surmountLevel].Consume) {
				WindowHelper.s_instance.openWnd("CommonConfirm", null, ["gkey_5750",
					() => {
						let exist = KnapsackManager.s_instance.getGoodsById(30067);
						if (exist >= this.surmountTbls[this.expData.getQuality()][surmount.surmountLevel].Consume) {
							this.expData.levelupSurmount();
							this.updateAttrs();
						} else {
							ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_jewel);
						}
					},
					null,
				]);
			} else {
				ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_jewel);
			}
		}
	}
}
