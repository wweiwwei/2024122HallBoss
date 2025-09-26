import EventName from "../../Config/EventName";
import EmployeeManager from "../../DataManager/EmployeeManager";
import EnemyManager from "../../DataManager/EnemyManager";
import FacilityManager from "../../DataManager/FacilityManager";
import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class EnemyListItem extends BaseComp {
	@property(cc.Sprite)
	iconSp: cc.Sprite = null;

	@property(cc.Label)
	nameLbl: cc.Label = null;

	@property(cc.Label)
	rewardNum: cc.Label = null;

	@property(cc.Node)
	bg: cc.Node = null;

	@property(cc.SpriteFrame)
	otherBgImg: cc.SpriteFrame = null;

	@property(cc.SpriteFrame)
	selfBgImg: cc.SpriteFrame = null;

	@property(cc.Label)
	battleVal: cc.Label = null;

	@property(cc.Button)
	battleBtn: cc.Button = null;

	@property(cc.Label)
	btnTxt: cc.Label = null;

	@property(cc.Node)
	reward: cc.Node = null;

	@property(cc.Node)
	reward2: cc.Node = null;

	@property(cc.Sprite)
	iconSp2: cc.Sprite = null;

	@property(cc.Label)
	rewardNum2: cc.Label = null;

	private ItemIndex: number;

	init(index) {
		this.ItemIndex = index;
		const BattleTbls = EnemyManager.s_instance.getBattleTbls();
		let tbl = BattleTbls[index];
		let playerId = EnemyManager.s_instance.getEnemyPlayerIdByRank(index);
		const tbl2 = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(playerId);
		//玩家头像
		Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
			this.iconSp.spriteFrame = img;
		});
		//名字
		this.nameLbl.string =
			tbl2.Name + MultilingualAllCode.Global.common_tip.text_team;
		//战力
		let val = EnemyManager.s_instance.getEnemyBattleValByRank(index);
		this.battleVal.string =
			val > 1000000
				? numToString.s_instance.getNumStringMoreDetail(val)
				: val.toString();
		//积分

		this.rewardNum.node.active = false;
		this.rewardNum2.node.active = false;
		if (tbl.score > 0) {
			this.rewardNum.node.active = true;
			this.rewardNum.string =
				"x" + numToString.s_instance.getNumStringOn10000(tbl.score);
		}

		//奖励物品和数量
		if (tbl.Chest.length > 0) {
			this.rewardNum2.node.active = true;
			Loader.loadCommonById(tbl.Chest[0], (img: cc.SpriteFrame) => {
				this.iconSp2.spriteFrame = img;
			});
			this.rewardNum2.string = "x" + tbl.Chest[1];
		}

		//按钮状态
		let state = EnemyManager.s_instance.getEnemyRepelStateByRank(index);
		this.showBattleBtn(state);
	}

	onStartBattleClicked() {
		let totalNegociation = 0;
		const EmployeeList = EmployeeManager.s_instance.getEmployeeList();
		EmployeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const Limit = FacilityManager.s_instance.getDormitoryCapacity();
		const StaffCount = Math.min(EmployeeList.length, Limit);
		for (let i = 0; i < StaffCount; i++) {
			totalNegociation += EmployeeList[i].getBattlePoint();
		}

		let nextRefreshTime = EnemyManager.s_instance.getNextRefreshTime();
		let curDateNow = GameDataManager.s_instance.getPerformTime();
		let countTime = nextRefreshTime - curDateNow;

		if (countTime <= 10 * 1000) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.challengetip2);
			return;
		}

		EnemyManager.s_instance.startEnemyBattle(this.ItemIndex);
	}

	@message([EventName.refEnemyState])
	refEnemyState(rank, state) {
		if (this.ItemIndex != rank) {
			return;
		}
		this.showBattleBtn(state);
	}

	showBattleBtn(state) {
		//是否可以购买次数
		let normalMaterial: cc.Material = GlobalResource.getNormalMaterial();
		let greyMaterial: cc.Material = GlobalResource.getGreyMaterial();
		let playerState = EnemyManager.s_instance.getPlayerState();

		if (playerState.normal == state) {
			this.battleBtn.interactable = true;
			this.battleBtn.getComponent(cc.Sprite).setMaterial(0, normalMaterial);
			this.btnTxt.string = MultilingualAllCode.EnemyListItem.text1;
		} else {
			this.battleBtn.interactable = false;
			this.battleBtn.getComponent(cc.Sprite).setMaterial(0, greyMaterial);
			this.btnTxt.string = MultilingualAllCode.EnemyListItem.text2;
		}
	}

	onClickReward() {
		WindowHelper.s_instance.openWnd("MaterialDetail", null, [
			EnemyManager.s_instance.getScoreType().attack,
		]);
	}

	onClickReward2() {
		const BattleTbls = EnemyManager.s_instance.getBattleTbls();
		let tbl = BattleTbls[this.ItemIndex];
		WindowHelper.s_instance.openWnd("MaterialDetail", null, [tbl.Chest[0]]);
	}
}
