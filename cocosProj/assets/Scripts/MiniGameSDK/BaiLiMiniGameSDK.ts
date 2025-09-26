import GameDataManager from "../DataManager/GameDataManager";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import Global from "../Utils/Global";
import { SystemEnum } from "./HandsomeMiniGameSDK";


export default class BaiLiMiniGameSDK {
    private static _instance: BaiLiMiniGameSDK = null;

    private imgUrl: string = "";
    private shareString: string = "";

    public PayCallback = null;

    // 视频组件
    private adRewardVideo: any;
    // 视频播放成功且观看完毕回调方法
    private adRewardVideoSuccessFunc: Function = null;
    // 视频播放失败或未观看完回调方法
    private adRewardVideoFailFunc: Function = null;

    // 视频ID
    private auditID: string = null;

    public static get s_instance(): BaiLiMiniGameSDK {
        if (!BaiLiMiniGameSDK._instance) {
            BaiLiMiniGameSDK._instance = new BaiLiMiniGameSDK();
        }
        return BaiLiMiniGameSDK._instance;
    }

    constructor() {
    }

    init() { }

    login(success: Function, fail: Function) {
        //@ts-ignore
        qq.dyb.getDybUserInfo(function (callback) {
            console.log('getDybUserInfo:' + JSON.stringify(callback));
            // getDybUserInfo:{"user":{"openid":"1D763F35AEC4354069F149B4350BEABE","sign":"f140efc95199c43a8d3b6d508b6ba98d"},"shareInfo":{}}
            // let openId = n.data.OpenId;
            // let cname = n.data.Channel;
            // let fromid = n.data.ChannelFromi;
            // HandsomeMiniGameSDK.qkChannel = "snk_wechat";
            // HandsomeMiniGameSDK.qkUid = openId;
            // HandsomeMiniGameSDK.qkuserName = (HandsomeMiniGameSDK._system == SystemEnum.Android
            //     ? "Android"
            //     : "ios");
            // if (success) success();
        });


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
        var self = this;
        self.adRewardVideoSuccessFunc = success;
        self.adRewardVideoFailFunc = fail;
        //@ts-ignore
        qq.dyb.createVideoAd(this.auditID, (call) => {
            //call返回的state有三种状态，分别是show,close,error
            //show {"state":"show","isEnded":false,"msg":"视频展示成功"}
            //close {"state":"close","isEnded":true,"msg":"视频广告关闭"}
            //error {"state":"error","isEnded":false,"msg":"视频广告错误"}
            console.log(JSON.stringify(call), 'createRewardedVideoAd')
            if (call.state == 'close' && call.isEnded) {
                //视频完整看完，进行发送奖励
                console.log('//视频完整看完，进行发送奖励')
                self.adRewardVideoSuccessFunc();
            } else {
                self.adRewardVideoFailFunc();
            }
        })
    }

    /**
     * 支付接口
     * @param sku 支付sku
     */
    charge(sku: string) {
        var tbl = PlayerManager.s_instance
            .getDiamondChargeTbl()
            .filter((tbl) => tbl.sku === sku)[0];

        let param = {
            //支付总金额
            pay_amount: tbl.Price,
            //额外拓展参数
            extra_info: tbl.sku,
            //商品数量
            goods_count: 1,
            //商品描述
            goods_des: '商品描述',
            //小游戏道具id
            goods_identifier: 'moyang',
            //商品名称
            goods_name: LanguageTool.setLabelString(tbl.name, "zh_CN"),
            // 回调地址
            redirect_uri: 'https://nginx56.local/test',
            //角色ID
            role_id: 10,
            //角色名称
            role_name: '无角色',
            //区服ID
            server_id: 10,
            //区服名称
            server_name: '默认服务器',
            //订单编号(游戏的订单号)
            order_sn: `${GameDataManager.s_instance.getUserId()}_${GameDataManager.s_instance.getDateNow()}`,
        }
        //@ts-ignore
        qq.dyb.submitOrder(param, this.chargeCallBack());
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
        //@ts-ignore
        qq.dyb.msg_check(str, (callback) => {
            if (callback.code == 1) {
                if (SuccessFunc) SuccessFunc(str);
            } else {
                if (failFunc) failFunc();
            }
        });
    }

    uploadInfo(type: 1 | 2 | 3) {
        //@ts-ignore
        qq.dyb.gameLevel(PlayerManager.s_instance.getLevel(), (callback) => {
            console.log('game_level:' + JSON.stringify(callback));
        });
    }

    LoginRoleLog() {
        let param = {
            server_id: 1,
            server_name: '默认服务器',
            nickname: GameDataManager.s_instance.getUserId(),
        }
        //@ts-ignore
        qq.dyb.createRole(param, function (callback) {
            console.log('roleData:' + JSON.stringify(callback));
            // roleData:{"code":1,"msg":"角色已经上报","time":"1586418685","data":null}
        });
    }

}
