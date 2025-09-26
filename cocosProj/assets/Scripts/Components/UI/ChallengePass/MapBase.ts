import EventName from "../../../Config/EventName";
import ChallengePassManager from "../../../DataManager/ChallengePassManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import MissionManager from "../../../DataManager/MissionManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { ChallengePassInfoTbl } from "../../../tblDataManager/ChallengePassInfoTbl";
import { ChallengePassMapTbl } from "../../../tblDataManager/ChallengePassMapTbl";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class MapBase extends cc.Component {
	@property(cc.Node)
	buildingNode: cc.Node = null;

	@property(cc.Node)
	directionNode: cc.Node = null;

	@property(cc.Sprite)
	stepImg: cc.Sprite = null;

	@property(cc.Sprite)
	canChallenge: cc.Sprite = null;

	@property(cc.Sprite)
	finished: cc.Sprite = null;

	@property(cc.Sprite)
	decorateImg: cc.Sprite = null;

	@property([cc.SpriteFrame])
	decorateImgList: cc.SpriteFrame[] = [];

	@property(cc.Sprite)
	lockImg: cc.Sprite = null;

	@property(cc.Label)
	passName: cc.Label = null;

	@property(cc.Sprite)
	iconSp: cc.Sprite = null;

	@property(cc.Label)
	rewardNum: cc.Label = null;

	@property(cc.Integer)
	iconSize: number = 85;

	@property([cc.SpriteFrame])
	currencyImgs: cc.SpriteFrame[] = [];

	private id: number = 0;
	private curType: number = 0;
	private curTbl: ChallengePassInfoTbl = null;
	private info: ChallengePassMapTbl;
	private tData;

	onLoad() {
		Dispatcher.addEventListener(
			EventName.ChallengeBattleWin,
			this.setType,
			this
		);
	}

	onDestroy() {
		Dispatcher.removeEventListener(
			EventName.ChallengeBattleWin,
			this.setType,
			this
		);
	}

	init(
		info: ChallengePassMapTbl,
		angleArr?: Array<number>,
		id?: number,
		infoTbl?: ChallengePassInfoTbl,
		tData?: any
	) {
		//判断状态
		this.info = info;
		this.id = id;
		this.curTbl = infoTbl;
		this.tData = tData;

		if (info[0] != 1) {
			this.directionNode.active = true;
			this.buildingNode.active = false;
			this.lockImg.node.active = false;

			const angle = [0, -20, -90, -160, -180, 160, 90, 20];
			if (angleArr == null || angleArr.length == 0) {
				this.directionNode.active = false;
			} else {
				let tmp = this.directionNode.children[0];
				this.directionNode.removeAllChildren();
				for (let i = 0; i < angleArr.length; ++i) {
					let node = cc.instantiate(tmp);
					this.directionNode.addChild(node);
					node.angle = angle[angleArr[i]];
				}
			}
		} else {
			this.directionNode.active = false;
			this.buildingNode.active = true;

			let val = info[1].split("_");
			this.decorateImg.spriteFrame = this.decorateImgList[Number(val[1]) - 2];

			if (info[2]) {
				// console.log("info[2]:", info[2]);
				this.lockImg.node.active = true;
				let battleTbl = GameDataManager.s_instance
					.getConfigPool()
					.getChallengePassInfoTblById(info[2]);
				// console.log("tb1:", battleTbl);

				//关卡名字
				if (battleTbl && battleTbl.Name) {
					this.passName.string = battleTbl.Name;
				}

				//奖励物品和数量
				if (battleTbl.Diamond > 0) {
					this.iconSp.spriteFrame = this.currencyImgs[1];
					this.rewardNum.string = "" + battleTbl.Diamond;
				} else {
					if (battleTbl.Item.length > 0) {
						let tbl = GameDataManager.s_instance
							.getConfigPool()
							.getMaterialTblById(battleTbl.Item[0]);
						Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
							this.iconSp.spriteFrame = img;
							this.iconSp.node.scale = 0.7;
						});
						this.rewardNum.string = "" + battleTbl.Item[1];
					} else {
						if (battleTbl.Coin > 0) {
							this.iconSp.spriteFrame = this.currencyImgs[0];
							this.rewardNum.string = "" + battleTbl.Coin;
						} else {
							if (battleTbl.Chest.length > 0) {
								Loader.loadCommonById(
									battleTbl.Chest[0],
									(img: cc.SpriteFrame) => {
										this.iconSp.spriteFrame = img;
									}
								);
								this.rewardNum.string = "" + battleTbl.Chest[1];
							}
						}
					}
				}
				this.node["tbl"] = battleTbl;
				this.node.name = battleTbl.Name;
			} else {
				this.lockImg.node.active = false;
				this.iconSp.node.active = false;
			}
		}
		this.setType();
	}

	setType() {
		let curlv = ChallengePassManager.s_instance.getData().curLv;
		let curTbl = ChallengePassManager.s_instance.getBattleMap(curlv);

		let tbls = ChallengePassManager.s_instance.getRoadMap();
		let chapter = tbls[curTbl.Chapter];

		for (var i = 0; i < chapter.length; ++i) {
			let tbl: ChallengePassMapTbl = chapter[i];
			for (var j = 0; j < 5; ++j) {
				let info = tbl[`Col0${j}`].split("|");
				if (info[2]) {
					if (info[2] == curTbl.id) {
						this.tData.minMapId = tbl.id;
						this.tData.curI = i;
						this.tData.curJ = j;
						break;
					}
				}
			}
		}

		if (curTbl.Chapter != this.curTbl.Chapter) {
			return;
		}

		this.curType = this.id > curTbl.id ? 2 : this.id == curTbl.id ? 1 : 0;

		//是否已经开启
		let isOpen: boolean = false;

		//是否可以挑战
		this.canChallenge.node.active = false;
		this.finished.node.active = false;

		if (this.curType === 0) {
			isOpen = true;
			if (this.node["tbl"]) {
				this.finished.node.active = true;
				this.rewardNum.node.active = false;
			}
		} else if (this.curType === 1) {
			isOpen = true;
			if (this.node["tbl"]) {
				this.canChallenge.node.active = true;
			}
		} else if (this.curType === 2) {
			isOpen = false;
		}

		let normalMaterial: cc.Material = GlobalResource.getNormalMaterial();
		let greyMaterial: cc.Material = GlobalResource.getGreyMaterial();

		if (isOpen) {
			this.stepImg.setMaterial(0, normalMaterial);
			this.lockImg.setMaterial(0, normalMaterial);
		} else {
			this.stepImg.setMaterial(0, greyMaterial);
			this.lockImg.setMaterial(0, greyMaterial);
		}

		if (this.tData.curMapId < this.tData.minMapId) {
			this.stepImg.setMaterial(0, greyMaterial);
			this.lockImg.setMaterial(0, greyMaterial);
		} else {
			this.stepImg.setMaterial(0, normalMaterial);
			this.lockImg.setMaterial(0, normalMaterial);
			if (this.info[0] != 1) {
				this.directionNode.active = false;
			}
		}

		if (this.tData.curMapId == this.tData.minMapId) {
			let isGrey2: boolean = false;
			let num = Number(this.tData.curJ) - Number(this.tData.myJ);
			if (this.finished.node.active && (num == 1 || num == -1)) {
				isGrey2 = false;
			} else {
				isGrey2 = true;
			}

			if (isGrey2) {
				this.stepImg.setMaterial(0, greyMaterial);
				this.lockImg.setMaterial(0, greyMaterial);
			} else {
				this.stepImg.setMaterial(0, normalMaterial);
				this.lockImg.setMaterial(0, normalMaterial);
				if (this.info[0] != 1) {
					this.directionNode.active = false;
				}
			}
		}

		if (this.finished.node.active || this.canChallenge.node.active) {
			this.stepImg.setMaterial(0, normalMaterial);
			this.lockImg.setMaterial(0, normalMaterial);
		}
	}

	onItemClicked(event: cc.Event) {
		let target = event.target;
		let tbl = target.tbl;
		if (tbl) {
			if (this.curType === 2) {
				let curlv = ChallengePassManager.s_instance.getData().curLv;
				let curTbl = ChallengePassManager.s_instance.getBattleMap(curlv);
				if (tbl.id > curTbl.id) {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.passtip);
				}
			}
		}

		if (tbl == null || this.curType != 1) return;
		let tbl2 = MissionManager.s_instance.getMissionLvTbl(tbl.MissionLevel);
		let lv = PlayerManager.s_instance.getLevel();
		if (lv < tbl.MissionLevel) {
			ToastHelper.showTip(`${LanguageTool.setLabelString(tbl2.LevelName)} ${LanguageTool.setLabelString(MultilingualAllCode.Global.common_tip.canchallenge)}`);
			return;
		}
		WindowHelper.s_instance.openWnd("ChallengeReadyFightWindow", null, [
			tbl.id,
		]);
	}
}
