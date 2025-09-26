/**
 * 对接文档
 * https://nb00zk0zlx.feishu.cn/docx/K51adfd7ooE4TYxE9dKcU4h6njc
 * https://nb00zk0zlx.feishu.cn/sheets/shtcnMdhhdETQ3Qzal63fFZehWY
 * https://nb00zk0zlx.feishu.cn/docx/FL1PdrhBeok574xTp8Wckqe8n7e
 * https://nb00zk0zlx.feishu.cn/file/boxcnefWTRXxthHcNXHMuYuBePe
 */

import GameDataManager from "../../DataManager/GameDataManager";
import GameActivityHelper from "../../DataManager/Pack/GameActivityHelper";
import PlayerManager from "../../DataManager/PlayerManager";

type SNKSDKUser = {
    userID: string;
    token: string;
    nickname: string;
    avatar: string;
}
enum RoleExtraDataType {
    TYPE_SELECT_SERVER = 1,
    TYPE_CREATE_ROLE = 2,
    TYPE_ENTER_GAME = 3,
    TYPE_END_COURSE = 4,
    TYPE_LEVEL_UP = 5,
    TYPE_LOGOUT = 6,
    TYPE_EXIT_GAME = 7,
}

type SNKRoleData = {
    /**
     * "TYPE_SELECT_SERVER //选服（可选）
        TYPE_CREATE_ROLE  //创角（必）
        TYPE_ENTER_GAME  //进游戏（可选）
        TYPE_END_COURSE  //教程结束（可选）
        TYPE_LEVEL_UP     //等级提升（必）
        TYPE_LOGOUT      //登出游戏 （可选）
        TYPE_EXIT_GAME    //退出游戏 （必）
     */
    dataType: number;
    /** 角色ID */
    roleID: string;
    /** 角色名 */
    roleName: string;
    /** 角色等级 */
    roleLevel: string;
    /** 角色创建时间戳 */
    roleCreatTime: string;
    /** 服务器id */
    serverID: string;
    /** 服务器名称 */
    serverName: string;
    /** 游戏货币数量（金币/钻石等） */
    moneyNum: number;
    /** 玩家VIP等级（可选，如果游戏有此项必须提交） */
    vipLevel?: string;
    /** 玩家行会/同盟/社团/公会/帮派（可选，如果游戏有此项必须提交） */
    guild?: string;
    /** 玩家累计消费额（单位：分） */
    totalConSume: number;
    /** 玩家RMB货币余额（单位：分） */
    totalRecharge: number;
    /** 角色在线时长(分钟) */
    onlineLength: number;
}

type PayParams = {
    /** 物品ID不能为空 */
    productId: string;
    /** 物品名称不能为空 */
    productName: string;
    /** 物品描述不能为空 */
    productDesc: string;
    /** 商品价格（单位分） */
    price: number;
    // buyNum: string;
    // coinNum: string;
    /** 区服ID */
    serverId: string;
    /** 区服名 */
    serverName: string;
    /** 角色ID */
    roleId: string;
    /** 角色名 */
    roleName: string;
    // /** 角色等级 */
    // roleLevel?: string;
    // /** 角色VIP等级 */
    // vip?: string;
    /** 透传参数（原样返回服务端）*/
    extension: string;
    /** 下单时间戳 */
    time: string;

}

const serverId = "001";
const serverName = "老板你好";

// snk安卓适配
export class SnkSDKAndroidAdaptor {

    static AppClass: string = "org/cocos2dx/javascript/SnkAppActivity";

    private loginSucc: (value: SNKSDKUser) => void;
    private loginFail: (reason?: any) => void;

    private paySucc: () => void;
    private payFail: (reason?: any) => void;

    /** 展示视频广告 */
    async showRewardVideo(): Promise<void> {
        // todo 接入广告
    }

    /** 登录 */
    login(): Promise<SNKSDKUser> {
        jsb.reflection.callStaticMethod(SnkSDKAndroidAdaptor.AppClass, "login", "()V");
        return new Promise((resolve, reject) => {
            this.loginSucc = resolve;
            this.loginFail = reject;
        });
    }

    /** 切换登录 */
    switchLogin() {
        jsb.reflection.callStaticMethod(SnkSDKAndroidAdaptor.AppClass, "switchLogin", "()V");
    }

    /** 创建角色 */
    pay(id: number): Promise<void> {
        return new Promise((resolve, reject) => {
            GameDataManager.s_instance.NetWordCheck(() => {
                this.paySucc = resolve;
                this.payFail = reject;
                const tbl = GTable.getChargeTblById(id);
                const payParams: PayParams = {
                    productId: tbl.sku,
                    productName: LanguageTool.setLabelString(tbl.name),
                    productDesc: LanguageTool.setLabelString(tbl.desc),
                    // price: tbl.Price * 100,
                    price: tbl.Price,
                    serverId,
                    serverName,
                    roleId: GameDataManager.s_instance.getUserId(),
                    roleName: GameDataManager.s_instance.getUserId(),
                    extension: JSON.stringify({ itemId: id, userId: Number(GameDataManager.s_instance.getUserId()) }),
                    time: GameDataManager.s_instance.getPerformTime().toString(),
                }
                const data = JSON.stringify(payParams);
                jsb.reflection.callStaticMethod(SnkSDKAndroidAdaptor.AppClass, "pay", "(Ljava/lang/String;)V", data);
            })
        });
    }

    /** 进入游戏 */
    entergame() {
        this.submitExtraData(RoleExtraDataType.TYPE_ENTER_GAME);
    }

    /** 创建角色 */
    createRole() {
        this.submitExtraData(RoleExtraDataType.TYPE_CREATE_ROLE);
    }

    /** */
    roleLevelUp() {
        this.submitExtraData(RoleExtraDataType.TYPE_LEVEL_UP);
    }

    private submitExtraData(dataType: number) {
        const roleData: SNKRoleData = {
            dataType,
            roleID: GameDataManager.s_instance.getUserId(),
            roleName: GameDataManager.s_instance.getUserId(),
            roleLevel: PlayerManager.s_instance.getLevel().toString(),
            roleCreatTime: GameDataManager.s_instance.getPerformTime().toString(),
            serverID: serverId,
            serverName,
            moneyNum: PlayerManager.s_instance.getDiamond(),
            totalConSume: GameActivityHelper.s_instance.getPlayerMoney() * 100,
            totalRecharge: 0,
            onlineLength: Math.round(PermanentNode.totalOnline / 60),
        }
        const data = JSON.stringify(roleData);
        jsb.reflection.callStaticMethod(SnkSDKAndroidAdaptor.AppClass, "submitExtraData", "(Ljava/lang/String;)V", data);
    }

    // sdk回调
    private onPaySuccess() {
        if (this.paySucc) {
            this.paySucc();
        }
    }
    // sdk回调
    private onPayFail(msg: string) {
        if (this.payFail) {
            this.payFail(msg);
        }
    }
    // sdk回调
    private onPayCancel() {

    }
    // sdk回调
    private onSwitchSuccess() {

    }
    // sdk回调
    private onSwitchFail(msg: string) {

    }
    // sdk回调
    private onLogoutSuccess() {

    }
    // sdk回调
    private onLogoutFail(msg: string) {

    }
    // sdk回调
    private onLoginSuccess(data: string) {
        console.log("js jsb onLoginSuccess", data)
        const userData: SNKSDKUser = JSON.parse(data);
        if (this.loginSucc) {
            this.loginSucc(userData);
        }
    }
    // sdk回调
    private onLoginFail(msg: string) {
        if (this.loginFail) {
            this.loginFail(msg);
        }
    }
    // sdk回调
    private onLoginCancel() {

    }
    // sdk回调
    private onInitSuccess(msg: string) {

    }
    // sdk回调
    private onInitFail(msg: string) {

    }
    // sdk回调
    private onExitSuccess() {

    }
    // sdk回调
    private onExitFail() {

    }
    // sdk回调
    private onExitCancel() {

    }
    // sdk回调
    private onLogout() {
        cc.game.restart()
    }

}

declare global {
    /** SnkSDKAdaptor */
    const SnkSDKAdaptor: SnkSDKAndroidAdaptor;
}

window["SnkSDKAdaptor"] = new SnkSDKAndroidAdaptor();