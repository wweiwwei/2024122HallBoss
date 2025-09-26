import GodListItem from "../../Scripts/Components/UI/God/GodListItem";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { StatueItemTbl } from "../../Scripts/tblDataManager/StatueItemTbl";
import { StatueQualityTbl } from "../../Scripts/tblDataManager/StatueQualityTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property, menu } = cc._decorator;
const ColorArr = [
	["#FFFFFF", ""],
	["#86E44A", ""],
	["#30ACF5", ""],
	["#9D7DFE", ""],
	["#FAC852", ""],
];
@ccclass
@menu("Window/SuceessGodWindow")
export default class SuceessGodWindow extends BaseWindow {
	@property(cc.Node) lineNode: cc.Node = null;
	@property(cc.Node) pzNode: cc.Node = null;
	@property(cc.Node) godItemNode: cc.Node = null;

	private id: number = null;
	private level: number = null;
	private statueItemTbl: StatueItemTbl = null;
	private statueQualityTbl: StatueQualityTbl[] = null;
	onShown(args?: any[]) {
		ColorArr[0][1] = MultilingualAllCode.Global.color.white;
		ColorArr[1][1] = MultilingualAllCode.Global.color.green;
		ColorArr[2][1] = MultilingualAllCode.Global.color.blue;
		ColorArr[3][1] = MultilingualAllCode.Global.color.purple;
		ColorArr[4][1] = MultilingualAllCode.Global.color.gold;

		this.id = args[0];
		this.level = args[1] - 1;
		let _newLevel = args[1]; // 最新的等级
		// 品质
		this.pzNode.active = false;
		this.godItemNode.getComponent(GodListItem).init(args[0], args[1]);

		this.statueItemTbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllStatueItemTbl()
		).filter((m) => m.id == this.id)[0];
		this.statueQualityTbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllStatueQualityTbl()
		);
		Loader.loadEmployeeImg(
			this.statueItemTbl.SmailImg,
			(img: cc.SpriteFrame) => {
				this.lineNode
					.getChildByName("icon")
					.getComponent(cc.Sprite).spriteFrame = img;
			},
			() => { }
		);

		let oldQu = -1; // 旧品质
		let newQu = -1; // 新品质

		for (let i = this.statueQualityTbl.length - 1; i >= 0; i--) {
			let qu = this.statueQualityTbl[i];
			if (qu.level <= this.level && oldQu == -1) {
				oldQu = qu.quality;
			}
			if (qu.level <= _newLevel && newQu == -1) {
				newQu = qu.quality;
			}
		}

		this.lineNode.getChildByName("shuxing").getComponent(cc.Label).string =
			this.statueItemTbl.BuffDescription;
		this.lineNode.getChildByName("shuxing").color = new cc.Color().fromHEX(
			ColorArr[oldQu][0]
		);
		this.lineNode.getChildByName("before").getComponent(cc.Label).string =
			this.statueItemTbl.ValueType == 0
				? `+${this.statueItemTbl.BuffValue[this.level - 1]}`
				: `+${this.statueItemTbl.BuffValue[this.level - 1] / 100}%`;
		this.lineNode.getChildByName("before").color = new cc.Color().fromHEX(
			ColorArr[oldQu][0]
		);

		this.lineNode.getChildByName("jiantou").color = new cc.Color().fromHEX(
			ColorArr[newQu][0]
		);
		this.lineNode.getChildByName("after").getComponent(cc.Label).string =
			this.statueItemTbl.ValueType == 0
				? `+${this.statueItemTbl.BuffValue[this.level]}`
				: `+${this.statueItemTbl.BuffValue[this.level] / 100}%`;
		this.lineNode.getChildByName("after").color = new cc.Color().fromHEX(
			ColorArr[newQu][0]
		);

		if (oldQu < newQu) {
			this.pzNode.active = true;
			this.pzNode.getChildByName("color_1").color = new cc.Color().fromHEX(
				ColorArr[oldQu][0]
			);
			this.pzNode.getChildByName("color_1").getComponent(cc.Label).string =
				ColorArr[oldQu][1];

			this.pzNode.getChildByName("color_2").color = new cc.Color().fromHEX(
				ColorArr[newQu][0]
			);
			this.pzNode.getChildByName("color_2").getComponent(cc.Label).string =
				ColorArr[newQu][1];
		}
	}

	onHide() { }
}
