import GameDataManager from "../DataManager/GameDataManager";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import Global from "../Utils/Global";
import { SystemEnum } from "./HandsomeMiniGameSDK";


export default class SnkMiniGameSDK {
    private static _instance: SnkMiniGameSDK = null;

    private imgUrl: string = "";
    private shareString: string = "";

    public snkSdk = null;
    public PayCallback = null;

    // 视频组件
    private adRewardVideo: any;
    // 视频播放成功且观看完毕回调方法
    private adRewardVideoSuccessFunc: Function = null;
    // 视频播放失败或未观看完回调方法
    private adRewardVideoFailFunc: Function = null;

    public static get s_instance(): SnkMiniGameSDK {
        if (!SnkMiniGameSDK._instance) {
            SnkMiniGameSDK._instance = new SnkMiniGameSDK();
        }
        return SnkMiniGameSDK._instance;
    }

    constructor() {
        this.snkSdk = window["snkXyxSDK"]; // 引入js SDK
    }

    init() { }

    login(success: Function, fail: Function) {
        this.snkSdk.login((n) => {
            if (n.msg == "success") {
                let openId = n.data.OpenId;
                let cname = n.data.Channel;
                let fromid = n.data.ChannelFromi;

                HandsomeMiniGameSDK.qkChannel = "snk_wechat";
                HandsomeMiniGameSDK.qkUid = openId;
                HandsomeMiniGameSDK.qkuserName = (HandsomeMiniGameSDK._system == SystemEnum.Android
                    ? "Android"
                    : "ios");
                this.initRewardVideo();
                if (success) success();
            }
        })
    }

    /**
     * 播放视频
     * @param success  登录成功回调
     * @param fail  登录失败回调
     */
    showRewardVedio(
        goodsId: string = null,
        goodsName: string = null,
        success: Function = null,
        fail: Function = null
    ) {
        //@ts-ignore
        let port: any = wx;
        if (!this.adRewardVideo) {
            this.initRewardVideo();
            port.showToast({
                title: "广告组件出现问题,请重新点击",
                duration: 2000,
                icon: "none",
            });
            return;
        }
        var self = this;
        self.adRewardVideoSuccessFunc = success;
        self.adRewardVideoFailFunc = fail;
        this.adRewardVideo
            .show()
            .then(() => {
                console.log("广告显示成功");
            })
            .catch((err) => {
                console.log("广告组件出现问题", err);
                // if (SDKManager.failFunc) SDKManager.failFunc();
                //@ts-ignore
                port.showToast({
                    title: "广告组件出现问题,正在重新加载",
                    duration: 2000,
                    icon: "none",
                });
                // 可以手动加载一次
                self.adRewardVideo.load().then(() => {
                    console.log("手动加载成功");
                    // 加载成功后需要再显示广告
                    return self.adRewardVideo.show();
                });
            });
    }

    /**
     * 支付接口
     * @param sku 支付sku
     */
    charge(sku: string) {
        var tbl = PlayerManager.s_instance
            .getDiamondChargeTbl()
            .filter((tbl) => tbl.sku === sku)[0];

        let data = {
            cash: tbl.Price,
            serverId: 1,
            goodsname: LanguageTool.setLabelString(tbl.name, "zh_CN"),
            remark: GameDataManager.s_instance.getUserId(),
            cpOrderId: GameDataManager.s_instance.getUserId() +
                "_" +
                GameDataManager.s_instance.getDateNow(), // 订单号,
            playerName: Global.s_instance.avatar.playerName,
            goods_id: Number(GameDataManager.s_instance.getUserId()),
            ext: tbl.sku,
        }

        this.snkSdk.pay(data);
        this.chargeCallBack();
    }

    // 支付成功方法
    chargeCallBack() {
        let count = 0;
        clearInterval(this.PayCallback);
        this.PayCallback = null;
        this.PayCallback = setInterval(() => {
            count++;
            // 询问SDK
            SDKManager.s_instance.TopUpState().then((isTrue) => {
                if (isTrue) {
                    this.PayCallback = null;
                    console.log("领取成功");
                    clearInterval(this.PayCallback);
                } else {
                    console.log("0");
                }
            });
            if (count == 300) {
                this.PayCallback = null;
                clearInterval(this.PayCallback);
                return;
            }
        }, 1000);
    }

    /**
     * 信息过滤
     * @param str
     * @param SuccessFunc
     * @param failFunc
     */
    MsgSecCheck(str: string, SuccessFunc: Function, failFunc: Function) {
        this.snkSdk.msgSecCheck({
            content: str
        }, function (e) {
            console.log(e)
            if (e.code == 200) {
                if (SuccessFunc) SuccessFunc(str);
            } else {
                if (failFunc) failFunc();
            }
        });
    }

    uploadInfo(type: 1 | 2 | 3) {
        let data = {
            type: type,
            playerId: GameDataManager.s_instance.getUserId(),
            playerName: GameDataManager.s_instance.getUserId(),
            serverId: 1,
            level: PlayerManager.s_instance.getLevel(),
            vip: "1",
            fight: "1",
            guildName: "1",
        }

        this.snkSdk.uploadInfo(data)
    }

    /**
     * 初始化视频广告
     */
    initRewardVideo() {
        if (!this.adRewardVideo) {
            //@ts-ignore
            this.adRewardVideo = wx.createRewardedVideoAd({
                adUnitId: "adunit-11e9f89d37856466",
            });
            let self = this;
            this.adRewardVideo.onError((err) => {
                console.log("初始化报错", err);
            });

            this.adRewardVideo.onClose((res) => {
                console.log("视频播放完成");

                if (res && res.isEnded) {
                    if (self.adRewardVideoSuccessFunc) self.adRewardVideoSuccessFunc();
                } else {
                    if (self.adRewardVideoFailFunc) self.adRewardVideoFailFunc();
                }
                self.adRewardVideoSuccessFunc = null;
                self.adRewardVideoFailFunc = null;
                self.adRewardVideo.load();
                // SoundTool.playMusic(GameDef.SoundBgm, true);
            });

            //最佳实践
            self.adRewardVideo.onLoad(() => {
                console.log("广告加载完成");
            });
            self.adRewardVideo.load();

            // self.adRewardVideo
            //     .load()
            //     .then(() => {
            //         console.log("广告加载成功");
            //     })
            //     .catch((err) => {
            //         console.error("广告组件加载出现问题", err);
            //     });
        }
    }

}
