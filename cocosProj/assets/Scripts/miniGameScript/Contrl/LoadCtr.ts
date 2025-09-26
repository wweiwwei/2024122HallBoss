import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import ForceGuideManager from "../../DataManager/ForceGuideManager";
import GameSimpleDataCacheManager from "../../DataManager/GameSimpleDataCacheManager";
import OrderManager from "../../DataManager/OrderManager";
import PlayerManager from "../../DataManager/PlayerManager";
import PropertyManager from "../../DataManager/PropertyManager";
import { message } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
import RuleTextHelper from "../../Helper/RuleTextHelper";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class LoadCtr extends BaseComp {
	@property(cc.Node) closeBtnNode: cc.Node = null;
	@property(cc.Node) skipBtnNode: cc.Node = null;
	@property([cc.Node]) FirstGameMiniGameHideNodes: cc.Node[] = [];
	@property(cc.Node) resetNode: cc.Node = null;
	@property(cc.Label) resetCostLabel: cc.Label = null;
	@property(cc.Prefab) gamePrefab: cc.Prefab = null;
	private type = null;
	private id = null;
	private initGameCheck = null;

	initOnLoad() {
		cc.resources.loadDir(
			"miniGame/json/pipe.json",
			cc.TextAsset,
			(err, tex) => {
				if (err) {
					ToastHelper.showTip(
						MultilingualAllCode.Global.toasttip.loadtip + err
					);
					return;
				}
				if (tex) {
					MainCtr.mGameCtr.levelConf = JSON.parse(tex[0]["text"]);
					MainCtr.mGameCtr.node.active = false;
					MainCtr.startGame();
				} else {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.loadtip);
				}
			}
		);
		this.closeBtnNode.active = true;
		this.skipBtnNode.active = false;
		this.resetCostLabel.string = GameDef.miniGameConfig.resetCost.toString()
		this.resetNode.active = PropertyManager.s_instance.get("miniGameUser_info").nowLevel >= GameDef.miniGameConfig.resetLevel
		if (GameSimpleDataCacheManager.s_instance.getLoginCacheValue('FirstGameMiniGameShow')) {
			this.closeBtnNode.active = false
			this.skipBtnNode.active = PlayerManager.s_instance.getMiniGameCfg() === 2
			this.FirstGameMiniGameHideNodes.forEach(nd => nd.active = false)
		}
	}
	@message([EventName.closeMiniGame])
	closeHandle() {
		if (PropertyManager.s_instance.get("isOpenNewMiniGame")) {
			// 觸發時間 開始新手引導
			console.log("觸發新手引導", this.type);
			PropertyManager.s_instance.set("isOpenNewMiniGame", false);
			if (this.type == null) {
				Dispatcher.dispatchEvent(EventName.skipGuide);
			} else {
				console.log(this.type, this.id, this.initGameCheck);
				ForceGuideManager.s_instance.guideSkip(
					this.type,
					this.id,
					this.initGameCheck
				);
			}
		}
		if (GameSimpleDataCacheManager.s_instance.getLoginCacheValue('FirstGameMiniGameShow')) {//说明是小游戏第一次打开页面
			GameSimpleDataCacheManager.s_instance.setLoginCacheValue('FirstGameMiniGameShow', false)
			PropertyManager.s_instance.resetMiniGameUserinfo()
			Dispatcher.dispatchEvent(EventName.firstGame);
			OrderManager.s_instance.AchievementSpecialEventHamsterOrder();
		}
		this.node.destroy();
	}

	guideSkipData(type: string, id: string, initGameCheck = false) {
		this.type = type;
		this.id = id;
		this.initGameCheck = initGameCheck;
	}
	openRuleWindow() {
		WindowHelper.s_instance.openWnd("CommonRule", null, ["miniGame"]);
	}
	reset() {
		if (PlayerManager.s_instance.getDiamond() >= GameDef.miniGameConfig.resetCost) {
			// 重置数据然后重新打开窗口
			WindowHelper.s_instance.openWnd("CommonConfirm", null, ["gkey_5793", () => {
				PlayerManager.s_instance.subDiamond(GameDef.miniGameConfig.resetCost)
				PropertyManager.s_instance.get("miniGameUser_info").nowLevel = 1
				this.closeHandle()
				let mini = cc.instantiate(this.gamePrefab);
				cc.find("Canvas").addChild(mini);
			}])
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_diamond)
		}
	}
}
