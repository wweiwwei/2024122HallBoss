
import GameDataManager from "../DataManager/GameDataManager";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import Global from "../Utils/Global";
import { BaseSDK, CurrencyCode } from "./BaseSDK";
import SdkShared from "./shared/SdkShared";

type MarsUToken = {
    suc: boolean;
    userID: string;
    sdkUserID: string;
    username: string;
    nickName: string;
    sdkUsername: string;
    token: string;
    extension: string;
    timestamp: string;
};

//     参数	类型	必传	说明
// productId	String	是	游戏产品 ID
// productName	String	是	游戏产品名称
// productDesc	String	是	游戏产品描述
// price	int	是	游戏产品金额（单位：元）
// buyNum	int	否	购买的产品数量，一般传 1 即可
// coinNum	int	否	当前玩家身上拥有的游戏币数量
// serverId	String	是	游戏大区 ID
// serverName	String	是	游戏大区名称
// roleId	String	是	游戏角色 ID
// roleName	String	是	游戏角色名称
// roleLevel	int	否	游戏角色等级
// vip	String	否	游戏角色 VIP
// extension	String	是	网游需要在此传入订单号
type MarsPayParams = {
    /** 游戏产品 ID */
    productId: string;
    /** 游戏产品名称 */
    productName: string;
    /** 游戏产品描述 */
    productDesc: string;
    /** 游戏产品金额（单位：元） */
    price: number;
    /** 购买的产品数量，一般传 1 即可 */
    buyNum: number;
    /** 当前玩家身上拥有的游戏币数量 */
    coinNum: number;
    /** 游戏大区 ID */
    serverId: string;
    /** 游戏大区名称 */
    serverName: string;
    /** 游戏角色 ID */
    roleId: string;
    /** 游戏角色名称 */
    roleName: string;
    /** 游戏角色等级 */
    roleLevel: number;
    /** 游戏角色 VIP */
    vip: string;
    /** 网游需要在此传入订单号 */
    extension: string;
};

const MarsUserExtraDataType = {
    TYPE_SELECT_SERVER: 1,
    TYPE_CREATE_ROLE: 2,
    TYPE_ENTER_GAME: 3,
    TYPE_LEVEL_UP: 4,
    TYPE_EXIT_GAME: 5,
    TYPE_ENTER_COPY: 6,
    TYPE_EXIT_COPY: 7,
    TYPE_VIP_LEVELUP: 8,
};
// 参数	类型	必传	说明
// dataType	int	是	TYPE_CREATE_ROLE ：创建角色 TYPE_ENTER_GAME ：进入游戏 TYPE_LEVEL_UP__：角色升级
// roleID	String	是	游戏角色 ID
// roleName	String	是	游戏角色名称
// roleLevel	String	是	游戏角色等级
// serverID	int	是	游戏服务器 ID
// serverName	String	是	游戏服务器名称
// moneyNum	int	否	当前玩家身上拥有的游戏币数量
// roleCreateTime	long	否	角色创建时间
// roleLevelUpTime	long	否	角色升级时间
// vip	String	否	游戏角色 VIP 属性
// roleGender	int	否	游戏角色性别，0：男，1：女
// professionID	String	否	职业 ID
// professionName	String	否	职业 ID
// power	String	否	游戏角色战力
// partyID	String	否	帮会工会 ID
// partyName	String	否	帮会工会名称
type MarsUserExtraData = {
    /** TYPE_CREATE_ROLE ：创建角色 TYPE_ENTER_GAME ：进入游戏 TYPE_LEVEL_UP__：角色升级 */
    dataType: number;
    /** 游戏角色 ID */
    roleID: string;
    /** 游戏角色名称 */
    roleName: string;
    /** 游戏角色等级 */
    roleLevel: number;
    /** 游戏服务器 ID */
    serverID: number;
    /** 游戏服务器名称 */
    serverName: string;
    /** 当前玩家身上拥有的游戏币数量 */
    moneyNum?: number;
    /** 角色创建时间 */
    roleCreateTime?: number;
    /** 角色升级时间 */
    roleLevelUpTime?: number;
    /** 游戏角色 VIP */
    vip?: string;
    /** 游戏角色性别，0：男，1：女 */
    roleGender?: number;
    /** 职业 ID */
    professionID?: string;
    /** 职业名称 */
    professionName?: string;
    /** 游戏角色战力 */
    power?: string;
    /** 帮会工会 ID */
    partyID?: string;
    /** 帮会工会名称 */
    partyName?: string;
};

export default class MarSDK extends BaseSDK {

    currencyCode: CurrencyCode = "CNY";
    private appClass = "org/cocos2dx/javascript/MarSDKTool";
    constructor() {
        super();
        window["GMarSDK"] = this;
    }
    getPackageName(): string {
        return AndroidSdkShared.getPackageName();
    }
    /** sdk层回调 */
    logoutCallback(): void {
        cc.game.restart();
    }
    /** sdk层回调 */
    switchAccountCallback(data: string): void {
        cc.game.restart();
    }
    /** sdk层回调 */
    initCallback(data: string): void {
        console.log(data);
        this.sdkInitResolve();
    }
    private sdkInitResolve: () => void;
    private sdkInitReject: (reason?: any) => void;
    sdkInit(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.sdkInitResolve = resolve;
            this.sdkInitReject = reject;
            AndroidSdkShared.callNative(this.appClass, "sdkInit");
        });
    }
    /** sdk层回调 */
    loginCallback(data: string): void {
        const utoken: MarsUToken = JSON.parse(data);
        if (utoken.suc) {
            SDKManager.s_instance.qkChannel = "m" + utoken.userID.slice(4, 8);
            SDKManager.s_instance.qkUid = utoken.userID;
            SDKManager.s_instance.qkuserName = "marSDK";
            this.loginResolve();
        } else {
            this.loginReject();
        }
    }
    private loginResolve: () => void;
    private loginReject: (reason?: any) => void;
    sdkLogin(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.loginResolve = resolve;
            this.loginReject = reject;
            AndroidSdkShared.callNative(this.appClass, "sdkLogin");
        });
    }
    /** sdk层回调 */
    videoCallback(data: string): void {
        if (data.startsWith("1")) {
            this.videoResolve();
        } else {
            this.videoReject();
        }
    }
    private videoResolve: () => void;
    private videoReject: (reason?: any) => void;

    showVideo(videoType: string): Promise<void> {
        return new Promise((resolve, reject) => {
            this.videoResolve = resolve;
            this.videoReject = reject;
            AndroidSdkShared.callNative(this.appClass, "showVideo", { videoType });
        })
    }
    charge(sku: string): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            const tbl = PlayerManager.s_instance
                .getDiamondChargeTbl()
                .filter((tbl) => tbl.sku === sku)[0];
            const param: MarsPayParams = {
                productId: tbl.sku.toString(),
                productName: LanguageTool.setLabelString(tbl.name, "zh_CN"),
                productDesc: LanguageTool.setLabelString(tbl.desc, "zh_CN"),
                price: tbl.Price,
                buyNum: 1,
                coinNum: 0,
                serverId: "1",
                serverName: "老板好呀",
                roleId: GameDataManager.s_instance.getUserId().toString(),
                roleName: Global.s_instance.avatar.playerName,
                roleLevel: PlayerManager.s_instance.getLevel(),
                vip: "1",
                extension: Date.now().toString(),
            };
            AndroidSdkShared.callNative(this.appClass, "pay", param);
            // 传入截止时间戳
            SdkShared.chargeConfirmPolling(1702543424788);
        });
    }
    chargeConfirm(tip: boolean): void {
        SdkShared.chargeConfirm(1702543424788, tip);
    }

    onEvent(event: string, params: any): void {
        AndroidSdkShared.callNative(this.appClass, "UmCustomEvent", {
            kind: event,
            data: params
        });
        if (["Register", "enterMainScene", "levelUp"].includes(event)) {
            const extraData: MarsUserExtraData = {
                dataType: MarsUserExtraDataType.TYPE_CREATE_ROLE,
                roleID: GameDataManager.s_instance.getUserId().toString(),
                roleName: Global.s_instance.avatar.playerName,
                roleLevel: PlayerManager.s_instance.getLevel(),
                serverID: 1,
                serverName: "老板好呀",
            };
            if (event === "Register") {
                extraData.dataType = MarsUserExtraDataType.TYPE_CREATE_ROLE;
            } else if (event === "enterMainScene") {
                extraData.dataType = MarsUserExtraDataType.TYPE_ENTER_GAME;
            } else if (event === "levelUp") {
                extraData.dataType = MarsUserExtraDataType.TYPE_LEVEL_UP;
            }
            AndroidSdkShared.callNative(this.appClass, "submitExtraData", extraData);
        }
    }

    shockScreen(): void {
        AndroidSdkShared.vibrate();
    }
    copyToClipboard(text: string): void {
        AndroidSdkShared.copyToClipboard(text);
    }
    /** sdk层回调 */
    msgCheckCallBack(data: string) {
        const { ok } = JSON.parse(data);
        this.msgCheckResolve(ok);
    }
    private msgCheckResolve: (ok: boolean) => void;
    private msgCheckReject: (reason?: any) => void;
    msgCheck(content: string): Promise<boolean> {
        return new Promise<boolean>((resolve, reject) => {
            this.msgCheckResolve = resolve;
            this.msgCheckReject = reject;
            AndroidSdkShared.callNative(this.appClass, "getBlockedWords", { content });
        });
    }
    /** sdk层回调 */
    onSwitchAccountCallback() {
        cc.game.restart();
    }

    /** sdk层回调 */
    onLogoutCallback() {
        cc.game.restart();
    }

    logout() {
        AndroidSdkShared.callNative(this.appClass, "logout", {});
    }
}
export class AndroidSdkShared {
    private static AppClass = "org/cocos2dx/javascript/HandsomeAppActivity";

    static nativeVersion(): string {
        return this.callNative(this.AppClass, "nativeVersion");
    }
    static getSdkName(): string {
        return this.callNative(this.AppClass, "getSdkName");
    }

    static getPackageName(): string {
        return this.callNative(this.AppClass, "getPackName");
    }

    static copyToClipboard(text: string) {
        jsb.reflection.callStaticMethod(this.AppClass, "setClipData", "(Ljava/lang/String;)Ljava/lang/String;", text);
    }

    static vibrate() {
        return this.callNative(this.AppClass, "vibrate");
    }

    static callNative(appClass: string, method: string, param: any = undefined): any {
        const p = param === undefined ? "" : JSON.stringify(param);
        return jsb.reflection.callStaticMethod(appClass, method, "(Ljava/lang/String;)Ljava/lang/String;", p);
    }
}