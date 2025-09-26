import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import { FriendData } from "../DataManager/NetworkManager";
import { SaveLocalDataConfigHelper } from "../DataTool/SaveLocalDataConfigHelper";
import { Dispatcher } from "../Framework/Events/Dispatcher";

type PickBy<Base, TargetType> = {
	[Key in keyof Base]: Base[Key] extends TargetType ? Key : never;
}[keyof Base];
/**
 * 全局变量
 */
export default class Global {
	private static _instance: Global;
	public static get s_instance(): Global {
		if (!Global._instance) {
			Global._instance = new Global();
		}
		return Global._instance;
	}

	constructor() {
		this.settings = SaveLocalDataConfigHelper.s_instance.getDataItem(
			GameDef.GameSetting2
		);
		if (!this.settings) {
			this.settings = {
				EmployeeOnScene: true,
				battleCurtain: true,
				fastMine: false,
				highFrameRate: true,
			};
		}
		if (this.settings.highFrameRate == undefined) {
			this.settings.highFrameRate = true;
		}
		if (!this.avatar) {
			this.avatar = { playerIcon: 14014, playerName: "你好老板", headFrame: 0 };
		}
	}

	public beginInitData: boolean = false

	// 外卖订单是否开启
	public isDeliveryOpen: boolean = false;
	public employeeCursor: number = 0;
	public employeeQualitySelected: boolean[] = [true, true, false]; // 员工一键解雇品质选择
	public petQualitySelected: boolean[] = [true, true, true, false, false]; // 宠物一键升阶品质选择
	public petToAlmightyPet: boolean[] = [true, true, true, false, false]; // 宠物to万能宠物
	public petRedTip: Set<number> = new Set(); // 需要展示红点的宠物uid
	public RaceEmployeeCursor: number = 0;
	public stopSave = false; //是否状态异常停止存档
	public serverData = null; // 首次服務器數據
	public LastNetworkSaveTime = 0; //上次网络存档时间
	public LastSuccessLink = 0; //上次成功连接时间
	public needShowNotice = true; //是否展示公告
	public ContactBtn = null; // 字节客服按钮
	public curNumber: number = 0; // 当前自动制作菜数量
	public PlayerRegistrationTime: string = null; // 玩家注册时间
	public loadingLog: string[] = []; // 加载中的log

	public firstEnterMainUI = true; // 打开游戏后第一次进入主场景

	public friendRecommendCache: FriendData[] = null; // 当前好友推荐的缓存，需要玩家手动刷新才会发生变化
	public friendApplicationHasSend: number[] = []; // 已经发送的好友申请Id

	public avatar: {
		playerIcon: number; // 玩家头像，默认值为熊管家
		playerName: string; // 玩家名，默认值为玩家id
		headFrame: number; // 玩家头像框，默认值为0
	} = { playerIcon: 14014, playerName: GameDataManager.s_instance.getUserId(), headFrame: 0 };

	public isNeedReLink() {
		return (
			GameDataManager.s_instance.getPerformTime() - this.LastSuccessLink > 60000
		);
	}
	public NetWorkSaveCheck() {
		return (
			GameDataManager.s_instance.getPerformTime() - this.LastNetworkSaveTime >
			120000
		);
	}

	/** 获取玩家注册时间 */
	getPlayerRegisterTime() {
		return new Date(this.serverData.user.create_time).getTime();
	}

	private settings: GameSettingData;

	getSetting(): GameSettingData {
		return this.settings;
	}

	changeSetting(key: PickBy<GameSettingData, boolean>) {
		this.settings[key] = !this.settings[key];
		if (key === "EmployeeOnScene") {
			Dispatcher.dispatchEvent(EventName.showEmployeeOnScene);
		}
		if (key == "highFrameRate") {
			if (this.settings.highFrameRate) {
				cc.game.setFrameRate(60);
			} else {
				cc.game.setFrameRate(30);
			}
		}
		SaveLocalDataConfigHelper.s_instance.saveDataItem(
			GameDef.GameSetting2,
			this.settings
		);
	}

	public updateGlobalSkinUi: boolean = true;

	public newYearTaskList: any = null;
}

export type GameSettingData = {
	EmployeeOnScene: boolean; // 场上员工
	battleCurtain: boolean; // 战斗窗帘动画
	fastMine: boolean; // 一次打碎三点生命值的砖块
	highFrameRate: boolean; // 高帧率模式
};
