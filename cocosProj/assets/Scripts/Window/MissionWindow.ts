import MissionIcon from "../../Scripts/Components/UI/Mission/MissionIcon";
import MissionLevelName from "../../Scripts/Components/UI/Mission/MissionLevelName";
import missionName from "../../Scripts/Components/UI/Mission/missionName";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MissionManager, { LvMissionData, MissionRequireState, LvMissionDataHelper, MissionState } from "../../Scripts/DataManager/MissionManager";
import NodePoolManager from "../../Scripts/DataManager/NodePoolManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import TalentEffectManager from "../../Scripts/DataManager/TalentEffectManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { CLICKLOCK, message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WeakGuideHelper from "../../Scripts/Helper/WeakGuideHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { MissionTbl } from "../../Scripts/tblDataManager/MissionTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import NodeHelper from "../../Scripts/Utils/NodeHelper";
import numToString from "../../Scripts/Utils/numToString";
import UIHelper from "../../Scripts/Utils/UIHelper";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { NewTalentEffectTbl } from "../tblDataManager/NewTalentEffectTbl";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MissionWindow")
export default class MissionWindow extends BaseWindow {
	@property(cc.Node)
	MainContentNode: cc.Node = null;

	@property(cc.Prefab)
	MissionIconPrefab: cc.Prefab = null;

	@property(cc.Node)
	mainNode: cc.Node = null;

	@property(cc.Node)
	blockNode: cc.Node = null;

	@property(cc.Button)
	LevelUpgradeButton: cc.Button = null;

	@property(cc.Node)
	scrollNode: cc.Node = null;

	@property(cc.Prefab)
	guidePrefab: cc.Prefab = null;

	@property(cc.Graphics)
	treeLineGraphic: cc.Graphics = null;

	@property(cc.Node)
	IconContent: cc.Node = null;

	@property(cc.Node)
	IconNameLabelContent: cc.Node = null;

	@property(cc.Node)
	levelSplitLineContent: cc.Node = null;

	@property(cc.Prefab)
	levelNamePrefab: cc.Prefab = null;

	@property(cc.Node)
	levelNameContent: cc.Node = null;

	@property(cc.Node)
	levelNameLabelContent: cc.Node = null;

	@property(cc.Node)
	upgradeCost: cc.Node = null;

	@property([cc.Color])
	LabelColors: cc.Color[] = [];

	@property(cc.Node)
	FirstPageNode: cc.Node = null;

	@property(cc.Animation)
	signAnim: cc.Animation = null;

	@property(cc.Node)
	MissionNode: cc.Node = null;

	@property(cc.Node)
	fingerNode: cc.Node = null;

	@property(cc.Node)
	transitionAnimNode: cc.Node = null;

	@property({
		type: cc.Integer,
		tooltip: "签字音效延迟播放（毫秒）",
	})
	SignSoundDelay: number = 200;

	@property(cc.Node)
	fingerGuideNode: cc.Node = null;

	@property(cc.Prefab)
	missionNameLabelPrefab: cc.Prefab = null;

	@property([cc.Node])
	TalentsNodes: cc.Node[] = [];

	@property(cc.Prefab)
	TalentEffectViewPrefab: cc.Prefab = null;

	@property(cc.Node)
	skillTabsContainer: cc.Node = null;

	@property([cc.Node])
	skillTabs: cc.Node[] = [];

	@property(cc.Node)
	combatTabRedTag: cc.Node = null;

	@property(cc.Sprite)
	TestMentShowsp: cc.Sprite = null;

	@property(cc.SpriteFrame)
	TestMentShowsf: cc.SpriteFrame[] = [];

	@property(cc.Node) updateNode: cc.Node = null
	@property(cc.Node) updateBtn: cc.Node = null
	@property(cc.Label) nameLabel: cc.Label = null
	@property(cc.Label) tipsLabel: cc.Label = null
	@property(cc.Label) skillpointCostLabel: cc.Label = null
	@property(cc.Animation) upgradeAnimation: Animation = null
	@property(cc.Node) autUpdateBtn: cc.Node = null
	@property(cc.Label) autUpdateLabel: cc.Label = null

	private currentTreeDepth: number;
	private missionTree: Map<number, MissionTbl[]>;
	private currentTreeNode: Map<number, cc.Node[]>;
	private enforceId: number;

	private currentMaxRow: number;

	private guideNode: cc.Node;

	private splitLinePrefab: cc.Node;

	private nameInited: Set<number> = new Set();
	private currentPage: string = "business";
	onShown(
		args?: [
			| { type: "focus"; value: number }
			| { type: "autoSwitchTab"; value: "LIFE_TECH" | "ATTACK_TECH" }
		]
	) {
		// MissionManager.s_instance.getMissionPoint()
		this.autUpdateBtn.active = false
		this.refTalentEffectView()
		// const firstMission = MissionManager.s_instance.getMissionTblsByLv(0)[0].id;
		const showFirst = !MissionManager.s_instance.IsFirstOpen();
		if (showFirst) {
			// 更换图片
			let _loadingData = null;
			if (SDKManager.s_instance.getChannel().loadingData) {
				_loadingData = JSON.parse(
					SDKManager.s_instance.getChannel().loadingData
				);
			}

			if (_loadingData && _loadingData.logoAndBgSf == 2) {
				this.TestMentShowsp.spriteFrame = this.TestMentShowsf[1];
			} else {
				this.TestMentShowsp.spriteFrame = this.TestMentShowsf[0];
			}

			this.MissionNode.active = false;
			this.FirstPageNode.active = true;
			this.fingerNode.active = false;
			this.node.getComponent(cc.Button).enabled = false;
		} else {
			this.MissionNode.active = true;
			this.FirstPageNode.active = false;
		}

		this.initLevelSplit();
		this.refBottom();
		this.DrawLine();
		this.initTree();
		const lv = PlayerManager.s_instance.getLevel();
		let haveFocus = false;
		if (args && args[0]?.type === "focus") {
			haveFocus = true;
			this.guideNode = cc.instantiate(this.guidePrefab);
			this.enforceId = args[0].value;
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMissionTblById(this.enforceId);
			if (!tbl || tbl.Level > lv) {
				// 强调晋升
				this.LevelUpgradeButton.node.addChild(this.guideNode);
				this.guideNode.setPosition(cc.v2());
				this.scheduleOnce(() => {
					this.guideNode.active = false;
				}, 20);
			} else {
				// 强调天赋节点
				const row = tbl.Grid[0];
				const col = tbl.Grid[1];
				const pos = cc.v2(
					GameDef.missionTree.width * (col - 3),
					-GameDef.missionTree.height * (row - 1) - GameDef.missionTree.top
				);
				this.MainContentNode.addChild(this.guideNode);
				this.guideNode.setPosition(pos);
				this.MainContentNode.y = row * GameDef.missionTree.height;
			}
		} else if (WeakGuideHelper.s_instance.isMissionGuide()) {
			const MissionList: LvMissionData[] = ArrayTool.ObjectToArray(
				MissionManager.s_instance.getMissionData()
			);
			MissionList.some((data) => {
				const canComplete =
					MissionManager.s_instance.getMissionRequireState(data.id) ===
					MissionRequireState.CAN_COMPLETE;
				if (canComplete) {
					this.enforceId = data.id;
					this.guideNode = cc.instantiate(this.guidePrefab);
					const tbl = GameDataManager.s_instance
						.getConfigPool()
						.getMissionTblById(data.id);
					// 强调天赋节点
					const row = tbl.Grid[0];
					const col = tbl.Grid[1];
					const pos = cc.v2(
						GameDef.missionTree.width * (col - 3),
						-GameDef.missionTree.height * (row - 1) - GameDef.missionTree.top
					);
					this.MainContentNode.addChild(this.guideNode);
					this.guideNode.setPosition(pos);
					this.MainContentNode.y = row * GameDef.missionTree.height;
					haveFocus = true;
				}
				return canComplete;
			});
		}

		if (!haveFocus) {
			const MissionList: LvMissionData[] = ArrayTool.ObjectToArray(
				MissionManager.s_instance.getMissionData()
			);
			MissionList.some((data) => {
				const unComplete = !data.isGet;
				if (unComplete) {
					const tbl = GameDataManager.s_instance
						.getConfigPool()
						.getMissionTblById(data.id);
					// 强调天赋节点
					const row = tbl.Grid[0];
					this.MainContentNode.y = row * GameDef.missionTree.height;
					haveFocus = true;
				}
				return unComplete;
			});
		}

		this.currentTreeNode = new Map();
		this.refTree();
		this.refMission();
		this.scrollNode.on("scrolling", this.refTree, this);
		this.upgradeGuide();
		this.updateTab();

		if (
			args &&
			args[0]?.type === "autoSwitchTab" &&
			(args[0]?.value === "LIFE_TECH" || args[0]?.value === "ATTACK_TECH")
		) {
			let nv: never;
			this.onToggleEvent(nv, "combat");
		}
	}

	onHide() {
		const pool = NodePoolManager.s_instance.getMissionIconNodePool();
		this.currentTreeNode.forEach((nodeList) => {
			nodeList.forEach((node) => {
				// node.getComponent(MissionIcon).RemoveAndCollect();
				pool.put(node);
			});
		});
	}

	onSignClick() {
		this.fingerNode.active = true;
		this.fingerGuideNode.active = false;
		this.signAnim.play();
		this.signAnim.on("stop", () => {
			MissionManager.s_instance.Sign();
			WindowHelper.s_instance.closeWnd(WindowName.Mission);
		});
		// const firstMission = MissionManager.s_instance.getMissionTblsByLv(0)[0].id;
		// this.signAnim.play();
		this.scheduleOnce(() => {
			SoundTool.playEffect(GameDef.SoundKnowledge);
		}, this.SignSoundDelay / 1000);
		// this.signAnim.on('stop',()=>{
		//     this.FirstPageNode.active = false;
		//     this.transitionAnimNode.active = true;
		//     const spine = this.transitionAnimNode.getComponent(sp.Skeleton);
		//     this.MissionNode.active = true;
		//     SoundTool.playEffect(GameDef.SoundTurnPage);
		//     spine.setCompleteListener(()=>{
		//         this.node.getComponent(cc.Button).enabled = true;
		//         MissionManager.s_instance.Sign();
		//         this.transitionAnimNode.active = false;
		//     })
		// })
	}

	initLevelSplit() {
		this.splitLinePrefab = this.levelSplitLineContent.children[0];
		this.levelSplitLineContent.removeAllChildren();
		const missionTbls = MissionManager.s_instance.getMissionTblsConfig();
		missionTbls.forEach((tblList, index) => {
			const maxRow = Math.max(...tblList.map((tbl) => tbl.Grid[0]));
			const split = cc.instantiate(this.splitLinePrefab);
			this.levelSplitLineContent.addChild(split);
			split.y =
				-GameDef.missionTree.height * (maxRow - 1) -
				GameDef.missionTree.top -
				130;
			const minRow = Math.min(...tblList.map((tbl) => tbl.Grid[0]));
			const levelNameNode = cc.instantiate(this.levelNamePrefab);
			this.levelNameContent.addChild(levelNameNode);
			levelNameNode.y =
				-GameDef.missionTree.height * (minRow - 1) -
				GameDef.missionTree.top +
				60;
			levelNameNode.x = -340;
			levelNameNode.getComponent(MissionLevelName).init(index);
			// this.scheduleOnce(() => {
			// 	NodeHelper.changeParent(
			// 		levelNameNode.getComponent(MissionLevelName).levelName.node,
			// 		this.levelNameLabelContent
			// 	);
			// }, 0.1);
		});
	}

	initTree() {
		const lv = PlayerManager.s_instance.getLevel();
		this.missionTree = MissionManager.s_instance.getMissionTreeMap();
		let tbls: MissionTbl[];
		const isMaxLv = MissionManager.s_instance.isMaxMissionLv();
		if (isMaxLv) {
			const tblsConfig = MissionManager.s_instance.getMissionTblsConfig();
			tbls = tblsConfig[tblsConfig.length - 1];
		} else {
			if (lv < 1) {
				tbls = MissionManager.s_instance.getMissionTblsByLv(1);
			} else {
				tbls = MissionManager.s_instance.getMissionTblsByLv(lv);
			}
		}

		const currentTreeRow = tbls[0].Grid[0] - 1;

		if (GameDef.Debug.showAllTree) {
			// 树的高度为最大等级
			const maxLv =
				Object.keys(MissionManager.s_instance.getMissionTblsConfig()).length -
				1;
			const maxLvTbls = MissionManager.s_instance.getMissionTblsByLv(maxLv);
			const maxLvRows = maxLvTbls.map((tbl) => tbl.Grid[0]);
			const maxRow = Math.max(...maxLvRows);
			this.MainContentNode.height =
				maxRow * GameDef.missionTree.height + GameDef.missionTree.bottom;
		} else {
			// 树的高度为当前等级
			const currentTreeMaxRow = Math.max(...tbls.map((tbl) => tbl.Grid[0]));
			this.currentMaxRow = currentTreeMaxRow;
			this.MainContentNode.height =
				currentTreeMaxRow * GameDef.missionTree.height +
				GameDef.missionTree.bottom;
		}

		this.MainContentNode.y = currentTreeRow * GameDef.missionTree.height + 440;
	}

	@message([EventName.refMoney, EventName.refTrophy])
	refBottom() {
		const lv = PlayerManager.s_instance.getLevel();
		const lvTbl = MissionManager.s_instance.getMissionLvTbl(lv);
		const lvName = lvTbl.LevelName;

		const isMissionMax = MissionManager.s_instance.isMaxMissionLv();
		if (isMissionMax) {
			this.mainNode.active = false;
			if (!this.autUpdateBtn.active)
				this.blockNode.active = true;
		} else {
			this.mainNode.active = true;
			const trophy = PlayerManager.s_instance.getTrophy();
			const lv = PlayerManager.s_instance.getLevel();
			const trophyRequire = MissionManager.s_instance.getMissionLvTbl(
				lv + 1
			).TrophyRequire;
			UIHelper.setMultiPartLabel(
				this.upgradeCost,
				[
					numToString.s_instance.getNumString(trophy),
					"/" + numToString.s_instance.getNumString(trophyRequire),
				],
				[trophy >= trophyRequire ? this.LabelColors[0] : this.LabelColors[1]]
			);
		}
	}

	DrawLine() {
		const tbls: MissionTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllMissionTbl()
		);
		let lv = PlayerManager.s_instance.getLevel();
		if (lv < 1) {
			lv = 1;
		}
		tbls.forEach((Currenttbl) => {
			if (!GameDef.Debug.showAllTree) {
				if (Currenttbl.Level > lv) return;
			}
			const thisRow = Currenttbl.Grid[0];
			const thiscol = Currenttbl.Grid[1];
			Currenttbl.Pre.forEach((preId) => {
				if (preId) {
					const Pretbl = GameDataManager.s_instance
						.getConfigPool()
						.getMissionTblById(preId);
					if (!Pretbl) {
						console.error("can not find" + preId);
						return;
					}
					const row = Pretbl.Grid[0];
					const col = Pretbl.Grid[1];
					const currentY =
						-GameDef.missionTree.height * (thisRow - 1) -
						GameDef.missionTree.top;
					const currentX = GameDef.missionTree.width * (thiscol - 3);
					this.treeLineGraphic.lineWidth = 10;
					this.treeLineGraphic.moveTo(currentX, currentY);
					const yOffset =
						currentY - (row - thisRow) * GameDef.missionTree.height;
					const xOffset =
						currentX + (col - thiscol) * GameDef.missionTree.width;
					const distance = Math.round(thisRow - row);
					if (distance === 0) {
						this.treeLineGraphic.lineTo(xOffset, yOffset);
					} else {
						const middleY =
							((2 * distance - 1) / (2 * distance)) *
							GameDef.missionTree.height +
							currentY -
							20;
						const r = 20;
						if (thiscol === col) {
							this.treeLineGraphic.lineTo(currentX, middleY);
							this.treeLineGraphic.lineTo(xOffset, middleY);
							this.treeLineGraphic.lineTo(xOffset, yOffset);
						} else if (thiscol > col) {
							// 前置在左边
							this.treeLineGraphic.lineTo(currentX, middleY - r);
							this.treeLineGraphic.arc(
								currentX - r,
								middleY - r,
								r,
								0,
								0.5 * Math.PI,
								true
							);
							this.treeLineGraphic.lineTo(xOffset + r, middleY);
							this.treeLineGraphic.arc(
								xOffset + r,
								middleY + r,
								r,
								-0.5 * Math.PI,
								-1 * Math.PI,
								false
							);
							this.treeLineGraphic.lineTo(xOffset, yOffset);
						} else if (thiscol < col) {
							// 前置在右边
							this.treeLineGraphic.lineTo(currentX, middleY - r);
							this.treeLineGraphic.arc(
								currentX + r,
								middleY - r,
								r,
								Math.PI,
								0.5 * Math.PI,
								false
							);
							this.treeLineGraphic.lineTo(xOffset - r, middleY);
							this.treeLineGraphic.arc(
								xOffset - r,
								middleY + r,
								r,
								-0.5 * Math.PI,
								0,
								true
							);
							this.treeLineGraphic.lineTo(xOffset, yOffset);
						}
					}
					this.treeLineGraphic.stroke();
				}
			});
		});
	}

	refTree() {
		const y = this.MainContentNode.y;
		const depth = Math.round((y - 800) / GameDef.missionTree.height);
		if (this.currentTreeDepth === depth) return;
		this.currentTreeDepth = depth;
		const pool = NodePoolManager.s_instance.getMissionIconNodePool();
		// 回收视区外节点
		this.currentTreeNode.forEach((nodeList, deep) => {
			if (deep < depth || deep > depth + 6) {
				nodeList.forEach((node) => {
					// node.getComponent(MissionIcon).RemoveAndCollect();
					pool.put(node);
				});
				this.currentTreeNode.delete(deep);
			}
		});
		// 添加视区内节点
		for (let i = depth; i < depth + 7; i++) {
			const refNodeList: cc.Node[] = [];
			if (!GameDef.Debug.showAllTree) {
				if (i > this.currentMaxRow) {
					break;
				}
			}
			if (!this.currentTreeNode.get(i)) {
				const list = [];
				const Tbls = this.missionTree.get(i);

				if (Tbls) {
					Tbls.forEach((tbl) => {
						let node: cc.Node;
						node = pool.get();
						if (!node) {
							console.log("missionIcon nodePool need expand");
							node = cc.instantiate(this.MissionIconPrefab);
						}
						node.name = tbl.id.toString();
						this.IconContent.addChild(node);
						node.getComponent(MissionIcon).init(tbl.id);
						if (!this.nameInited.has(tbl.id)) {
							this.scheduleOnce(() => {
								const nameLabel = cc.instantiate(this.missionNameLabelPrefab);
								nameLabel.getComponent(missionName).init(tbl.LevelName);
								// nameLabel.getComponent(cc.Label).string = tbl.LevelName;
								this.IconNameLabelContent.addChild(nameLabel);
								NodeHelper.setPosInNodeSpace(
									nameLabel,
									cc.v2(0, 0),
									node.getComponent(MissionIcon).missionNameBg
								);
							}, 0.2);
						}
						this.nameInited.add(tbl.id);
						list.push(node);
						refNodeList.push(node);
					});
					this.currentTreeNode.set(i, list);
				}
			}
			refNodeList.forEach((node) => (node.active = true));
		}
	}

	onLvUpBtnClick() {
		const isMaxLv = MissionManager.s_instance.isMaxMissionLv();
		if (isMaxLv) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mission_3);
			return;
		}
		const dataList: LvMissionData[] = ArrayTool.ObjectToArray(
			MissionManager.s_instance.getMissionData()
		);
		const unComplete = dataList.some(
			(data) => LvMissionDataHelper.getState(data) !== MissionState.HAVE_GET
		);
		if (unComplete) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mission_5);
			return;
		}
		let TrophyEnough = false;
		const nextlv = PlayerManager.s_instance.getLevel() + 1;
		const tbl = MissionManager.s_instance.getMissionLvTbl(nextlv);
		if (tbl) {
			const trophy = PlayerManager.s_instance.getTrophy();
			if (trophy < tbl.TrophyRequire) {
				let result = WeakGuideHelper.s_instance.TrophyGetHelp();
				WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text3, [result.tip.toString()]),
					() => {
						WindowHelper.s_instance.openWnd(result.window, null);
						this.onCloseBtnClicked(null, "Mission");
					},
					null,
					MultilingualAllCode.Global.common_tip.confirm,
					MultilingualAllCode.Global.common_tip.cancel,
				]);
				return;
			} else {
				TrophyEnough = true;
			}
		}
		if (TrophyEnough) {
			WindowHelper.s_instance.closeWnd(WindowName.Mission, () => {
				WindowHelper.s_instance.openWnd("Upgrade");
			});
		}
	}

	@message(EventName.refMission)
	refMission() {
		// if(MissionManager.s_instance.isMaxMissionLv())return;
		// this.LevelUpgradeButton.interactable = MissionManager.s_instance.canUpgrade();
	}

	@message([EventName.refLevel, EventName.refMission])
	upgradeGuide() {
		if (MissionManager.s_instance.canUpgrade()) {
			if (this.guideNode) {
				this.guideNode.active = false;
			}
			const guideNode = cc.instantiate(this.guidePrefab);
			this.LevelUpgradeButton.node.addChild(guideNode);
			guideNode.setPosition(cc.v2());
		}
	}

	@message(EventName.hideMissionWindowGuideNode)
	hideGuideNode(missionId: number) {
		if (missionId === this.enforceId) {
			this.guideNode.active = false;
		}
	}

	onToggleEvent(toggle: never, data?: string) {
		if (data === undefined) {
			return;
		}
		const bOpen = TalentEffectManager.s_instance.checkSystemOpen();
		if (data === "combat" && !bOpen) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unlockmissiontip);
			this.skillTabsContainer
				.getComponent(cc.ToggleContainer)
				.toggleItems[0].getComponent(cc.Toggle)
				.check();
			return;
		}
		this.currentPage = data;
		if (this.currentPage === "business") {
			this.autUpdateBtn.active = false
			Dispatcher.dispatchEvent(EventName.ShowUpdateTaltentNode, [null, null, false])
			Dispatcher.dispatchEvent(EventName.TaltentDetailedInfo)
			this.TalentsNodes[0].active = true;
			this.TalentsNodes[1].active = false;
			this.skillTabsContainer
				.getComponent(cc.ToggleContainer)
				.toggleItems[0].getComponent(cc.Toggle)
				.check();
			this.refBottom()
		} else if (this.currentPage === "combat") {
			this.blockNode.active = false;
			this.autUpdateBtn.active = true
			this.mainNode.active = false

			this.TalentsNodes[0].active = false;
			if (!this.TalentsNodes[1].getChildByName("view")) {
				let combatNode: cc.Node = cc.instantiate(this.TalentEffectViewPrefab);
				combatNode.name = "view";
				combatNode.parent = this.TalentsNodes[1];
			}
			this.TalentsNodes[1].active = true;
			this.skillTabsContainer
				.getComponent(cc.ToggleContainer)
				.toggleItems[1].getComponent(cc.Toggle)
				.check();
			TalentEffectManager.s_instance.returnPastUpgradeResources()
			// TalentEffectManager.s_instance.TestReturnPastUpgradeResources()
		}
		this.updateTab();
	}
	@message([
		EventName.refTalentEffect,
		EventName.refMission,
		EventName.refLevel,
		EventName.refMoney,
	])
	updateTab() {
		if (this.currentPage === "business") {
			this.skillTabs[0].getComponent(cc.LabelOutline).enabled = true;
			this.skillTabs[0].color = new cc.Color(255, 255, 255, 255);

			this.skillTabs[1].getComponent(cc.LabelOutline).enabled = false;
			this.skillTabs[1].color = new cc.Color(67, 24, 1, 255);
		} else if (this.currentPage === "combat") {
			this.skillTabs[0].getComponent(cc.LabelOutline).enabled = false;
			this.skillTabs[0].color = new cc.Color(67, 24, 1, 255);

			this.skillTabs[1].getComponent(cc.LabelOutline).enabled = true;
			this.skillTabs[1].color = new cc.Color(255, 255, 255, 255);
		}
		let canUp = TalentEffectManager.s_instance.canAnyTalentUpgrade();
		this.combatTabRedTag.active = this.currentPage !== "combat" && canUp;
	}

	@message(EventName.ShowUpdateTaltentNode)
	showUpdateTaltentNode(tbl: NewTalentEffectTbl, itemNode: cc.Node, isShow: boolean) {
		this.updateNode.active = isShow
		if (!isShow) {
			return
		}

		let tempPos = this.updateNode.parent.convertToNodeSpaceAR(itemNode.parent.convertToWorldSpaceAR(itemNode.position));
		tempPos.y += 240
		this.updateNode.setPosition(tempPos)

		let skillpointCost = TalentEffectManager.s_instance.getRemainTalentPoint()

		const preArr = tbl.Pre.filter((id) => {
			const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(id)
			return isUpdate == true
		})

		const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tbl.id)
		if (!isUpdate && skillpointCost >= tbl.SkillpointCost && (preArr.length == tbl.Pre.length || isNaN(tbl.Pre[0]))) {
			this.updateBtn.active = true

			this.updateBtn.on(cc.Node.EventType.TOUCH_END, () => {
				TalentEffectManager.s_instance.newUpgradeTalent(tbl.id, () => {
					this.updateNode.active = false
				})
			})
		}
		else {
			this.updateBtn.active = false
		}
		this.nameLabel.string = tbl.text1

		let mul_gkey = LanguageTool.setLabelString(tbl.buffDes[0])
		const skilltexts = mul_gkey.split("xxx_1");
		const current = LanguageTool.setLabelString(tbl.buffDes[1]);
		this.tipsLabel.string = skilltexts[0] + current
		this.skillpointCostLabel.string = 'x' + tbl.SkillpointCost
	}

	@message([EventName.refTalentEffect, EventName.refMission, EventName.refLevel, EventName.refMoney,
	EventName.RefreshTaltentItem, EventName.ShowUpdateTaltentNode])
	refTalentEffectView() {
		let remainPoint = TalentEffectManager.s_instance.getRemainTalentPoint();
		this.autUpdateLabel.string = numToString.s_instance.getNumString(remainPoint)
	}

	@CLICKLOCK(0.2)
	onAutUpdateBtn() {
		const tbls: NewTalentEffectTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllNewTalentEffectTbl()
		);

		const talentPoint = TalentEffectManager.s_instance.getRemainTalentPoint();
		let arrTbl = tbls.filter(tbl => {
			if (!TalentEffectManager.s_instance.getTalentDataByIsUpdate(tbl.id))
				if (talentPoint - tbl.SkillpointCost >= 0) {
					return tbl
				}
		});

		if (arrTbl[0])
			TalentEffectManager.s_instance.newUpgradeTalent(arrTbl[0].id, () => {
				Dispatcher.dispatchEvent(EventName.RefreshTaltentItem2)
			})
	}
}
