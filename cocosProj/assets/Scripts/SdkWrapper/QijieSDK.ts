
import EmployeeManager from "../DataManager/EmployeeManager";
import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager from "../DataManager/NetworkManager";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import WindowHelper from "../Helper/WindowHelper";
import Global from "../Utils/Global";
import { BaseSDK, CurrencyCode } from "./BaseSDK";
import { AndroidSdkShared } from "./MarSDK";
import SdkShared from "./shared/SdkShared";


export type QijiePayParams = {
    /** 透传参数 */
    extInfo: string;
    /** 商品id */
    productId: string;
    /** 商品名 */
    productName: string;
    /** 商品描述 */
    productDesc: string;
    /** 商品价格（分） */
    productPrice: string;
    /** 角色id */
    roleId: string;
    /** 角色名 */
    roleName: string;
};

export type QijieUpRoleData = {
    /** TYPE_CREATE_ROLE ：创建角色 TYPE_ENTER_GAME ：进入游戏 TYPE_LEVEL_UP__：角色升级 */
    roleEvent: "create" | "online" | "levelUp";
    /** 游戏角色 ID */
    roleId: string;
    /** 游戏角色名称 */
    roleName: string;
    /** 游戏角色等级 */
    roleLevel: string;
    /** 角色创建时间(秒) */
    createTime: string;
    /** 游戏角色 VIP */
    vipLevel: string;
    /** 游戏角色战力 */
    rolePower: string;
};

export default class QijieSDK extends BaseSDK {

    currencyCode: CurrencyCode = "CNY";
    private appClass = "org/cocos2dx/javascript/QijieSDKTool";
    constructor() {
        super();
        console.log("GSDK constructor, sdk name qijie")
        window["GQijieSDK"] = this;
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
        if (data === "success") {
            if (this.sdkInitResolve) this.sdkInitResolve();
        } else {
            if (this.sdkInitReject) this.sdkInitReject();
            WindowHelper.s_instance.openWnd("Message", () => {
                cc.game.end()
            }, ["sdk初始化失败"])
        }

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
    async loginCallback(data: string): Promise<void> {
        const token = data;
        if (token === "fail") {
            this.loginReject();
            WindowHelper.s_instance.openWnd("Message", () => {
                cc.game.end()
            }, ["sdk登录失败"])
        } else {
            SDKManager.s_instance.qkChannel = this.channelIndex === 0 ? "qijie" : "qijie" + this.channelIndex;
            // todo 获取userid
            const res = await NetworkManager.postWithoutDefaultParamPromise(`qijielogin2/${this.channelIndex}`, { token });
            console.log("qijielogin res", JSON.stringify(res));
            SDKManager.s_instance.qkUid = res.data.userId;
            console.log("qijielogin userId", SDKManager.s_instance.qkUid);
            SDKManager.s_instance.qkuserName = "qijie";
            const ok = cc.sys.localStorage.getItem("qijiePrivacy")
            if (ok) {
                this.loginResolve();
            } else {
                WindowHelper.s_instance.openWnd("QijiePrivacyWindow", () => {
                    this.loginResolve()
                })
            }
        }
    }
    private loginResolve: () => void;
    private loginReject: (reason?: any) => void;

    private channelIndex = 0;
    private getIndex() {
        try {
            const indexStr = AndroidSdkShared.callNative(this.appClass, "channelIndex");
            this.channelIndex = Number(indexStr) ? Number(indexStr) : 0
        } catch {
            this.channelIndex = 0;
        }
    }
    sdkLogin(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.loginResolve = resolve;
            this.loginReject = reject;
            this.getIndex();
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
            // 该sdk不支持广告
            reject();
            // this.videoResolve = resolve;
            // this.videoReject = reject;
            // AndroidSdkShared.callNative(this.appClass, "showVideo", { videoType });
        })
    }
    charge(sku: string): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            const tbl = PlayerManager.s_instance
                .getDiamondChargeTbl()
                .filter((tbl) => tbl.sku === sku)[0];
            const param: QijiePayParams = {
                productId: tbl.sku.toString(),
                productName: LanguageTool.setLabelString(tbl.name, "zh_CN"),
                productDesc: LanguageTool.setLabelString(tbl.desc, "zh_CN"),
                productPrice: (tbl.Price * 100).toString(),
                roleId: GameDataManager.s_instance.getUserId().toString(),
                roleName: Global.s_instance.avatar.playerName,
                extInfo: JSON.stringify({
                    userId: GameDataManager.s_instance.getUserId().toString(),
                    itemId: tbl.id
                }),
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
        if (["Register", "enterMainScene", "levelUp"].includes(event)) {
            const extraData: QijieUpRoleData = {
                roleEvent: "create",
                roleId: GameDataManager.s_instance.getUserId().toString(),
                roleName: Global.s_instance.avatar.playerName,
                roleLevel: (PlayerManager.s_instance.getLevel() + 1).toString(),
                createTime: event === "Register" ?
                    Math.round(Date.now() / 1000).toString()
                    : Math.round(Global.s_instance.getPlayerRegisterTime() / 1000).toString(),
                vipLevel: "1",
                rolePower: event === "Register" ? "0" : EmployeeManager.s_instance.getTotalNego().toString(),
            };
            if (event === "Register") {
                extraData.roleEvent = "create";
            } else if (event === "enterMainScene") {
                extraData.roleEvent = "online";
            } else if (event === "levelUp") {
                extraData.roleEvent = "levelUp";
            }
            AndroidSdkShared.callNative(this.appClass, "upRole", extraData);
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
    async msgCheck(content: string): Promise<boolean> {
        // return new Promise<boolean>((resolve, reject) => {
        //     this.msgCheckResolve = resolve;
        //     this.msgCheckReject = reject;
        //     AndroidSdkShared.callNative(this.appClass, "getBlockedWords", { content });
        // });
        return true;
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
