import GameDef from "../Config/GameDef";
import CardPoolManager from "../DataManager/CardPoolManager";
import GameDataManager from "../DataManager/GameDataManager";
import MissionManualManager from "../DataManager/MissionManualManager";
import NetworkManager from "../DataManager/NetworkManager";
import GameActivityHelper from "../DataManager/Pack/GameActivityHelper";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import Global from "../Utils/Global";
import numToString from "../Utils/numToString";
/**
 * 龙锐海外安卓SDK
 */
export class LoongcherrSDK {
    private PayCallback: number = null;
    private bindingSucCallback: Function = null;
    private bindingFailCallback: Function = null;

    private loginCallback: Function = null;
    private _sku: string = "";

    private _orderId: string = "";
    //------------------安卓原生调用--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    getNativeClass() {
        return "com.java.game/Cocos"
    }
    /**
     * 获取设置信息
     * @returns 
     */
    getSystemInfo() {
        if (GameDef.SystemInclude.serverCode != "loongcheer" || !cc.sys.isNative) {
            LanguageTool.setLanguage("zh_CN");
            return;
        }

        let data = jsb.reflection.callStaticMethod(this.getNativeClass(), 'getSystemInfo', '()Ljava/lang/String;');
        let _data = JSON.parse(data);
        if (_data.lang) {
            LanguageTool.setLanguage(_data.lang);
        } else {
            LanguageTool.setLanguage("en");
        }
        console.log("getSystemInfo:" + JSON.stringify(data));
    }
    /**
     * 获取版本信息
     * @returns 
     */
    getVerInfo() {
        if (!cc.sys.isNative) return;
        let data = jsb.reflection.callStaticMethod(this.getNativeClass(), 'getVerInfo', '()Ljava/lang/String;');
        console.log("getVerInfo:" + JSON.stringify(data));
    }

    /**
     * 拉取登录弹窗
     * loginName 登录方式 
     * 1、onLoginDialog 登录弹窗用户可以自由选择 
     * 2、facebookLogin fb登录
     * 3、googleLogin gg登录
     * 4、guestLogin 游客
     */
    Login(loginName: "onLoginDialog" | "facebookLogin" | "googleLogin" | "guestLogin", cb?: Function) {
        if (!cc.sys.isNative) return;
        if (cb) this.loginCallback = cb;
        jsb.reflection.callStaticMethod(this.getNativeClass(), 'Login', '(Ljava/lang/String;)V', loginName);
    }

    /**
     * 展示视频
     */
    openVideo() {
        console.log("开始播放视频");
        if (!cc.sys.isNative) return;
        jsb.reflection.callStaticMethod(this.getNativeClass(), 'openVideo', '()V');
    }

    /**
     * 支付
     */
    purchase(sku: string, time: string) {
        console.log("拉起支付");
        if (!cc.sys.isNative) return;
        let tbl = PlayerManager.s_instance
            .getDiamondChargeTbl()
            .filter((tbl) => tbl.sku === sku)[0];
        this._sku = sku;
        let USDPrice = numToString.getDiv100String(tbl.USDPrice); // "0.9899"
        jsb.reflection.callStaticMethod(this.getNativeClass(), 'purchase', '(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V',
            tbl.LoongcheerGP, time, USDPrice);
    }

    /**
     * 友盟上报
     * @param eventName 键名
     * @param value 值
     */
    UmengOnEvent(eventName: string = "testEvent", value = "0") {
        if (!cc.sys.isNative) return;
        jsb.reflection.callStaticMethod(this.getNativeClass(), 'UmengOnEvent', '(Ljava/lang/String;Ljava/lang/String;)V', eventName, value);
    }

    /**
     * 获取包名
     */
    getPackagName() {
        if (!cc.sys.isNative) return;
        return jsb.reflection.callStaticMethod(this.getNativeClass(), 'getPackagName', '()Ljava/lang/String;');
    }

    showTestSuite() {
        if (!cc.sys.isNative) return;
        return jsb.reflection.callStaticMethod(this.getNativeClass(), 'showTestSuite', '()V');
    }

    /**
     * 绑定接口
     * @param data 
     */
    binding(bindingStr: "google" | "facebook", bindingSucCallback: Function, bindingFailCallback: Function) {
        if (!cc.sys.isNative) return;
        this.bindingSucCallback = bindingSucCallback;
        this.bindingFailCallback = bindingFailCallback;
        jsb.reflection.callStaticMethod(this.getNativeClass(), 'binding', '(Ljava/lang/String;)V', bindingStr);
    }

    // url跳转
    openUrl(str: String) {
        if (!cc.sys.isNative) return;
        jsb.reflection.callStaticMethod(this.getNativeClass(), 'openUrl', '(Ljava/lang/String;)V', str);
    }

    googleConsumption(token: string) {
        if (!cc.sys.isNative) return;
        jsb.reflection.callStaticMethod(this.getNativeClass(), 'googleConsumption', '(Ljava/lang/String;)V', token);
        this.googleQueryPurchasesList();
    }

    // 消耗全部訂單
    googleQueryPurchasesList() {
        if (!cc.sys.isNative) return;
        return jsb.reflection.callStaticMethod(this.getNativeClass(), 'googleQueryPurchasesList', '()V');
    }

    fishLogin() {
        if (!cc.sys.isNative) return;
        return jsb.reflection.callStaticMethod(this.getNativeClass(), 'fishLogin', '()V');
    }

    /**
     * app校验
     */
    clientAppsfyerPlayValidation(map: string) {
        if (!cc.sys.isNative) return;
        jsb.reflection.callStaticMethod(this.getNativeClass(), 'clientAppsfyerPlayValidation', '(Ljava/lang/String;)V', map);
    }

    //------------------安卓回调--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    setAppsFlyerData(data) {
        console.log("归因返回数据:" + JSON.stringify(data));
    }

    /**
     * 广告组件初始化成功
     */
    initMaxSuc() {
        console.log("广告组件初始化成功");
    }

    /**
     * 登录回调
     */
    LoginCallback(data: any) {
        if (data)
            if (this.loginCallback) {
                this.loginCallback();
                this.loginCallback = null;
                return;
            }

        let _data = JSON.parse(data);
        console.log("登录回调:" + _data);
        if (_data) {
            console.log("游戏登录成功,回调参数：" + _data.type, _data.uid, _data.displayName);
            console.log("游戏登录成功,回调参数：" + _data);
            SDKManager.s_instance.LoginInform("Loongcheer", _data.uid, _data.displayName);
        } else {
            console.log("游戏登录失败，无法进入游戏,回调参数：" + _data);
        }
    }

    /**
     * 视频展示
     */
    videoShowCallback(sdk = "", id = "") {
        console.log("视频展示:sdk:" + sdk + ",id:" + id);
    }

    /**
     * 视频关闭
     */
    videoCloseCallback() {
        // 打开音乐
        cc.audioEngine.setMusicVolume(1);
        cc.audioEngine.setEffectsVolume(1);
        console.log("视频关闭");
    }

    /**
     * 视频失败
     */
    videoFailCallback() {
        console.log("视频失败");
        SDKManager.s_instance.RewardVedioFailCallback();
    }

    /**
     * 视频播放完成
     */
    videoSucCallback() {
        console.log("视频播放完成");
        SDKManager.s_instance.RewardVedioSuccessCallback();
    }

    /**
     * 支付成功
     */
    purchaseSuc(data: any) {
        let _data = JSON.parse(data);
        console.log("orderId:" + _data["orderId"]);
        console.log("quantity:" + _data["quantity"]);
        console.log("packageName:" + _data["packageName"]);
        console.log("purchaseState:" + _data["purchaseState"]);
        console.log("purchaseTime:" + _data["purchaseTime"]);

        if (_data == null) return;
        let tbl = PlayerManager.s_instance
            .getDiamondChargeTbl()
            .filter((tbl) => tbl.sku === this._sku)[0];
        this._orderId = _data["orderId"];

        console.log("purchaseSuc _orderId:", this._orderId);
        console.log("purchaseSuc _sku:", this._sku);

        _data["sku"] = tbl.sku;// sku
        _data["skuName"] = LanguageTool.setLabelString(tbl.name, "zh_CN"); // 名字
        _data["USDPrice"] = tbl.USDPrice; // 金额
        _data["uid"] = GameDataManager.s_instance.getUserId();
        _data["loongcherrUid"] = SDKManager.s_instance.qkUid;
        _data["LoongcheerGP"] = tbl.LoongcheerGP;
        GHttp.request(
            NetworkManager.addressServer + "GoogleVerifyOrder",
            _data,
            (res) => {
                console.log("res:", res.toString());
                if (res.data.errCode === "0") {
                    if (res.data.purchaseToken) this.googleConsumption(res.data.purchaseToken);
                    console.log("errCode:", res.data.errCode);
                }
            },
            { requestType: "POST", timeout: 15000 }
        );
        this.chargeCallBack();
    }

    // 支付成功方法
    chargeCallBack() {
        let count = 0;
        clearInterval(this.PayCallback);
        this.PayCallback = null;
        console.log("_orderId:", this._orderId);
        console.log("sku:", this._sku);

        this.PayCallback = setInterval(() => {
            count++;
            // 询问SDK
            SDKManager.s_instance.TopUpState().then((isTrue) => {
                if (isTrue) {
                    this.PayCallback = null;
                    GameActivityHelper.s_instance.refreshInfo(() => {
                        let create_time = new Date(Global.s_instance.serverData.user.create_time).getTime();
                        let currentTime = GameDataManager.s_instance.getDateNow();
                        let day = Math.floor((currentTime - create_time) / (24 * 3600 * 1000)).toString();
                        let MainThread = MissionManualManager.s_instance.getMissionManualData().achievementMission.id || "已完成主线任务";
                        let hire = CardPoolManager.s_instance.getDrawCardTotal();
                        let newData = {
                            orderId: this._orderId,
                            day: "" + day,
                            MainThread: "" + MainThread,
                            hire: "" + hire,
                            sku: this._sku,
                            uid: "" + GameDataManager.s_instance.getUserId(),
                            playerPaymentsCount: "",
                        }

                        newData.playerPaymentsCount = `${GameActivityHelper.s_instance.getOrderCount()}`;
                        this.clientAppsfyerPlayValidation(JSON.stringify(newData));

                        this._sku = "";
                        this._orderId = "";
                    })
                    clearInterval(this.PayCallback);
                } else {
                    console.log("0");
                }
            });
            if (count == 300) {
                this.PayCallback = null;
                this._sku = "";
                this._orderId = "";
                clearInterval(this.PayCallback);
                return;
            }
        }, 1000);
    }


    BindingCallback(code: String) {
        console.log("綁定是否成功:", code);
        if (code == "0") {
            if (this.bindingSucCallback) this.bindingSucCallback();
        } else {
            if (this.bindingFailCallback) this.bindingFailCallback(code);
        }
        this.bindingSucCallback = null;
        this.bindingFailCallback = null;
    }

    userTokenCallback(str: string) {
        // this.idToken = str;
    }
}

/**暴露全局提示 */
declare global {
    /**全局的事件发送监听中心 (发布订阅者模式)
     * 建议配合GEventName文件用 symbol 类型的事件名，防止事件冲突
     */
    const LoongcherrSDK: LoongcherrSDK;
}
window['LoongcherrSDK'] = new LoongcherrSDK();