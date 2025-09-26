import GameDataManager from "../../../DataManager/GameDataManager";
import {
	LvMissionData,
	LvMissionDataHelper,
	MissionType,
} from "../../../DataManager/MissionManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import numToString from "../../../Utils/numToString";
import UIHelper from "../../../Utils/UIHelper";

const { ccclass, property, menu } = cc._decorator;

enum ProgressColor {
	UNFINISH = 1,
	FINISH = 3,
}

enum DescriptionColor {
	NORMAL = 0,
	NAME = 2,
	COUNT = 1,
}

@ccclass
export default class BaseMissionListItem extends BaseComp {
	@property([cc.SpriteFrame])
	btnImg: cc.SpriteFrame[] = [];

	@property([cc.SpriteFrame])
	progressBarImg: cc.SpriteFrame[] = [];

	@property(cc.Node)
	TitleLabelNode: cc.Node = null;

	@property(cc.Node)
	ProgressLabelNode: cc.Node = null;

	@property(cc.ProgressBar)
	MissionProgress: cc.ProgressBar = null;

	@property(cc.Sprite)
	ProgressBarSprite: cc.Sprite = null;

	@property(cc.Node)
	RewardBtnNode: cc.Node = null;

	@property(cc.Node)
	RewardNode: cc.Node = null;

	@property(cc.Node)
	CompleteNode: cc.Node = null;

	@property([cc.Color])
	LabelColors: cc.Color[] = [];

	@property([cc.SpriteFrame])
	rewardImg: cc.SpriteFrame[] = [];

	refProgress(data: LvMissionData) {
		const str1 = numToString.s_instance.getNumString(data.progress);
		const str2 = "/" + numToString.s_instance.getNumString(data.demand);
		if (data.progress < data.demand) {
			this.ProgressBarSprite.spriteFrame = this.progressBarImg[0];
			this.MissionProgress.progress = data.progress / data.demand;
			UIHelper.setMultiPartLabel(
				this.ProgressLabelNode,
				[str1, str2],
				[this.LabelColors[ProgressColor.UNFINISH]]
			);
		} else {
			this.ProgressBarSprite.spriteFrame = this.progressBarImg[1];
			this.MissionProgress.progress = 1;
			UIHelper.setMultiPartLabel(
				this.ProgressLabelNode,
				[str1, str2],
				[this.LabelColors[ProgressColor.FINISH]]
			);
		}
	}

	refDescription(data: LvMissionData) {
		const tbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getAchievementMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getDailyMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getNewbieTaskTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getIntegralTaskTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getNewYearMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getExchangeTaskTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getBanquetTaskTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getCatVendorTaskTblById(data.id);
		const replace = LvMissionDataHelper.getMissionDescription(tbl);
		let str = LanguageTool.paramAppend(tbl.Description, [replace.name, numToString.s_instance.getNumString(replace.count), numToString.s_instance.getNumString(replace.extra[0])])
		this.TitleLabelNode.getComponent(cc.Label).string = str;
		if (tbl.DemandType === MissionType.GET_COIN) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.cointip);
		}
	}
}
