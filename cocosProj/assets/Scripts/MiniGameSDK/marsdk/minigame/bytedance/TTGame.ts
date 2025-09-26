import { GameInterface } from './../../GameInterface';
import { sdkConfig } from './../SdkConfig';
import { MARMiniGameSDK } from './../MARMiniGameSDK';
import { StorageUtil } from '../StorageUtil';
import MARSDKForCocos from '../../MARSDKForCocos';

export class TTGame implements GameInterface {

    private payBack

    login(callBack?: Function): void {
        console.log("start tt game login")
        // @ts-ignore
        tt.login({
            success: (res) => {
                console.log("登录成功", res);
                sdkConfig.code = res.code
                MARMiniGameSDK.getInstance().login(callBack)
            },
            fail: (err) => {
                console.log("登录失败", err);
                if (!callBack) {
                    return
                }
                callBack(false)
            },
        });
    }

    setLogoutListener(callBack: Function): void {

    }

    pay(params: string): void {
        // @ts-ignore
        tt.checkSession({
            success() {
                console.log(`session 未过期`, params);
                let param = JSON.parse(params)
                let userInfo = {
                    userId: sdkConfig.userId,   //用户自定义额外信息,支付结果回调信息包含此字段， 基础库版本低于1.55.0没有此字段
                    version: sdkConfig.gameVersion,
                    price: param.price,
                }
                let extra = JSON.stringify(userInfo)
                console.log("ttpay params extra:", extra)
                // @ts-ignore
                tt.requestGamePayment({
                    mode: "game", // 支付类型
                    env: 0, //支付环境
                    currencyType: "CNY", // 币种：目前仅为 "CNY"
                    platform: "android", // 申请接入时的平台：目前仅为"android"
                    buyQuantity: param.price, // 购买数量，必须满足：金币数量*金币单价 = 限定价格等级（详见金币限定等级）
                    zoneId: "1",
                    customId: param.orderId, //开发者自定义唯一订单号。如不填，支付结果回调将不包含此字段，将导致游戏开发者无法发放游戏道具, 基础库版本低于1.55.0没有此字段
                    extraInfo: extra,
                    success(res) {
                        console.log("调用函数成功", JSON.stringify(res))
                        MARMiniGameSDK.getInstance().onPayResult(param.orderId)
                    },
                    fail(res) {
                        console.log("调用函数失败", JSON.stringify(res))
                        if (res.errCode == -2) {
                            //取消支付，移除本地订单，避免不必要的查询
                            MARMiniGameSDK.getInstance().removeOrder(param.orderId)
                            this.payBack(false, param.productId, param.orderId)
                        } else {
                            MARMiniGameSDK.getInstance().onPayResult(param.orderId)
                        }
                    },
                    complete(res) {
                        console.log("调用完成", JSON.stringify(res))
                    },
                })
            },
            fail() {
                console.log(`session 已过期，需要重新登录`);
                MARSDKForCocos.getInstance().login(null)
            },
        });
    }

    setPayListener(callBack: Function): void {
        this.payBack = callBack
        MARMiniGameSDK.getInstance().setpayBack(callBack)
    }

    setPropDeliveredComplete(orderID: string): void {
        MARMiniGameSDK.getInstance().orderComplete(orderID)
    }

    submitExtraData(info: string): void {
        MARMiniGameSDK.getInstance().checkOrder()
    }

    exchangeGift(code: string, callBack: Function): void {

    }

    exitGame(useGameStyle: boolean, callBack?: Function): void {

    }

    customEvent(name: string, event?: string): void {

    }

    shock(milliseconds: number): void {
        // @ts-ignore
        tt.vibrateShort({
            success(res) {
                console.log(`${res}`);
            },
            fail(res) {
                console.log(`vibrateShort调用失败`);
            },
        });
    }

    private bannerAd
    private bannerShowing: boolean

    showBanner(position: number): void {
        if (this.bannerShowing) {
            console.log("banner is showing")
            return
        }
        if (this.bannerAd) {
            console.log("show banner now")
            this.bannerAd.show()
            this.bannerShowing = true
            return
        }
        // @ts-ignore
        let { windowWidth, windowHeight } = tt.getSystemInfoSync();
        let targetBannerAdWidth = 200;
        // @ts-ignore
        this.bannerAd = tt.createBannerAd({
            adUnitId: "",//banner广告ID,目前需要手动填写
            style: {
                width: targetBannerAdWidth,
                top: windowHeight - (targetBannerAdWidth / 16) * 9, // 根据系统约定尺寸计算出广告高度
            },
        })
        this.bannerAd.onResize((size) => {
            console.log("onresize:", size.width, "--", size.height);
            this.bannerAd.style.top = windowHeight - size.height;
            this.bannerAd.style.left = (windowWidth - size.width) / 2;
        });
        this.bannerAd.onLoad(() => {
            console.log("banner load suc");
            this.bannerAd.show()
            this.bannerShowing = true
        })
        this.bannerAd.onError((res) => {
            console.log("banner error code:", res.errCode, "--msg:", res.errMsg)
        })
    }

    hideBanner(): void {
        if (this.bannerAd) {
            console.log("banner close and destroy")
            this.bannerAd.hide()
            this.bannerAd.destroy()
            this.bannerAd = null
            this.bannerShowing = false
        }
    }

    showSplash(): void {

    }

    showInters(): void {

    }

    showBigNative(): void {

    }

    hideBigNative(): void {

    }

    // @ts-ignore
    private videoAd = tt.createRewardedVideoAd({
        adUnitId: "66wvbxp149109dfi2k",//激励视频广告ID，目前需要手动填写
    });
    private videoLoad: boolean = false

    showVideo(callBack: Function): boolean {
        if (this.videoLoad) {
            this.videoAd.load()
            return true
        }
        this.videoLoad = true
        this.videoAd.onLoad(() => {
            console.log("video load suc")
            this.videoAd.show()
        })
        this.videoAd.onError((res) => {
            console.log("video error code:", res.errCode, "--msg:", res.errMsg)
            callBack(false)
        })
        this.videoAd.onClose((res) => {
            console.log("video close,is ended:", res.isEnded)
            callBack(res.isEnded)
        })
        this.videoAd.load()
        return true
    }

    extensionSupport(methodName: string, callBack?: Function): void {

    }

}


