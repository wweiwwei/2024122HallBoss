import TowerChallengeManager from "../../DataManager/TowerChallengeManager";
import BaseComp from "../../Framework/UI/BaseComp";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/TowerChallengeItem")
export default class TowerChallengeItem extends BaseComp {
	@property(cc.Sprite) selectedBg: cc.Sprite = null;
	@property(cc.Node) focus: cc.Node = null;
	@property(cc.Label) lvName: cc.Label = null;
	@property(cc.Label) tip: cc.Label = null;

	private curLv: number = 0;
	private callback: Function = null;
	init(args: { lv: number; click_callback?: Function }) {
		this.curLv = args.lv;
		this.callback = args.click_callback;
		this.refState();
	}
	refState() {
		let pass = TowerChallengeManager.s_instance.getCurPassLv();
		if (this.curLv === 0) {
			this.selectedBg.node.active = false;
			this.focus.active = false;
			this.lvName.node.active = false;
			this.tip.string = "";
			this.tip.node.y = 0;
			this.node.getComponent(cc.Button).interactable = false;
		} else {
			this.setState(
				this.curLv <= pass
					? TowerChallengeState.passChallenge
					: this.curLv === pass + 1
					? TowerChallengeState.couldChallenge
					: TowerChallengeState.cannotChallenge
			);
		}
	}
	onclick() {
		if (this.callback) {
			this.callback(this.curLv);
		}
	}
	setState(state: TowerChallengeState) {
		this.selectedBg.node.active = state === TowerChallengeState.couldChallenge;
		this.focus.active = state === TowerChallengeState.couldChallenge;
		this.lvName.string = LanguageTool.paramAppend("gkey_5182", [this.curLv.toString()]);
		this.lvName.node.active = true;
		this.tip.string =
			state === TowerChallengeState.passChallenge
				? MultilingualAllCode.Global.common_tip.clearance
				: state === TowerChallengeState.couldChallenge
				? MultilingualAllCode.Global.common_tip.challenge
				: "";
		this.tip.node.y = TowerChallengeState.passChallenge ? 30 : 0;
		this.node.getComponent(cc.Button).interactable =
			state === TowerChallengeState.couldChallenge;
	}
}
export enum TowerChallengeState {
	passChallenge = 0,
	couldChallenge = 1,
	cannotChallenge = 2,
}
